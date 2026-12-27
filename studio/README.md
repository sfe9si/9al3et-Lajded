# 9al3et Lajded · Dernier appel

Prototype Godot indépendant du HTML. Ouvrir godot/project.godot avec Godot 4.8 et lancer avec F5, ou lancer depuis la racine du dépôt complet.

```sh
godot --path studio/godot
```

Avance vers la cabine. ZQSD ou WASD pour marcher, flèches gauche et droite ou glisser avec le bouton gauche pour regarder. E à moins de 2,6 m de la cible, 1 ou 2 ou clic pour choisir. Tab change la langue des dialogues. La flèche indique de quel côté tourner. Les 32 DT sont attribués une fois par session, indépendamment de la sauvegarde web.

Le décor simplifié utilise huit accessoires de city.json, la cabine de phone.json, les coordonnées de scene.json et les dialogues de last.json. Garder le dossier lab à sa place. Un export autonome nécessitera d'y incorporer ces données. La scène est construite au lancement. Aucun service IA requis pour jouer.

## Tests depuis la racine

```sh
godot --headless --path studio/godot --quit-after 90 -- --test
python studio/test_media.py
```

Vérifier la ligne PASS et l'absence d'erreurs. Test de marche avec W, sol, cabine, quatre parcours par repositionnement aux objectifs. Le test Python utilise du silence et un serveur local factice.

## Outils de développement facultatifs

