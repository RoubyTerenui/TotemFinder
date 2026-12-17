# 🍄 ChampiGuesser

Entre ton nom, réponds à 10 questions mystiques et découvre ton champignon totem parmi 81 espèces réelles, avec sa rareté à la manière d'un jeu de cartes à collectionner.

## Lancer

```bash
./start.sh              # http://localhost:8080
PORT=3000 ./start.sh    # autre port
```

Il faut seulement `python3`. Aucune dépendance, aucun build.

## Raretés

| Rareté | Probabilité approx. |
|---|---|
| Commune | ~39 % |
| Peu commune | ~28 % |
| Rare / Rare dorée | ~17 % / ~3 % |
| Épique / Épique dorée | ~8 % / ~1,5 % |
| Légendaire / Légendaire dorée | ~3 % / ~0,5 % |

Les réponses forment un profil (Feu, Eau, Terre, Air, Ombre, Lumière). La rareté est tirée au sort : un profil très marqué favorise un peu les raretés hautes. Ensuite, l'espèce est choisie parmi les 3 plus proches du profil. « Rejouer l'invocation » refait un tirage avec les mêmes réponses.

## Structure

- `js/mushrooms.js` : le catalogue (traits, visuel, description, pouvoir)
- `js/questions.js` : les 10 questions
- `js/engine.js` : le tirage (sans DOM, testable sous node)
- `js/art.js` : les illustrations SVG procédurales
- `js/app.js` : l'interface, les particules et la séquence de reveal
- `css/style.css` : la direction artistique et les animations
