# Sfax · Kit Sculta du quartier

![Vue dans Chromium](Bab-Diwan.jpg)

45 éléments de décor (11 216 triangles au total avant instanciation). Dans Sfax-Decors.zip, chaque fichier .sculta est accompagné de son export GLB. Les géométries en mètres utilisent Y vers le haut et +Z vers la rue. Le JSON commun stocke les coordonnées par pas de 0,1 mm et les indices de triangles par couleur.

Depuis la racine, avec les dépendances du projet et Sculta dans le PATH, régénérer les modèles avec `(cd souk && python build.py)`. Cette étape est facultative puisque le JSON est fourni. Construire le jeu avec `python base.py` puis ouvrir 9al3et-Lajded-Cinema.html. Pour les tests, utiliser Playwright avec Chromium et lancer `python souk/test.py`, `python verify.py` et `python motors/test.py`.

Le test du kit charge cinq positions du quartier et vérifie que chaque géométrie apparaît au moins une fois dans le graphe de scène. Les maxima par modèle ne correspondent pas à une seule vue. Les façades détaillées dépendent de la distance. Les objets de vitrine et de comptoir restent décoratifs. Les bâtiments conservent leurs volumes de collision et les principaux meubles au sol reçoivent des volumes simplifiés. La scène Godot utilise une sélection du kit dans son espace de test.
