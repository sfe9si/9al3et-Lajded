# 9al3et Lajded • Cinéma

Open 9al3et-Lajded-Cinema.html directly in a browser with WebGL2. The standalone file includes its assets, game code, Three.js and Rapier. If local files are restricted, serve its directory with python -m http.server 8000 --bind 127.0.0.1 and open http://127.0.0.1:8000/9al3et-Lajded-Cinema.html. Append #lite to load the older Three.js WebGPU renderer with WebGL fallback and skip the custom WebGL effects.

## Try it
Choose Explorer librement. Open P or the touch menu. Essayer la Thyna S21 places the new car at Bab Diwan. E enters, F exits, WASD/ZQSD drives, drag to look and L controls lights. G opens the vehicle selector. Choose Crépuscule • pluie for sunset rain or Midi • soleil for daylight. K switches the post-processing pass on/off. J switches the indirect light approximation. These changes preserve the underlying game, including the prologue, deliveries, aircraft and Dernier Convoi. The car is a new fictional variant sharing the existing chassis.

## Build
Use Python 3 and run python base.py in this directory. The source GI HTML, compiled vendor.out and processed scan.json are included so no download is required. The build translates the previous standalone game into the new edition. Identifiers depend on that exact source. Do not minify it again before building.
To regenerate vendor.out run npm ci then npx esbuild vendor.js --bundle --minify --global-name=VFX --outfile=vendor.out. Rebuilding scan.json optionally requires numpy and Pillow, python download.py then python rock.py. The bundled rock.json describes the Poly Haven files.

## Implementation
- street.js uses a Catmull–Rom circuit with two lanes on the main boulevard, spacing, speed limits in turns, and obstacle braking. 24 pedestrians use three bounded walkway strips and local avoidance. This is local simulation, not citywide navigation or a guarantee against player collisions.
- detail.js adds grille slats, aero pieces, trim and a light bar. fx.js handles spring forces on the body, scan loading, flake paint, leaf transmission approximation, emissive windows/signs/lights, time-varying sun and sky, three shadow cascades and a finite-difference ripple grid. Existing Rapier wheels keep their contact transforms.
- post.glsl reconstructs scene positions from depth. Wet ground and car paint trace visible reflections, with roughness blur and edge fade. Off-screen detail is unavailable. Motion blur uses previous camera transforms and approximate object bounds for traffic and walking characters. The player's vehicle is masked. There is no individual motion buffer for every limb or debris fragment. Local smoke uses a ray-marched noise field at the stalls. Heat haze uses a screen distortion. Relief uses a short parallax occlusion trace with an estimated height from texture luminance. It does not alter collision geometry.
- The controls and gameplay remain in French. Software-rendered Chromium tests do not measure mobile performance. Use #lite on constrained devices if necessary.

## Verification and attribution
qa.py checks traffic, walkways and car selection. play.py uses the normal game menu. They require Playwright Chromium. The screenshots use a test camera, a fixed weather state and hidden HUD. No image generation.
Boulder 01, Poly Haven, https://polyhaven.com/a/boulder_01, CC0. Geometry simplified and images converted to WebP for the palm beds. Previous textures also credit Poly Haven. OpenStreetMap contributors, ODbL https://www.openstreetmap.org/copyright. See the HTML for Three.js MIT and Rapier Apache-2.0 notices. CSM and FullScreenQuad are Three.js addons.

## Night drive
In free exploration, open the phone (P or touch menu) and choose **Nuit • phares**. This sets clear weather, advances the clock to 22:00 and switches on the headlights. Use L to toggle them or select **Midi • soleil** for noon with headlights off.

## Run the checks
From the project root, use Python 3 with Playwright. For an existing Chromium binary, set CHROMIUM to its absolute path instead of running the browser installation step.

```sh
python -m pip install playwright
python -m playwright install chromium
python base.py
python qa.py 9al3et-Lajded-Cinema.html
python play.py 9al3et-Lajded-Cinema.html
```

The simulation check samples spacing and sidewalk bounds along the local circuit. The browser check selects the car, drives, and switches between rain and night using touch controls and keyboard input.

## Asphalt and stone preprocessing
The Cinema build includes two offline processing steps. The generated data is tracked, so normal builds still require only Python. To regenerate after changing the scan or the noise settings, run these commands from the repository root on Linux with Node 22+ and g++.

