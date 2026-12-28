# Projectiles · 9al3et Lajded

À pied, ouvrir Garage avec G ou le bouton tactile. Choisir Armes puis un modèle. Clic gauche ou Tir pour tirer, R pour recharger, X pour ranger. Le chargeur vide se recharge automatiquement. Trois cibles sont disponibles face au point de départ. Dernier convoi lance le combat contre les gardes.

Chaque tir utilise des projectiles de jeu à vitesse finie, simulés au pas de 1/60 s avec gravité. Chaque segment de déplacement est testé contre Rapier et les volumes cylindriques des passants visibles. Le premier obstacle arrête le projectile. La portée et les coefficients sont réglés pour le jeu. Les impacts sont non sanglants. Les traces de projectiles et les marques temporaires réutilisent des maillages.

Les gardes et le joueur échangent des tirs pendant Dernier convoi. En exploration, un passant blessé fuit ou tombe temporairement et la police intervient. Les voitures de circulation freinent puis récupèrent progressivement. Le véhicule personnel conserve son usure habituelle et perd de la puissance. Les caisses du quartier réapparaissent après 20 secondes si leur emplacement est libre. Les dégâts aux PNJ et au trafic restent locaux à la session.

Depuis la racine, lancer python base.py, python publish_pages.py puis python shots/test.py avec Playwright et Chromium. Définir CHROMIUM si nécessaire.
