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
