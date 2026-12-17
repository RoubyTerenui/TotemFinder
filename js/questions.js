// 8 questions, 4 réponses chacune. Chaque réponse nourrit une ou deux voies :
// la première reçoit 2 points, la seconde 1 point.
globalThis.TOTEM_PATHS = {
  F: { name: "Flamme",  glyph: "🜂", color: "#ff7a45", trait: "courage et passion" },
  O: { name: "Onde",    glyph: "🜄", color: "#4fc3f7", trait: "intuition et émotion" },
  A: { name: "Souffle", glyph: "🜁", color: "#b2ebf2", trait: "liberté et curiosité" },
  T: { name: "Racine",  glyph: "🜃", color: "#8bc34a", trait: "patience et loyauté" },
  N: { name: "Ombre",   glyph: "☾",  color: "#9575cd", trait: "mystère et stratégie" },
  S: { name: "Lumière", glyph: "☉",  color: "#ffd54f", trait: "rayonnement et partage" },
};

globalThis.TOTEM_QUESTIONS = [
  {
    text: "La lune se lève sur un carrefour. Quel chemin t'appelle ?",
    answers: [
      { text: "Un sentier de braises encore chaudes", paths: ["F"] },
      { text: "Une rivière d'argent qui murmure", paths: ["O"] },
      { text: "Un escalier de vent vers les nuages", paths: ["A"] },
      { text: "Une forêt aux racines millénaires", paths: ["T"] },
    ],
  },
  {
    text: "Un oracle te tend un objet. Lequel saisis-tu ?",
    answers: [
      { text: "Un miroir d'obsidienne", paths: ["N"] },
      { text: "Une plume dorée", paths: ["S", "A"] },
      { text: "Un coquillage qui chuchote", paths: ["O"] },
      { text: "Une graine qui ne meurt jamais", paths: ["T"] },
    ],
  },
  {
    text: "À quelle heure ton âme s'éveille-t-elle vraiment ?",
    answers: [
      { text: "À l'aube, quand tout recommence", paths: ["S"] },
      { text: "À midi, sous le soleil brûlant", paths: ["F"] },
      { text: "Au crépuscule, entre deux mondes", paths: ["O", "N"] },
      { text: "À minuit, quand le monde se tait", paths: ["N"] },
    ],
  },
  {
    text: "Un rêve t'offre un pouvoir. Lequel acceptes-tu ?",
    answers: [
      { text: "Voler au-dessus des nuages", paths: ["A"] },
      { text: "Lire dans les cœurs", paths: ["O"] },
      { text: "Devenir invisible", paths: ["N"] },
      { text: "Guérir d'un simple toucher", paths: ["S", "T"] },
    ],
  },
  {
    text: "Une tempête menace ta tribu. Quel est ton rôle ?",
    answers: [
      { text: "Je guide les autres, en tête", paths: ["F", "S"] },
      { text: "Je garde le feu du camp allumé", paths: ["T"] },
      { text: "Je pars seul·e en éclaireur", paths: ["A", "N"] },
      { text: "Je lis les signes dans le ciel", paths: ["O"] },
    ],
  },
  {
    text: "Quel son fait vibrer ton esprit ?",
    answers: [
      { text: "Le battement d'un tambour", paths: ["F"] },
      { text: "La pluie sur les feuilles", paths: ["O"] },
      { text: "Le vent dans les cimes", paths: ["A"] },
      { text: "Le silence absolu", paths: ["N"] },
    ],
  },
  {
    text: "Une rune s'illumine sur une pierre ancienne. Laquelle ?",
    answers: [
      { text: "La spirale ꩜", paths: ["A", "O"] },
      { text: "Le soleil ☼", paths: ["S"] },
      { text: "L'arbre ᛉ", paths: ["T"] },
      { text: "L'œil ◉", paths: ["N", "F"] },
    ],
  },
  {
    text: "Que laisseras-tu derrière toi ?",
    answers: [
      { text: "Une légende que l'on racontera", paths: ["F"] },
      { text: "Un refuge pour les miens", paths: ["T"] },
      { text: "Une lumière pour les autres", paths: ["S"] },
      { text: "Un mystère jamais résolu", paths: ["N"] },
    ],
  },
];
