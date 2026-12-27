# 9al3et Lajded · Garage Sculta

![25 modèles du garage](Garage-Sfax.jpg)

Le jeu HTML avec le garage Sculta se reconstruit avec `python3 base.py` depuis la racine du dépôt complet. Ouvrir le fichier 9al3et-Lajded-Cinema.html produit par cette commande et utiliser G ou le bouton Garage. Le HTML historique conservé dans Git ne contient pas cette mise à jour. Le cache baked.zip suffit pour la compilation. Le projet Godot reste indépendant.

[Sculta-69.zip](Sculta-69.zip) contient les modèles GLB et les sources Sculta. Les noms commencent par 0 pour les autos, 1 pour les motos, 2 pour les aéronefs et 3 pour les accessoires d'arsenal. Le second nombre est l'index à partir de zéro dans list.json. Coordonnées des GLB en mètres, Y vers le haut, avant vers -Z.

## Reproduction

Avec Python 3, ImageMagick 7 et les CLI de [Sculta](https://github.com/wrong-nebula/sculta/tree/6b63c235f32a2a57ebeb0b914f04cd6b4e669208) et [Jolteon](https://github.com/wrong-nebula/jolteon/tree/69f0825a118a519257e09b38261cd80d39f4ec34) dans PATH, lancer les commandes suivantes.

```sh
cd motors
python3 bake.py
python3 urban.py
python3 skin.py
python3 renders.py
python3 package.py
cd ..
python3 base.py
```

bake.py convertit les axes et les instances du GLB, sépare les roues et regroupe les triangles par matériau. Le moteur conserve la simulation Rapier, les rotors animés, les feux et les commandes. Les collisions automobiles restent des volumes simplifiés. Les véhicules de circulation partagent neuf modèles.

Les 15 surfaces de skin.py sont réutilisées par le générateur des 12 000 passants, avec morphologie et squelette Humanoit. Ce ne sont pas 12 000 sculptures individuelles. urban.py convertit les 28 objets de ville et le téléphone existants par couleur avec Sculta, en vérifiant les triangles et en tolérant la suppression des faces dégénérées. Les bâtiments procéduraux, le terrain, les effets et certains personnages spécifiques restent générés par le moteur d'origine.

## Tests

Depuis la racine avec Playwright, définir CHROMIUM vers un exécutable Chromium compatible WebGL 2 et lancer `python3 motors/test.py`, `python3 vehicles_test.py` et `python3 population/test.py`. Pour vérifier les 12 000 variations avec Node, décompresser le script du jeu au préalable.

```sh
python3 -c "from pathlib import Path;from compress import unpack;Path('expanded.tmp').write_text(unpack(Path('9al3et-Lajded-Cinema.html').read_text()))"
node motors/people.cjs expanded.tmp
```