- [Godot MCP](https://github.com/Coding-Solo/godot-mcp) a créé la scène et piloté le lancement. Sous Linux avec Node, Godot dans PATH et le paquet Python mcp, installer via `npm install --prefix studio --no-save --ignore-scripts @coding-solo/godot-mcp@0.1.1` puis lancer `python studio/mcp_check.py "$PWD/studio/node_modules/@coding-solo/godot-mcp/build/index.js"`.
- [Claude Code Game Studios](https://github.com/Donchitos/Claude-Code-Game-Studios/tree/abc0de79d6ceb0b5d7aa693945849b3937afbe6a) a fourni le validateur GDScript. Après clonage séparé, lancer `godot --headless --path studio/godot -s /chemin/absolu/Claude-Code-Game-Studios/.claude/scripts/godot-parse-check.gd -- res://game.gd res://face.gd`. Aucun agent Claude lancé.
- [UnrealClaude](https://github.com/Natfii/UnrealClaude) avec son [pont MCP](https://github.com/Natfii/ue5-mcp-bridge/tree/e7c96c617143f43070d47e41d3783a449d2519a4). Installer les dépendances du pont, activer le plugin dans Unreal Editor sur le port 3000 puis lancer `python studio/mcp_check.py /chemin/ue5-mcp-bridge/index.js --unreal`. Lecture de unreal_status uniquement. Aucun projet UE fourni.
- [ACE-Step 1.5](https://github.com/ACE-Step/ACE-Step-1.5) avec son serveur local actif, lancer `python studio/media.py music --port 8001`. Cette commande demande un instrumental original de 30 s et remplace godot/music.wav si le résultat est un WAV PCM16 valide.
- [Audio2Face-3D](https://github.com/NVIDIA/Audio2Face-3D-Samples) avec une voix autorisée et le fichier animation_frames.csv produit par le client NVIDIA. Lancer `python studio/media.py face animation_frames.csv voix.wav`. Entrée PCM16, timeCode en secondes et colonnes blendShapes.JawOpen, EyeBlinkLeft et EyeBlinkRight avec le même préfixe. Le script remplace voice.wav et face.json localement. Au premier appel, un portrait 2D suit ces trois paramètres. Aucun modèle de visage 3D ni calcul NVIDIA embarqué.

Relancer le jeu après import. Les voix, animations faciales et musiques générées restent locales. Les services ACE-Step, NVIDIA et Unreal Editor étaient indisponibles lors des tests. Affichage et son sur machine réelle à vérifier.

## Navigation et écran tactile

M ou icône carte pour agrandir et réduire le plan du quartier. La ligne turquoise guide vers le prochain objectif. La grille A* est calculée au lancement sur les obstacles physiques fixes avec un pas de 1 m. Le chemin est recalculé au changement de case ou de destination. La distance affichée reste à vol d'oiseau. Le plan représente la scène de la mission, sans géolocalisation réelle.

Sur écran tactile en paysage, utiliser le joystick à gauche, glisser à droite pour regarder, toucher la main près de la cible, puis les réponses du dialogue. Le bouton de langue bascule entre français et arabe. Test des événements tactiles simulés avec `godot --headless --path studio/godot --quit-after 90 -- --test --touch`. Aucun paquet Android ou iOS produit.

- [Virtual Joystick Godot](https://github.com/MarcoFazioRandom/Virtual-Joystick-Godot/tree/b90891ee990881757105883677adbb619f4c319c) dans godot/vendor/stick.gd, licence MIT jointe. Adaptations pour éviter un conflit de nom, accepter les boutons tactiles via émulation souris, et ignorer les contacts quand le joystick fixe est masqué.
- [Lucide](https://github.com/lucide-icons/lucide/tree/d12716834ef2abe45c351e72f023ab69b6738fe2) pour les cinq icônes SVG dans godot/vendor avec la licence et les attributions jointes.

## Passants et collisions

Huit passants animés se déplacent dans la scène Godot. Depuis le départ, avancer vers la cabine et observer les passants qui traversent entre la cabine et le joueur. Un passant peut dévier, contourner le joueur ou se retourner s'il reste bloqué. Les corps mobiles sont sur la couche 2. La carte calcule les itinéraires sur la seule couche 1 pour ne pas figer une personne sur le trajet. Les passants s'arrêtent pendant le dialogue et la consultation de la carte agrandie.

Les quatre fichiers people/*.bytes sont des GLB compressés avec gzip, produits depuis population/ avec `node export.mjs /tmp/pop 1 4` puis `gzip -nc` sur chaque GLB du lot 01. Voir population/NOTICE.txt pour la licence Humanoit.

Depuis la racine, lancer `godot --headless --path studio/godot --fixed-fps 60 --quit-after 900 -- --test --touch --contacts`. Vérifier les trois lignes PASS et l'absence d'erreurs. Les contrôles portent sur les collisions de face et de côté, le recul, le contournement d'un joueur immobile, le croisement entre deux passants, les entrées tactiles et les trajets GPS.

## La cassette de Rim et la marche des passants

À la cabine, appuyer sur E ou toucher la main. Un clic sur la cassette dans le dialogue lance sa rotation en 3D. Un second clic revient à la vignette. La rotation s'arrête quand le dialogue se ferme.

Les fichiers générés sont inclus. Aucun outil Rust requis pour jouer. Pour les reconstruire, utiliser les révisions de workshop/versions.txt des dépôts GitHub de wrong-nebula. Dans chaque dépôt, compiler avec `cargo build --locked --release -p NOM-cli --bin NOM` en remplaçant NOM par le nom du dépôt. Ajouter les quatre répertoires target/release au PATH, puis exécuter `sh workshop/bake.sh` depuis studio avec Python 3 et gzip.

- [Sculta](https://github.com/wrong-nebula/sculta) construit les sept pièces de la cassette.
- [Hullyeah](https://github.com/wrong-nebula/hullyeah) soude les sommets, corrige les normales et vérifie la fermeture des maillages. rim.bytes contient le GLB compressé avec gzip.
- [Jolteon](https://github.com/wrong-nebula/jolteon) produit rim.png hors ligne par lancer de rayons sur CPU. Godot assure le rendu interactif.
- [BoneDry](https://github.com/wrong-nebula/bonedry) génère le cycle de marche. stride.py adapte les trajectoires à dix articulations Humanoit en flexion et extension. Ce cycle est prévu pour un sol plat. L'animation Walk d'origine reste disponible.

Le test avec --contacts vérifie aussi la lecture du nouveau cycle, la présence des pièces, le passage en vue 3D et son arrêt. Ces contrôles sans écran ne valident pas le rendu final sur téléphone.
