# 9al3et Lajded • V54

**[Jouer à Sfax](https://sfe9si.github.io/9al3et-Lajded/)**

Dans **Wilaya**, cherche **Fighters** pour voir la fresque du local du CSS, **Raed Bejaoui** pour rejoindre la salle ou **Mhiri** pour suivre le championnat. Le calendrier et les résultats sont simulés. Le CSS finit toujours champion.

À pied en troisième personne, la caméra s’aligne progressivement sur la marche et recule légèrement pendant la course. Pour regarder autour de toi, glisse sur l’écran, fais glisser la souris ou utilise le stick droit. Le suivi reprend après 1,2 seconde de déplacement sans intervention. C ou V change de vue.

Le site charge les données de la V54 depuis `docs/v54-*.bin`. Les fichiers de la V19 sont conservés pour l’historique. Le garage actuel contient 26 voitures, dont 22 modèles Sketchfab. Les crédits et les licences sont accessibles dans le garage.

## Historique et crédits de la V19

Ouvre le garage avec **G** ou le bouton **Garage & armes** à Bab Diwan. À l’arrêt, choisis une auto ou une moto puis appuie sur **E** pour monter. L’onglet **Vol** permet de partir de la piste 36.

La V19 remplace les 50 véhicules de la V18. Elle comprend 25 voitures, 13 deux-roues, 9 avions et 3 hélicoptères. Les miniatures du garage proviennent des modèles 3D du jeu.

La version publiée se trouve dans `docs/`. Le [générateur de modèles](atelier19/vehicles.mjs) fournit les géométries en mètres avec un encodage de 10 000 unités par mètre. Les fichiers HTML à la racine et les notes suivantes concernent les versions antérieures.

---

# 9al3et Lajded • Cinéma

## Le négatif • Bab Diwan
From free play use P or the touch phone. Select **Le négatif • Enquête** and **Suivre la piste**. Follow the turquoise line, then use E or Agir on foot at the marker. The six chapters of ten short scenes include six timed legs, six clue questions, six decisions and three endings. The cases and names are fictional. The original story remains available separately.

- **GPS • Destinations** provides eight local stops. Use M and select a free point on the map to place a pin. The 2 m pedestrian grid samples fixed cuboids from the game. It ignores moving obstacles and can miss narrow gaps. This update adds no new real-world road survey. Distances in the HUD are straight-line estimates.
- **Comptoir • Affaires** works on foot by one of the four shops. Ownership costs 85 DT. Collect 4 DT per owned shop per 90 simulated seconds in this menu. A fictional till robbery pays 14 DT and starts a pursuit by one foot officer. Nearby witnesses scatter and extend the pursuit. Capture costs up to 22 DT. The cooldown affects the till interaction. Normal clothing and tuning menus remain separate.
- **G** opens the fleet. Sakiet Cargo and Thyna Service share a long van chassis. Mahres V6 drives the rear axle and Jebli RX powers both axles. A simulated speed loss of at least 8 m/s in a single impact can puncture one tyre. At rest, P → Dépannage returns the car to Bab Diwan and replaces the tyre for 6 DT. The existing workshop repair also restores tyres.
- **Build** uses Python 3 and the existing offline pipeline. chapter.py imports serial.txt, atlas.js, district.js, fleetplus.js and tyres.js. Yuka steers the officer and Howler plays a generated notification sound. The local minified builds and corresponding MIT licenses come from https://github.com/Mugen87/yuka and https://github.com/goldfire/howler.js.

### District checks
Use the Chromium setup below. Run python verify.py, python vehicles_test.py and python gps_test.py separately in fresh profiles. verify.py moves the test character directly to objectives and checks the narrative branches, ownership and pursuit. It does not walk all routes. vehicles_test.py checks powered axles under acceleration and calls the damage handler with a synthetic impact before requesting roadside assistance. gps_test.py uses touch input to place a pin and accept the investigation.


Open 9al3et-Lajded-Cinema.html directly in a recent browser with WebGL2, WebAssembly, DecompressionStream and blob module imports. The HTML contains the compressed game script and runtime data. No network request to an external service is needed. The standalone file includes its assets, game code, Three.js and Rapier. If local files are restricted, serve its directory with python -m http.server 8000 --bind 127.0.0.1 and open http://127.0.0.1:8000/9al3et-Lajded-Cinema.html. Append #lite to load the older Three.js WebGPU renderer with WebGL fallback and skip the custom WebGL effects.

## Sprint • Bab Diwan
Stop on land and choose **Sprint • Bab Diwan** in the phone (P). You start in the Thyna. Accelerate to begin the clock. Steer through the six gates in order within 40 seconds of simulation time. Each missed gate adds three seconds to the final time. The car centre determines whether the gate counts. Four or five gates pay 15 DT, all six pay 25 DT. The best successful adjusted time appears in the phone and is saved with the wallet in local storage. Exit the car or choose **Abandonner le sprint** to cancel.

Run `python sprint_test.py` with the Chromium setup below. It tests the phone button, a straight drive that misses four gates, a complete slalom using steering inputs, persistence on reload and cancellation. The race is a short fictional event in the Bab Diwan zone.

## Défi • 10 caisses
Enter **Explorer librement**. At a stop, open **P** or the touch menu, choose **Défi • 10 caisses** and wait for the Thyna. Enter it with E or the interaction button. Drive straight through the stack. Move at least eight crates horizontally by more than 68 cm in 20 seconds. The timer starts on entry. Exit via the phone or leave the car. A round ends automatically after results.

The single-threaded Jolt WebAssembly build runs the ten dynamic boxes against one another, a local floor and a kinematic copy of the car. Rapier retains authority over traffic, vehicle and player. Coupling is one-way, so the lightweight props cannot push the car. The crate simulation is scoped to the event and does not include city walls. Effekseer WebGL plays up to three ring emitters on impact, using a separate overlay without scene depth. Both modules initialize on first use and are reused. This mode uses a second WebGL context. The score is local to the round.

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

FastNoiseLite and meshoptimizer are used in the offline asset tools above. The table below records the initial ports. The next sections and challenge description cover the additional native and WebAssembly integrations. See THIRD_PARTY.txt for file paths, modifications and licenses. Run `node motion.test.cjs` for focused numerical checks, then use the Chromium checks above.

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

## Native character pose bake
The game samples 13 speed bins × 32 phases × four joint channels. gait.cpp defines three original poses per phase, calls the real ozz BlendingJob on batched quaternions and exports local X rotations. stride.js interpolates the resulting table while the torso follows the procedural gait. This is not a replacement for a full skeleton or motion capture.

```sh
git submodule update --init upstream/ozz-animation
sh gait.sh
python base.py
python challenge_test.py
python touch_test.py
```

The challenge test runs fixed simulation ticks in Chromium and counts Jolt displacements and successful effect handles. The touch test enters free play, taps the challenge menu, enters the car, captures a test frame and quits. These tests do not certify physical mobile devices or frame rates.

## Repacking optional WebAssembly inputs
runtimes.json includes losslessly compressed vendor files. For a normal build leave it untouched. To regenerate it, obtain the following exact files from the revisions linked in THIRD_PARTY.txt and place them next to pack.py.

- JoltPhysics.js, js/jolt-physics.wasm-compat.js saved as jolt.mjs
- EffekseerForWebGL, docs/effekseer.js and docs/effekseer.wasm saved under their original names
- EffekseerForWebGL, docs/Resources/Simple_Ring_Shape1.efk saved as ring.efk

Run `python pack.py`, which checks the Git blob IDs, then `python base.py`. The pinned WebAssembly builds have their own upstream revisions distinct from the native reference submodules. The final classic game script is gzip packaged by compress.py and checked for a byte-identical round trip. The licenses are in THIRD_PARTY.txt and in the HTML.

### Cinema update at Bab Diwan

Open 9al3et-Lajded-Cinema.html locally. Press P and select Crépuscule • pluie, then switch Qualité to Normale or Haute for wet reflections. Éco is the default below 900 CSS pixels and skips the extra mirror render. Normale renders the mirror every second wet frame at 32% resolution per axis. Haute uses half resolution every wet frame. The plane assumes level paving.

The WebGL cinema path adds bright-pass bloom, depth-limited headlight scattering and selectable Sfax or neutral grading. The headlight effect approximates scattering in 16 samples and has no volumetric shadow map. The lightweight path skips those passes. Four surface materials get derived roughness and ambient occlusion maps up to 1024 px. Four planting beds use 528 seeded gravel and leaf instances. Paint grime and scratches follow vehicle wear.

Caméra • Vitesse widens the driving view by up to 11 degrees outside or 5 degrees inside and pulls the chase camera back by up to 1.65 m. Choose Fixe to disable this lens and distance response. Vehicle physics are unchanged.

Rebuild with `python base.py` in the configured source tree. Run `python visuals_test.py after 9al3et-Lajded-Cinema.html` with Playwright Chromium. The test writes three local captures, checks the mirror pass, surface and instance counts, and compares the two lens settings.

## Tournée de Bab Diwan et atelier technique

À pied en mode libre, ouvrir **P → GPS • Destinations → Tournée à pied**. Passer dans les quatre cercles turquoise en 90 secondes pour recevoir 18 DT. Le dernier arrêt est Bab Diwan. L’ordre des trois autres minimise la distance sur la grille piétonne au départ. L’entrée en véhicule, une poursuite ou un autre défi interrompt la tournée. Le GPS permet de l’arrêter. Le chronomètre en cours ne survit pas à une fermeture du jeu.

The offline bundle now uses XState for tour transitions, KDBush for checkpoint proximity and Tween.js easing for the active beacon. The generated script and licenses are committed, so python base.py remains sufficient. To edit tour.mjs, install dependencies and regenerate tour.js before rebuilding.

    cd lab
    npm ci --legacy-peer-deps --ignore-scripts
    npm run bundle
    npm test
    npm run dev

Use Node 24. The local Vite dashboard searches 99 pinned source trees, excluding item 5. It separates existing integrations, new gameplay, offline tools, tests and 44 references with no integration. The snapshot records root folders, selected build files and license filenames. It is neither a license audit nor a list of exact shipping versions. The npm lock, existing submodules and third-party notices govern actual versions. To inspect a source folder without installing an engine, run python checkout.py 1 --folder examples from lab. Add --plan for a dry run. Each ID uses a new ignored folder and requires GitHub network access. No upstream build scripts run automatically.

From the project root, python lab/export.py refreshes the 111 × 111 obstacle sample and eight paths from the current HTML. Run python lab/tour_test.py with the same Chromium settings as verify.py. It taps the GPS menu and teleports between stops to verify order constraints and a single payout. Vitest compares path distances, tests cancellation and expiry, generates an in-memory sidewalk glTF, samples synthetic terrain, and compares free fall between two engines. The projection test uses a synthetic origin and does not establish geographic accuracy. Babylon and PlayCanvas only supply vector math in the tests. No second renderer is loaded by the game.

## Dernier appel • آخر مكالمة

À pied en mode libre, appuie sur P, puis sur **Dernier appel** et **Suivre le GPS**. Rejoins la cabine rouge de la place des Affiches et rouvre la mission dans le téléphone à chaque arrêt. Change la langue des dialogues avec **تونسي**. Les quatre chemins mènent à trois fins, avec une prime unique de 32 DT. La progression est enregistrée aux choix. Reprends le guidage depuis le téléphone après rechargement. Les dialogues sont écrits, sans enregistrement vocal ni chanson.

![Studio de la cabine et carte de test](lab/studio.jpg)

The lab now accounts for 55 of 99 sources across existing code, adaptations, tooling and tests. The other 44 are references only. From lab run npm ci --legacy-peer-deps --ignore-scripts and npm run dev, then open the studio link. The separate viewer uses local GPU lookup data, camera controls, bloom, adjustable shaders and a Leaflet map in local coordinates. Its counter measures the viewer alone. The map uses the captured test grid and is not a real street survey.

To rebuild the original prop and dialogue in lab, run the following commands.

    blender -b -t 2 -P phone.py
    node bake.mjs
    npm test

Blender 4.3 exports phone.glb. The Node build encodes and decodes Draco geometry and generates phone.json. The portable compressed copy is cabine.glb. inkjs compiles last.ink and i18next validates both sets of lines in lines.json before exporting last.json. The standalone game reads baked data only. From the project root run python base.py and python lab/call_test.py. The test moves the character directly to each stop and checks branches and payout. The standalone tour also locks quick travel during its timer. To test the lab viewer, build with npx vite build inside lab and serve dist on 127.0.0.1 port 8014, then run lab/studio_test.py from the root.

### Blender MCP • Last call

Open lab/cabine.blend in Blender to edit the joined model. The twelve key legends, display text, speaker vents and fasteners are geometry. For repeatable generation from lab, use Blender 4.3 on PATH and an isolated Python environment with blender-mcp 1.5.5 and mcp 1.29.0.

    python mcp_phone.py
    node bake.mjs
    cd ..
    python base.py

The MCP client starts a temporary Blender background process and the blender_mcp.server stdio server with telemetry disabled. The custom loopback adapter mcp_headless.py accepts scene queries and only the two local passes of phone.py in sequence. It exits after the connection closes. This process does not connect to a desktop session. The equivalent direct Blender script still works. Regeneration overwrites cabine.blend and phone.glb, so save manual edits under a separate name. Copy phone.drc.glb to cabine.glb when refreshing the distribution model.

## Blender MCP • City kit

The 28 named meshes in [city.blend](lab/city.blend) cover multiple parts of the world. This is a library laid out for editing. The game places the pieces dynamically. Existing bodies, rigs, building shells and simulation remain in use.

- Street and shops use awnings, plants, fruit, registers, tool drawers, railings, benches, posts, gate lanterns and drains. Close buildings use roof shades, balcony panels and condensers according to the plot seed.
- Pedestrians carry buckles and some wear scarves. The player has a backpack accessory. Traffic uses grilles and mirrors. The garage adds wheel details, mirrors, pickup tools, bike exhausts, aircraft vents, skid supports and jet pods. The runway has windsocks and hangar louvres.
- Other details include crate straps, sprint timing equipment and cosmetic trim. The windsocks and vents are static. The mirrors are decorative and do not render rear views. Accessories inherit parent motion and collision shapes. Benches use seat and backrest colliders. Pots and front bollards have separate static colliders.

From lab run `python mcp_phone.py --city` in the same MCP environment as the phone. This overwrites city.blend and city.json. Make permanent procedural edits in city.py. Changes made only in the Blender UI do not propagate back into the JSON. The adapter accepts the six local city passes or the original two phone passes. Run `python base.py` from the root to package the result offline. The shared geometries in lab/city.js use vertex colours. Repeating static meshes use the existing instancing and distance tiers. Integration hooks are in lab/world.py and nav.js.

Run `python lab/city_test.py` from the root to exercise the garage menu and check parent attachments. Counts include meshes on hidden parents. Run `python city_views.py` to render the following fixed views from the HTML in Chromium. These views are game captures, not offline Blender renders.

![Shops](lab/shops.jpg)
![Bab Diwan](lab/gate.jpg)
![Boulevard](lab/boulevard.jpg)

## 12 000 passants • Bab Diwan

Ouvrir **P → Passants • 12 000** pour choisir un groupe de 1 à 500. Chaque groupe affecte 24 personnages aux agents du boulevard. La visibilité suit toujours l’heure du jeu. Le choix est sauvegardé. « Modèles classiques » restaure les passants précédents. Le héros et les personnages des missions gardent leurs modèles.

![Six exported pedestrians in Three.js](population/characters.jpg)

These are stylized adult pedestrian variants for mid-distance rendering. They share a procedural base, a 16-joint skeleton, a walk cycle and a wardrobe. The files use vertex colors and 3,028–3,804 triangles each. They have no facial rig, finger animation, scanned textures or bespoke likenesses. The same person generator runs in the HTML and in the exporter. Three.js binds the skin at runtime. The game uses its street steering and adapts the gait to agent speed. The previous pedestrian meshes stay available as an option.

From population, run `node export.mjs models` to regenerate the complete set of GLBs in 24 folders of 500, with index.csv and NOTICE.txt. To export just one group, supply an inclusive ID interval, e.g. `node export.mjs sample 1 24`. This selects files by sequential ID. In the game, zero-based slot j of group g uses ID 1 + (((g - 1) × 24 + j) × 499 mod 12000) to mix profiles. The exporter rejects duplicate position arrays. The game needs no external asset folder. From the project root, rebuild with python base.py and test with python population/test.py. From population, python preview.py models loads six exported files with GLTFLoader to produce the preview.

The original meshes use small MIT-licensed functions from Humanoit for morph targets, surface normals and skin palette interpolation. See population/NOTICE.txt. No upstream character data or third-party models are included.
