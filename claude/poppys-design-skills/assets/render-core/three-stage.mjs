// render-core/three-stage.mjs: the Three.js path, for real 3D models (products, devices, rooms,
// characters made in Blender). A production-ready setup most generated 3D pages lack:
// colour management and ACES tone mapping, studio HDR lighting without an HDR file
// (RoomEnvironment), glTF with Draco, Meshopt and KTX2, soft contact shadow, physical materials,
// bloom + SMAA + output pass, damped orbit within limits, the same quality governor as the
// shader stage, pause when off-screen, reduced motion and full disposal.
//
// Needs an import map (see three-starter.html) mapping "three" and "three/addons/".
//
//   const s = await createThreeStage(canvas, { model: 'chair.glb', background: '#f3eee6' });
//   s.object  // the loaded model, centred and scaled to fit radius 1
//   s.setTurn(progress) // e.g. from ScrollTrigger: rotates the model 0..1 turns
//   requestAnimationFrame(function f(t) { s.frame(t); requestAnimationFrame(f); });

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createGovernor } from './governor.mjs';

export async function createThreeStage(canvas, {
  model = null,                 // url of a .glb/.gltf; null shows a stand-in object
  background = '#f3eee6',
  exposure = 1,
  bloom = { strength: 0.25, radius: 0.5, threshold: 0.92 },
  orbit = true, autoRotate = 0.4,
  decoders = 'https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/libs/', // draco/ and basis/ live here
  maxDpr = 2,
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  onFallback = () => document.documentElement.classList.add('iwm-flat'),
  fallback = true,
  onProgress = () => {},
} = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap; // PCFSoft was removed in r18x; key.shadow.radius softens it

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(background);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 100);
  camera.position.set(0, 0.35, 4.2);

  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(-2.5, 4, 3); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6; key.shadow.bias = -0.0004;
  Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 0.5, far: 12 });
  scene.add(key);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.18 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -1; floor.receiveShadow = true; scene.add(floor);

  const pivot = new THREE.Group(); scene.add(pivot);
  let object;
  if (model) {
    const draco = new DRACOLoader().setDecoderPath(decoders + 'draco/');
    const ktx2 = new KTX2Loader().setTranscoderPath(decoders + 'basis/').detectSupport(renderer);
    const loader = new GLTFLoader().setDRACOLoader(draco).setKTX2Loader(ktx2).setMeshoptDecoder(MeshoptDecoder);
    const gltf = await loader.loadAsync(model, (e) => e.total && onProgress(e.loaded / e.total));
    object = gltf.scene;
    draco.dispose(); ktx2.dispose();
  } else {
    // stand-in: a physical "glass and gold" object so the page is never empty while a model is pending
    object = new THREE.Group();
    const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, roughness: 0.06, thickness: 0.9, ior: 1.5, iridescence: 0.25, attenuationColor: new THREE.Color('#9fd8ff'), attenuationDistance: 1.4 });
    const gold = new THREE.MeshPhysicalMaterial({ color: 0xffc46b, metalness: 1, roughness: 0.22, clearcoat: 0.5 });
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.62, 0.22, 220, 32), glass);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.3, 64, 32), gold);
    object.add(knot, core);
  }
  object.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  // centre and fit inside radius 1, resting on the floor
  const box = new THREE.Box3().setFromObject(object), size = box.getSize(new THREE.Vector3()), centre = box.getCenter(new THREE.Vector3());
  const fit = 2 / Math.max(size.x, size.y, size.z);
  object.position.sub(centre); object.scale.setScalar(fit); object.position.multiplyScalar(fit);
  pivot.add(object);
  floor.position.y = -size.y * fit / 2 - 0.001;

  let controls = null;
  if (orbit) {
    controls = new OrbitControls(camera, canvas);
    Object.assign(controls, { enableDamping: true, dampingFactor: 0.08, enablePan: false, minDistance: 2.6, maxDistance: 7, minPolarAngle: 0.6, maxPolarAngle: 1.75, autoRotate: !reduced && autoRotate > 0, autoRotateSpeed: autoRotate });
    canvas.style.touchAction = 'pan-y'; // let the page scroll on phones; orbit with a drag sideways
  }

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = bloom ? new UnrealBloomPass(new THREE.Vector2(1, 1), bloom.strength, bloom.radius, bloom.threshold) : null;
  if (bloomPass) composer.addPass(bloomPass);
  const smaa = new SMAAPass(); composer.addPass(smaa);
  composer.addPass(new OutputPass());

  let scale = 1, visible = true, turn = null, last = 0;
  function resize() {
    const r = canvas.getBoundingClientRect(); if (!r.width || !r.height) return;
    const dpr = Math.min(maxDpr, devicePixelRatio || 1) * scale;
    renderer.setPixelRatio(dpr); renderer.setSize(r.width, r.height, false);
    composer.setPixelRatio(dpr); composer.setSize(r.width, r.height);
    camera.aspect = r.width / r.height; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(canvas); resize();
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting)); io.observe(canvas);
  const gov = createGovernor({ apply: (s) => { scale = s; resize(); }, floor: fallback ? 24 : -1, onFallback: () => { canvas.style.visibility = 'hidden'; onFallback(); }, software: isSoftware(renderer.getContext()) });

  return {
    THREE, renderer, scene, camera, controls, composer, object, pivot, governor: gov, bloomPass,
    setTurn(p) { turn = p; },
    setBackground(hex) { scene.background.set(hex); },
    frame(now) {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
      if (!visible) return;
      gov.tick(now); if (gov.state.fellBack) return;
      if (turn != null) pivot.rotation.y += (turn * Math.PI * 2 - pivot.rotation.y) * (reduced ? 1 : 1 - Math.exp(-dt * 6));
      controls?.update(dt);
      composer.render(dt);
    },
    dispose() { ro.disconnect(); io.disconnect(); controls?.dispose(); composer.dispose(); pmrem.dispose(); scene.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => { for (const v of Object.values(m)) v?.isTexture && v.dispose(); m.dispose(); }); }); renderer.dispose(); },
  };
}

function isSoftware(gl) {
  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  return /swiftshader|llvmpipe|software|basic render/i.test((dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)) || '');
}
