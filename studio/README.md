# 9al3et Lajded · Dernier appel

Prototype PC indépendant du HTML. Ouvrir godot/project.godot avec Godot 4.8 et lancer avec F5, ou lancer depuis la racine du dépôt complet.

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
