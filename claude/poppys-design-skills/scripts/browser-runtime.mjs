// Shared browser dependencies for local project tests. No browser session or UI is attached.
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const localRequire = createRequire(import.meta.url);

function directModuleRoots() {
  return [
    process.env.IWM_NODE_MODULES,
    ...String(process.env.NODE_PATH || "").split(path.delimiter),
  ].filter(Boolean).map(p => path.resolve(p));
}

let npmRootCache;
function globalNpmRoot() {
  if (npmRootCache !== undefined) return npmRootCache;
  try {
    const opts = { encoding: "utf8", timeout: 5000, stdio: ["ignore", "pipe", "ignore"] };
    npmRootCache = process.platform === "win32"
      ? execFileSync("cmd.exe", ["/d","/s","/c","npm root -g"], opts).trim()
      : execFileSync("npm", ["root", "-g"], opts).trim();
  } catch { npmRootCache = ""; }
  return npmRootCache;
}

export function resolveOptional(specifier) {
  const projectRequire = createRequire(path.join(process.cwd(), "__iwm_resolve.cjs"));
  for (const resolver of [projectRequire, localRequire]) {
    try { return resolver.resolve(specifier); } catch {}
  }
  for (const root of [...directModuleRoots(), globalNpmRoot()].filter(Boolean)) {
    try { return localRequire.resolve(path.join(root, specifier)); } catch {}
  }
  return null;
}

export async function loadPlaywright() {
  for (const name of ["playwright", "playwright-core"]) {
    const resolved = resolveOptional(name);
    if (!resolved) continue;
    const mod = await import(pathToFileURL(resolved).href);
    if (mod.chromium) return mod;
    if (mod.default?.chromium) return mod.default;
    throw new Error(name+" resolved but has no Chromium launcher.");
  }
  throw new Error("Playwright unavailable. Install playwright in the project or optional tools directory (npm i -D playwright && npx playwright install chromium), or pass --chrome <path>.");
}

export async function launchChromium({chrome=process.env.CHROME_PATH,softwareGPU=false}={}) {
  const {chromium}=await loadPlaywright();
  const args=softwareGPU?["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]:[];
  if(chrome) return chromium.launch({executablePath:chrome,args});
  try { return await chromium.launch({args}); }
  catch (firstError) {
    try { return await chromium.launch({channel:"chrome",args}); }
    catch { throw new Error("No available Chromium/Chrome. Run npx playwright install chromium or pass --chrome with an existing Chrome path.", {cause:firstError}); }
  }
}

const types={
  ".html":"text/html", ".htm":"text/html", ".js":"text/javascript", ".mjs":"text/javascript",
  ".css":"text/css", ".json":"application/json", ".svg":"image/svg+xml",
  ".png":"image/png", ".jpg":"image/jpeg", ".jpeg":"image/jpeg", ".webp":"image/webp",
  ".avif":"image/avif", ".gif":"image/gif", ".ico":"image/x-icon",
  ".woff":"font/woff", ".woff2":"font/woff2", ".ttf":"font/ttf", ".otf":"font/otf",
  ".mp4":"video/mp4", ".webm":"video/webm", ".mp3":"audio/mpeg", ".wav":"audio/wav",
  ".glsl":"text/plain", ".glb":"model/gltf-binary", ".gltf":"model/gltf+json", ".wasm":"application/wasm"
};

function inside(root,file){
  const rel=path.relative(root,file);
  return rel!==""&&!path.isAbsolute(rel)&&rel!==".."&&!rel.startsWith(".."+path.sep);
}

// Serve standalone authored fixtures, scoped to their real directory and loopback.
// Use the project's own dev server for framework routes and application services.
export async function serve(file) {
  const entry=fs.realpathSync(path.resolve(file));
  if (!fs.statSync(entry).isFile()) throw new Error("Expected a local entry file.");
  const root=path.dirname(entry);
  const server=http.createServer(async (req,res)=>{
    try {
      if(!["GET","HEAD"].includes(req.method)){res.writeHead(405);res.end();return;}
      const pathname=decodeURIComponent(new URL(req.url,"http://127.0.0.1").pathname);
      let candidate=path.resolve(root,"."+pathname);
      if(candidate===root)candidate=path.join(root,"index.html");
      if(!inside(root,candidate)){res.writeHead(403);res.end();return;}
      const stat=await fs.promises.stat(candidate);
      if(stat.isDirectory())candidate=path.join(candidate,"index.html");
      const real=await fs.promises.realpath(candidate);
      if(!inside(root,real)){res.writeHead(403);res.end();return;}
      const data=await fs.promises.readFile(real);
      res.writeHead(200,{"content-type":types[path.extname(real).toLowerCase()]||"application/octet-stream","content-length":data.length});
      res.end(req.method==="HEAD"?undefined:data);
    } catch {res.writeHead(404);res.end();}
  });
  await new Promise((resolve,reject)=>{
    server.once("error",reject);
    server.listen(0,"127.0.0.1",resolve);
  });
  return {server,url:"http://127.0.0.1:"+server.address().port+"/"+encodeURIComponent(path.basename(entry)),close:()=>server.close()};
}
