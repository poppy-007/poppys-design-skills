# Custom physics for interactive graphics

See [Form Lab](module-lab.md) for runnable modules, integration contracts, test evidence and limitations.

Use this guide when the user wants physically responsive, deformable, splittable, colliding, floating or flowing elements, whether inside SVG, Canvas or WebGL. The [20-reference physics library](deep-research/physics.md) links the algorithms, research and browser examples. The [creative-core physics module](../assets/creative-core/physics.mjs) provides independent fixed-step, spring and 2D constraint kernels to adapt when they fit the simulation.

## Choose the actual model

| Effect | Appropriate simulation |
|---|---|
| Spring-return button, cursor, tether, elastic icon | One or more damped second-order degrees of freedom, with target changing continuously |
| Squash/stretch mesh or circular SVG outline | Rest-position anchors and local forces, or connected particles plus shape/area constraints |
| Rope, cloth, flexible edge and elastic body | Position-based dynamics (PBD) or compliant constraints (XPBD) with pinned nodes, stretch and optional bend/area constraints |
| Candy pile, floating collidable UI, driven vehicle | Rigid-body solver with mass/inertia, collision shapes, contact and friction; custom force and behavior layer |
| Fluid swirls, cursor ink, dye | Grid-based advection/pressure projection and feedback textures, or an artistic approximation explicitly labeled |
| Particle liquid, sand, snow | Position Based Fluids, SPH or MPM chosen deliberately; reduce count and validate behavior on the intended hardware |
| Jelly branching and rejoining | An explicit ownership/topology state machine; smooth-union SDF or generated vector contours to visualize connected/disconnected bodies |

Custom physics means authoring the actual state change and mechanically relevant equations. A rigid-body engine can resolve general contact while custom forces and rules define the unique interaction. For the solver itself, implement numerical stepping and constraints when requested; easing alone does not implement mass, velocity, momentum, contact or deformation.

## Simulation architecture

Store world state (positions, velocities, inverse masses, rest lengths, constraints and body identifiers) outside the renderer. Input stores intended targets and timestamped motion. Integrate simulation using a fixed timestep; display interpolated state using the residual accumulator fraction. One update clock should drive visual output. Measure units consistently (world units or normalized coordinates and seconds), clamp excessive elapsed time after a tab pause, limit substeps and avoid a catch-up backlog. Preserve previous poses before each step. A typical small creative solver starts at 60–120 Hz and adjusts after testing. Jellico's inspected implementation uses 240 Hz; that setting is project-specific.

Handle input on a distinct layer: determine body hit and pointer-local anchor, capture the pointer, convert motion into world coordinates, record release velocity over a short interval and clamp it. A kinematic drag target or a spring constraint preserves solver response. Avoid directly teleporting a rigid body each frame when physical collisions matter. Release/cancel/blur/reset should clear drag constraints cleanly and leave valid state.

### Springs and forces

For a one-dimensional damped spring, acceleration is `(k*(target-x) - c*v)/mass`; semi-implicit Euler updates velocity then position. The natural frequency is `sqrt(k/mass)`, and damping ratio is `c/(2*sqrt(k*mass))`. Design the feel from these quantities rather than picking extremely large arbitrary force values. For a vector, apply per axis or along a connection vector. To create drag or magnetic pull, use a bounded distance-based force with a smooth cutoff. For a pointer vortex, combine radial/tangential directions and cap acceleration near the center. Use `dt` in every force integration rather than frame-dependent fixed increments.

### Position-based dynamics

For a flexible 2D/3D object, predict `x_pred = x + dt*v + dt²*a`. Fixed points have inverse mass zero. Iterate local constraints over predicted positions (distance, pin, area, bending, collision). After projection, derive `v = (x_pred - x_old)/dt` and commit. Apply damping, friction and bounded restitution deliberately. PBD stiffness depends on iteration count and step size; XPBD adds compliance and accumulated constraint multipliers for more controlled elasticity.

