// Moteur de calcul du totem — pur, sans DOM, utilisable dans le navigateur et sous Node.
//
// 1. Les réponses produisent un profil sur les 6 voies.
// 2. Un tirage déterministe (hash des réponses) fixe la rareté : les mêmes réponses
//    donnent toujours le même totem. Un profil très marqué (une voie dominante)
//    augmente légèrement les chances d'une rareté élevée.
// 3. Dans cette rareté, on retient l'animal dont le profil est le plus proche
//    (similarité cosinus). Les ex aequo sont départagés par le hash.
(function () {
  const PATH_KEYS = ["F", "O", "A", "T", "N", "S"];

  const RARITIES = {
    1: { name: "Commun",     color: "#b0bec5", chance: 0.45 },
    2: { name: "Peu commun", color: "#66bb6a", chance: 0.28 },
    3: { name: "Rare",       color: "#42a5f5", chance: 0.16 },
    4: { name: "Épique",     color: "#ab47bc", chance: 0.08 },
    5: { name: "Légendaire", color: "#ffca28", chance: 0.03 },
  };

  function vector(weights) {
    return PATH_KEYS.map((k) => weights[k] || 0);
  }

  function animalVector([, , , primary, secondary]) {
    return vector({ [primary]: 3, [secondary]: 1.5 });
  }

  function profile(questions, answerIdx) {
    const w = {};
    answerIdx.forEach((a, q) => {
      const [p1, p2] = questions[q].answers[a].paths;
      w[p1] = (w[p1] || 0) + 2;
      if (p2) w[p2] = (w[p2] || 0) + 1;
    });
    return vector(w);
  }

  function cosine(a, b) {
    let dot = 0, na = 0, nb = 0;
    for (let i = 0; i < a.length; i++) {
      dot += a[i] * b[i];
      na += a[i] * a[i];
      nb += b[i] * b[i];
    }
    return na && nb ? dot / Math.sqrt(na * nb) : 0;
  }

  // FNV-1a 32 bits, puis un mélange façon mulberry32 pour répartir les valeurs.
  function hash(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    h = Math.imul(h ^ (h >>> 15), h | 1);
    h ^= h + Math.imul(h ^ (h >>> 7), h | 61);
    return ((h ^ (h >>> 14)) >>> 0) / 4294967296;
  }

  function rollRarity(seed, vec) {
    const total = vec.reduce((s, v) => s + v, 0);
    const purity = Math.max(...vec) / total; // ~0.2 (équilibré) à ~0.6 (très marqué)
    const bonus = Math.min(0.06, Math.max(0, (purity - 0.3) * 0.2));
    const r = Math.min(0.99999, seed + bonus);
    let acc = 0;
    for (let tier = 1; tier <= 5; tier++) {
      acc += RARITIES[tier].chance;
      if (r < acc) return tier;
    }
    return 5;
  }

  function findTotem(questions, animals, answerIdx) {
    const vec = profile(questions, answerIdx);
    const key = answerIdx.join("");
    const tier = rollRarity(hash("rarete:" + key), vec);

    const scored = animals
      .map((animal, index) => ({ animal, index, score: cosine(vec, animalVector(animal)) }))
      .filter((c) => c.animal[2] === tier);
    const best = Math.max(...scored.map((c) => c.score));
    const finalists = scored.filter((c) => c.score >= best - 0.02);
    const pick = finalists[Math.floor(hash("animal:" + key) * finalists.length)];

    const total = vec.reduce((s, v) => s + v, 0);
    const affinities = PATH_KEYS
      .map((k, i) => ({ key: k, share: vec[i] / total }))
      .sort((a, b) => b.share - a.share);

    return { animal: pick.animal, index: pick.index, tier, match: pick.score, affinities };
  }

  globalThis.TOTEM_ENGINE = { PATH_KEYS, RARITIES, findTotem, hash };
})();
