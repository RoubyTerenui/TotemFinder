/* ChampiGuesser — les 10 questions mystiques.
 * Chaque réponse ajoute des points aux traits [feu, eau, terre, air, ombre, lumière].
 */
(function (root) {
  const QUESTIONS = [
    {
      q: "Une lueur t'appelle dans le sous-bois… De quelle couleur est-elle ?",
      a: [
        { t: "Une braise orangée qui palpite", v: [3,0,0,0,0,1] },
        { t: "Un bleu d'eau profonde", v: [0,3,0,0,1,0] },
        { t: "Un vert pâle, presque fantôme", v: [0,0,1,0,1,2] },
        { t: "Il n'y a pas de lueur. Seulement le noir.", v: [0,0,0,0,3,0] },
      ],
    },
    {
      q: "Quelle heure de la nuit est la tienne ?",
      a: [
        { t: "Le crépuscule, quand tout bascule", v: [1,0,0,1,1,1] },
        { t: "Minuit, l'heure des sortilèges", v: [0,0,0,0,3,1] },
        { t: "Trois heures, le silence absolu", v: [0,1,2,0,1,0] },
        { t: "L'aube, et sa première rosée", v: [0,1,0,1,0,3] },
      ],
    },
    {
      q: "Un vieux chêne te propose un pacte. Que lui demandes-tu ?",
      a: [
        { t: "La sagesse de ses mille ans", v: [0,0,3,0,0,1] },
        { t: "Le pouvoir de commander au feu", v: [3,0,0,0,1,0] },
        { t: "Des ailes pour voir le monde d'en haut", v: [0,0,0,3,0,1] },
        { t: "Ses secrets les plus sombres", v: [0,0,1,0,3,0] },
      ],
    },
    {
      q: "Tu trouves un ruisseau qui chante. Que fais-tu ?",
      a: [
        { t: "Je bois son eau, sans hésiter", v: [0,3,0,0,0,1] },
        { t: "Je suis son cours jusqu'à la source", v: [0,2,1,1,0,0] },
        { t: "Je l'écoute : il me raconte l'avenir", v: [0,1,0,1,1,2] },
        { t: "Je le traverse d'un bond", v: [2,0,0,2,0,0] },
      ],
    },
    {
      q: "Quel animal t'accompagnerait dans la forêt ?",
      a: [
        { t: "Un renard roux, malicieux", v: [2,0,1,0,1,0] },
        { t: "Une chouette aux yeux d'or", v: [0,0,0,2,2,0] },
        { t: "Un cerf à la ramure de mousse", v: [0,0,3,0,0,1] },
        { t: "Une nuée de lucioles", v: [0,0,0,1,0,3] },
      ],
    },
    {
      q: "La pluie tombe sur la forêt. Que ressens-tu ?",
      a: [
        { t: "Une joie pure, je danse dessous", v: [0,3,0,1,0,1] },
        { t: "Une douce mélancolie", v: [0,2,0,0,2,0] },
        { t: "L'impatience : vivement le soleil", v: [2,0,0,0,0,2] },
        { t: "Le parfum de la terre qui s'éveille", v: [0,1,3,0,0,0] },
      ],
    },
    {
      q: "Un cercle de fées apparaît devant toi. Tu…",
      a: [
        { t: "Entres sans réfléchir", v: [2,0,0,2,0,1] },
        { t: "Fais le tour, prudemment", v: [0,0,2,0,1,1] },
        { t: "Y déposes une offrande", v: [0,1,1,0,0,2] },
        { t: "Attends que la lune se lève", v: [0,0,0,1,3,0] },
      ],
    },
    {
      q: "Quel trésor aimerais-tu trouver sous la mousse ?",
      a: [
        { t: "Une pierre de lune qui pulse", v: [0,1,0,1,1,3] },
        { t: "Une graine qui deviendra forêt", v: [0,1,3,0,0,1] },
        { t: "Une plume de phénix", v: [3,0,0,2,0,0] },
        { t: "Un grimoire scellé", v: [0,0,1,0,3,1] },
      ],
    },
    {
      q: "Quel élément coule dans tes veines ?",
      a: [
        { t: "Le feu, ardent et vif", v: [4,0,0,0,0,0] },
        { t: "L'eau, calme et profonde", v: [0,4,0,0,0,0] },
        { t: "La terre, solide et patiente", v: [0,0,4,0,0,0] },
        { t: "L'air, libre et changeant", v: [0,0,0,4,0,0] },
      ],
    },
    {
      q: "Dernière épreuve : la forêt te demande ce que tu offres en échange de ton totem…",
      a: [
        { t: "Ma lumière, pour éclairer les égarés", v: [0,0,0,0,0,4] },
        { t: "Mon ombre, pour veiller sur la nuit", v: [0,0,0,0,4,0] },
        { t: "Mon souffle, pour porter les spores", v: [0,0,0,3,0,1] },
        { t: "Mon cœur, pour nourrir les racines", v: [1,1,2,0,0,0] },
      ],
    },
  ];

  if (typeof module !== "undefined" && module.exports) module.exports = { QUESTIONS };
  else root.QUESTIONS = QUESTIONS;
})(this);