```sh
node optimize.mjs
g++ -O2 -std=c++17 -fwrapv wet.cpp -o /tmp/lajded-wet
/tmp/lajded-wet | base64 -w0 > wet.b64
python base.py
```

- [FastNoiseLite](https://github.com/Auburn/FastNoiseLite) generates a seamless 192 × 192 depression map. Select **Crépuscule • pluie** in the phone menu to see the changing wet areas. The shader uses two world-space samples, rainfall and the ripple field. This changes the rendered reflections only. The MIT notice is in FastNoiseLite.h.
- [meshoptimizer](https://github.com/zeux/meshoptimizer) reorders indices and vertices of the scanned boulder. The script checks oriented triangles including normals and UVs before writing stone.json. On the included asset, a simulated 16-entry LRU vertex cache misses 17,392 times versus 47,619 before reordering. This is a model-level diagnostic, not an FPS benchmark. See meshoptimizer-LICENSE.md.

## Nine upstream projects
The HTML remains offline. Git submodules under upstream/ are optional reference checkouts. To inspect one project, run e.g. `git submodule update --init upstream/JoltPhysics`. Downloading all nine can be large. The Python build needs none of those checkouts.

FastNoiseLite and meshoptimizer are used in the offline asset tools above. For the other seven, this version ports individual routines to JS and GLSL. See THIRD_PARTY.txt for file paths, modifications and licenses. Run `node motion.test.cjs` for focused numerical checks, then use the Chromium checks above.

| Project | Live use | Scope |
|---|---|---|
| JoltPhysics | Implicit spring impulse for pitch, roll and heave | Rapier still controls wheel contacts and collisions |
| RecastNavigation | DetourCrowd swept circle prediction for approaching pedestrians | Local steering on existing sidewalks, no citywide navmesh |
| Terrain3D | Height-weighted material blending for wet ground | Shader only, no Godot terrain editor |
| Effekseer | Cubic curves shaping smoke growth and fade near food stalls | No external effect file player |
| Material Maker | Two procedural scratch layers on nearby car paint | Shader port with a local random function |
| ozz-animation | Wrapped gait cycle based on movement speed | Procedural rig, no Ozz skeleton import |
| raylib | raymath velocity approach limits pedestrian acceleration | Three.js renders the scene |

Use the default Cinema renderer for shader effects. Choose daylight to watch pedestrians, switch to rain to compare ground materials and approach the Thyna S21 to inspect paint. The motion ports run on the existing fixed simulation step.

## Sidewalks, wheel contact and distance detail
The latest build uses the pinned Recast C++ implementation offline. It rasterizes the three modeled sidewalk strips, marks twelve bench footprints, erodes the walkable region for agent clearance and generates polygon meshes. The JS walker reads conservative cross-sections of these polygons. This assumes one continuous passage per slice, so it must be replaced with corridor queries before adding branching streets. Bench rendering and fixed collision boxes use the same exported placement data. raymath.h supplies native vector interpolation in the exporter.

FastNoiseLite's surface field and the two-layer Terrain3D blend are sampled at each grounded wheel, using bilinear base-level samples. The shader uses mipmaps at distance. Wetness advances on the fixed physics step. Jolt-style paired anti-roll impulses are applied only on grounded axles in moving cars. The deformation of the body remains visual and separate from wheel contacts. The ozz-inspired blend controls walking and running poses. Effekseer quartic falloff shapes rear wheel mist, a screen effect, and Material Maker scratches modulate paint highlights.

Meshoptimizer produces shared-vertex rock LODs at 9 and 27 metres. Triangles per instance are 27,452, 4,077 and 777. All levels retain the same fixed collider. These counts are not a frame rate measurement.

### Optional asset rebuild on Linux
Normal builds still use only Python and the checked-in assets. For native regeneration, use a C++17 compiler, Node 22.18+ and these three submodules. Run from the root of the Git checkout.

```sh
git submodule update --init upstream/recastnavigation upstream/raylib upstream/meshoptimizer
sh bake.sh
node optimize.mjs
node lod.mjs
python base.py
node motion.test.cjs
python qa.py 9al3et-Lajded-Cinema.html
python play.py 9al3et-Lajded-Cinema.html
```

The QA run samples 4,600 traffic and pedestrian updates. It then enters the Thyna, drives and turns under rain for 108 steps and checks displacement, engine force and per-wheel friction. Use the normal phone menu to try the rainy dusk preset. The simulation test runs in a temporary instrumented copy of the game.
