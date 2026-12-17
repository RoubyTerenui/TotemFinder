// Vérifie le bestiaire et simule les 4^8 combinaisons de réponses.
// Usage : node scripts/simulate.js
require("../js/animals.js");
require("../js/questions.js");
require("../js/engine.js");
const { TOTEM_ANIMALS: animals, TOTEM_QUESTIONS: questions, TOTEM_ENGINE: E } = globalThis;

let ok = true;
const fail = (m) => { ok = false; console.error("✗ " + m); };

const perTier = {};
animals.forEach((a) => (perTier[a[2]] = (perTier[a[2]] || 0) + 1));
if (animals.length !== 200) fail(`${animals.length} animaux au lieu de 200`);
const names = new Set(animals.map((a) => a[0]));
if (names.size !== animals.length) fail("noms en double");
animals.forEach((a) => {
  if (!E.PATH_KEYS.includes(a[3]) || !E.PATH_KEYS.includes(a[4]) || a[3] === a[4]) fail("voies invalides : " + a[0]);
});
console.log("Animaux par rareté :", perTier);

const hits = new Array(animals.length).fill(0);
const tiers = {};
const n = questions.length, combos = 4 ** n;
for (let c = 0; c < combos; c++) {
  const ans = [];
  for (let q = 0, x = c; q < n; q++, x = Math.floor(x / 4)) ans.push(x % 4);
  const r = E.findTotem(questions, animals, ans);
  hits[r.index]++;
  tiers[r.tier] = (tiers[r.tier] || 0) + 1;
}
console.log("Répartition des raretés obtenues :");
for (const t of [1, 2, 3, 4, 5]) console.log(`  ${E.RARITIES[t].name.padEnd(11)} ${(100 * tiers[t] / combos).toFixed(1)} %`);
const never = animals.filter((_, i) => hits[i] === 0).map((a) => a[0]);
console.log(`Animaux atteignables : ${200 - never.length}/200`);
if (never.length) console.log("  Jamais obtenus :", never.join(", "));
process.exit(ok ? 0 : 1);