For two nodes a/b, separation from rest length `C = |b-a| - L`, normal `n = (b-a)/|b-a|`, and weights `wa`, `wb`, move a by `+n*C*wa/(wa+wb)` and b by the opposite weighted correction, optionally using a bounded projection factor. A pin has zero inverse mass. For coincident nodes, choose a stable fallback direction if a positive length is required. For area preservation in a closed 2D soft body, use the signed shoelace area and its gradient at each node; project the error across the weighted squared gradients. Keep winding stable, avoid inverted/self-intersecting outlines, and solve edge, diagonal and area constraints over several bounded iterations. For XPBD, the compliant correction is `deltaLambda = (-C - alphaTilde*lambda)/(sum(w_i*|grad_i|²)+alphaTilde)`, where `alphaTilde = compliance / dt²`. Accumulate lambda for each constraint within the step, apply the weighted gradient correction, and handle reset/initialization of constraint multipliers appropriately. Source: [PBD](https://matthias-research.github.io/pages/publications/posBasedDyn.pdf), [XPBD](https://mmacklin.com/xpbd.pdf).

The helper provides hard distance/area projection. Use it with a fixed step and an explicit array of local constraints. Preserve stable IDs when nodes move. For a soft blob, create a ring of particles with adjacent-distance and chord constraints, a fixed rest area, and optional movement toward a moving rest shape. Render a closed smooth SVG curve or mesh through the nodes. Drag an edge node or attract nearby nodes with a Gaussian force, and test release/settling. For higher-resolution surfaces, drive vertex deformation from a lower-resolution simulation lattice and interpolate to visual geometry.

### Body splitting, merging and material topology

Treat a visible connection and logical topology independently. For a jelly-style original interaction, define `rest`, `stretching`, `detached`, and `merging` states, parent and child IDs/mass, positions, velocities and threshold hysteresis. During grab, establish a provisional satellite joined through a spring or tether. Once stretch/neck exceeds the split threshold, commit a new body exactly once, assign a defined mass/volume fraction and let it carry release momentum. In 3D, at constant density, sphere volumes scale as radius cubed; calculate child radius from its fraction and parent radius from the remainder. In 2D use area/radius squared if your model represents area. Preserve total mass and choose an explicit momentum policy; if the interaction applies an external impulse, allow the appropriate momentum change.

When approaching with the child, use a lower merge threshold and an optional dwell/cooldown, and check ownership and active grab state. Smooth the field blend; commit removal after a merge decision, combining masses and, when appropriate, mass-weighted velocities. Do not generate multiple children on each render frame. Reset restores the same deterministic parent and child set. Render with a smooth union of distance fields, Canvas metaball color/alpha, or marching-squares SVG contours. A field's visual neck is not the authoritative entity count. A 3D SDF shader can consume centers, radii, rotations, local deformation and blend parameters from the CPU simulation.

### Collisions, stacking and scalable neighbors

For simple circles, use distance between centers and summed radii for penetration. Project positions proportionally to inverse mass. Apply a normal impulse only when bodies are closing; for smooth friction derive tangential response and bound it. Treat wall collisions similarly, including outward velocity correction. For many objects, a uniform spatial hash of cell size comparable to interaction radius limits neighbor tests to nearby buckets; update after large moves. For rigid bodies with rotational inertia, arbitrary convex/concave shapes and stacks, select a robust solver such as Rapier/Matter, choose simplified collision geometry and implement custom forces. Keep display meshes/materials independent. For fast bodies, use bounded stepping or engine continuous collision support.

## Original interaction designs from the mechanisms

| Idea | State and mechanism |
|---|---|
| Elastic liquid tab navigation | A spring follows each selection anchor, smooth-union 2D field connects the previous/current marker, SVG contour or shader draws it; commit tab selection immediately and animate rest state. |
| Grabbable product/material specimen | Pointer raycast gives anchor, local mesh deformation and damping restore shape, material settings independently change response and color. |
| Generative particle composition | Sample original icon/drawing into target points; store one destination per particle; use bounded attraction, repulsion, burst impulse, drag and reset. |
| Physical tile wall or card deck | Use constrained rigid bodies, pointer joint and snapping zone with collision. Product ordering is committed on meaningful drop; visual positions settle afterward. |
| Interactive ambient ecosystem | Agent position/velocity, neighbor forces and explicit boundary handling. Match visual form and movement to intended material/subject; optional sound feedback. |

## Verification

- Unit-check fixed-step behavior at multiple render frame rates with the same total simulated time and input sequence. Verify no NaN/Infinity, valid radius/mass, bounded velocity and valid rest-state convergence.
- Pin constraints should keep zero-inverse-mass nodes stationary. Check distance/area error decreases after a projection sweep; test degenerate coincident points and constraints with all nodes fixed. Use an actual visual replay for physics feel and responsiveness.
- For split/merge, count entity IDs after one threshold crossing, test hysteresis/re-grab/merge/reset, and assert conserved total mass/volume where applicable. Inspect collision and normal response separately from the rendered field.
- Test touch, pointer cancellation, repeated grab, resize, background-tab return, and high particle counts. Show the actual interacting geometry rather than relying on numerical checks alone. Measure worst-case step cost and reduce visual complexity or solver budget without silently changing core behavior.
