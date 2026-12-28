# Le négatif · prologue

![Hédia au café du rempart, capture en jeu](Hedia.jpg)

Dans le jeu, ouvrir le téléphone avec P ou le menu ☰ et choisir « Prologue • Le négatif ». Six plans de dix secondes retracent le récit d’Hédia. Pause, Lecture, déplacement sur la barre, Suivant et Quitter sont disponibles. La simulation du monde est suspendue pendant la lecture. Les plans utilisent les décors et la lumière de la partie, avec les images calculées en temps réel et du texte français sans doublage.

Le lecteur de 9al3et Lajded utilise la validation validateFilmPlan de thehiggsfieldai/OpenHiggsfield (deploy/story/films.mjs) et le rythme EASE_IN_OUT de Story Studio. Le scénario, les plans, le montage interactif et le rendu local sont propres au jeu. Aucun serveur de génération, envoi de données, modèle distant ou secret dans le navigateur.

Le fichier head.json contient la tête simplifiée du maillage hm08 de MakeHuman pour les passants personnalisés et Hédia. Les cheveux, les yeux, les tenues, les variations corporelles et l’animation restent ceux du jeu. Le mode classique reste disponible. Pour recréer cette géométrie depuis la racine du projet, utiliser python film/head.py /chemin/vers/base.obj avec le fichier de la révision indiquée dans NOTICE.txt. L’outil vérifie son identifiant Git avant extraction. Le jeu et sa compilation courante utilisent le fichier précalculé.

Pour compiler, lancer python base.py puis python publish_pages.py. Les tests python film/test.py et python population/test.py utilisent Playwright et Chromium. Définir CHROMIUM si nécessaire. PREVIEW=/tmp/plan permet d’enregistrer une vue de chacun des six plans.
