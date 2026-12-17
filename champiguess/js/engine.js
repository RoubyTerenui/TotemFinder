/* ChampiGuesser — moteur de tirage (sans DOM, testable sous node). */
(function (root) {
  function weightedPick(items, weights, rand) {
    const total = weights.reduce((a, b) => a + b, 0);
    let r = rand() * total;
    for (let i = 0; i < items.length; i++) {
      r -= weights[i];
      if (r <= 0) return items[i];
    }
    return items[items.length - 1];
  }

  function cosine(a, b) {
    let dot = 0, na = 0, nb = 0;
    for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
    return na && nb ? dot / Math.sqrt(na * nb) : 0;
  }

  function profileFrom(answers, questions) {
    const p = [0, 0, 0, 0, 0, 0];
    answers.forEach((ai, qi) => questions[qi].a[ai].v.forEach((x, k) => (p[k] += x)));
    return p;
  }

  /* Intensité du profil : 0 (équilibré) → 1 (un seul trait dominant). */
  function intensity(p) {
    const sum = p.reduce((a, b) => a + b, 0) || 1;
    const max = Math.max(...p);
    return Math.max(0, Math.min(1, (max / sum - 1 / 6) / (1 / 2 - 1 / 6)));
  }

  /* Tire le champignon totem.
   * 1. tier pondéré (un profil marqué favorise légèrement les hautes raretés)
   * 2. espèce par similarité, tirage parmi les 3 plus proches
   * 3. version dorée (Rare et au-dessus)
   */
  function draw(profile, data, rand = Math.random) {
    const { MUSHROOMS, TIERS } = data;
    const boost = 1 + intensity(profile) * 0.8;
    const tierWeights = TIERS.map((t, i) => t.weight * (i >= 2 ? boost : 1));
    const tier = weightedPick(TIERS.map((_, i) => i), tierWeights, rand);

    const pool = MUSHROOMS.filter((m) => m.tier === tier)
      .map((m) => ({ m, s: cosine(profile, m.traits) }))
      .sort((a, b) => b.s - a.s)
      .slice(0, 3);
    const mushroom = weightedPick(pool.map((x) => x.m), [5, 3, 2].slice(0, pool.length), rand);

    const golden = tier >= 2 && rand() < 0.15;
    return { mushroom, tier, golden };
  }

  function rarityLabel(tier, golden, TIERS) {
    return TIERS[tier].label + (golden ? " dorée" : "");
  }

  const api = { draw, profileFrom, cosine, intensity, rarityLabel };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Engine = api;
})(this);
