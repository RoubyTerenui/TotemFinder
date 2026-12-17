# Ton Animal Totem

Application web statique : 8 questions mystiques déterminent ton animal totem parmi 200 animaux exotiques répartis en 5 raretés.

## Lancer

Ouvrir `index.html` dans un navigateur, ou servir le dossier avec `python3 -m http.server 8000` puis ouvrir le port 8000 en local.

## Vérifier le bestiaire

```bash
node scripts/simulate.js
```

Contrôle les 200 animaux (doublons, voies valides), simule les 4⁸ = 65 536 combinaisons de réponses, affiche la répartition des raretés obtenues et liste les animaux jamais atteignables.

## Fonctionnement

- `js/questions.js` : les 6 voies (Flamme, Onde, Souffle, Racine, Ombre, Lumière) et les 8 questions. Chaque réponse donne 2 points à sa première voie et 1 à la seconde.
- `js/animals.js` : le bestiaire `[nom, région, rareté 1-5, voie principale, voie secondaire, don]`.
- `js/engine.js` : calcul pur (sans DOM). Un hash des réponses tire la rareté (45/28/16/8/3 %, avec un léger bonus pour les profils très marqués), puis l'animal de cette rareté le plus proche du profil (similarité cosinus) est retenu. Mêmes réponses → même totem.
- `js/app.js` : interface (questions en un clic, révélation, sceau SVG généré, copie du résultat).

Ajouter ou retirer un animal change la répartition : relancer `node scripts/simulate.js` ensuite.
