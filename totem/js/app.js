(function () {
  const { TOTEM_ANIMALS: animals, TOTEM_QUESTIONS: questions, TOTEM_PATHS: paths, TOTEM_ENGINE: engine } = globalThis;
  const $ = (id) => document.getElementById(id);

  const RITUAL_LINES = [
    "Les esprits délibèrent…",
    "Les étoiles s'alignent…",
    "Une silhouette émerge de la brume…",
  ];

  let answers = [];
  // Ordre d'affichage des réponses mélangé une fois par rituel ; il n'influence pas le résultat.
  let order = [];

  function show(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.id === id));
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function start() {
    answers = [];
    order = questions.map((q) => shuffle(q.answers.map((_, i) => i)));
    renderQuestion();
    show("quiz");
  }

  function renderQuestion() {
    const q = answers.length;
    const question = questions[q];

    $("progress").innerHTML = questions
      .map((_, i) => `<span class="${i < q ? "done" : i === q ? "current" : ""}"></span>`)
      .join("");
    $("step").textContent = `Question ${q + 1} sur ${questions.length}`;
    $("question").textContent = question.text;
    $("back").style.visibility = q > 0 ? "visible" : "hidden";

    const box = $("answers");
    box.innerHTML = "";
    order[q].forEach((a) => {
      const answer = question.answers[a];
      const btn = document.createElement("button");
      btn.className = "answer";
      btn.innerHTML = `<span class="glyph">${paths[answer.paths[0]].glyph}</span><span></span>`;
      btn.lastChild.textContent = answer.text;
      btn.addEventListener("click", () => choose(a, btn));
      box.appendChild(btn);
    });

    // Relance l'animation d'apparition à chaque question.
    const screen = $("quiz");
    screen.classList.remove("active");
    void screen.offsetWidth;
    screen.classList.add("active");
  }

  let locked = false;
  function choose(a, btn) {
    if (locked) return;
    locked = true;
    btn.classList.add("chosen");
    answers.push(a);
    setTimeout(() => {
      locked = false;
      if (answers.length < questions.length) renderQuestion();
      else ritual();
    }, 280);
  }

  function back() {
    if (!answers.length) return;
    answers.pop();
    renderQuestion();
  }

  function ritual() {
    show("ritual");
    let i = 0;
    $("ritual-text").textContent = RITUAL_LINES[0];
    const timer = setInterval(() => {
      i++;
      if (i < RITUAL_LINES.length) $("ritual-text").textContent = RITUAL_LINES[i];
    }, 800);
    setTimeout(() => {
      clearInterval(timer);
      reveal(engine.findTotem(questions, animals, answers));
    }, 2400);
  }

  // Sceau unique dérivé de l'animal : polygones et runes déterminés par son index et ses voies.
  function sigil(result) {
    const [, , tier, p1, p2] = result.animal;
    const c1 = paths[p1].color, c2 = paths[p2].color;
    const rnd = (salt) => engine.hash(result.animal[0] + salt);
    const sides = 3 + Math.floor(rnd("s") * 5);
    const turn = rnd("r") * 360;
    const poly = (n, r, rot) =>
      Array.from({ length: n }, (_, i) => {
        const t = ((i / n) * 360 + rot) * (Math.PI / 180);
        return `${(50 + r * Math.cos(t)).toFixed(2)},${(50 + r * Math.sin(t)).toFixed(2)}`;
      }).join(" ");
    const star = Array.from({ length: sides }, (_, i) => {
      const k = Math.floor(sides / 2);
      const t = ((i * k / sides) * 360 + turn) * (Math.PI / 180);
      return `${(50 + 30 * Math.cos(t)).toFixed(2)},${(50 + 30 * Math.sin(t)).toFixed(2)}`;
    }).join(" ");
    const dots = Array.from({ length: tier + 2 }, (_, i) => {
      const t = ((i / (tier + 2)) * 360 + turn) * (Math.PI / 180);
      return `<circle cx="${(50 + 44 * Math.cos(t)).toFixed(2)}" cy="${(50 + 44 * Math.sin(t)).toFixed(2)}" r="2.2" fill="${c2}"/>`;
    }).join("");
    return `<svg viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="44" fill="none" stroke="${c1}" stroke-opacity=".5" stroke-width=".8"/>
      <circle cx="50" cy="50" r="38" fill="none" stroke="${c2}" stroke-opacity=".35" stroke-width=".5" stroke-dasharray="2 3"/>
      <polygon points="${poly(sides, 34, turn)}" fill="none" stroke="${c1}" stroke-width="1.2"/>
      <polygon points="${star}" fill="none" stroke="${c2}" stroke-width=".8"/>
      ${dots}
      <text x="50" y="50" text-anchor="middle" dominant-baseline="central" font-size="18" fill="${c1}">${paths[p1].glyph}</text>
    </svg>`;
  }

  function reveal(result) {
    const [name, region, tier] = result.animal;
    const rarity = engine.RARITIES[tier];
    const card = $("card");
    card.className = "card tier-" + tier;
    card.style.setProperty("--tier", rarity.color);

    $("sigil").innerHTML = sigil(result);
    $("rarity").textContent = rarity.name;
    $("animal").textContent = name;
    $("region").textContent = region;
    $("gift").textContent = "« " + result.animal[5] + " »";
    $("odds").textContent = `Totem ${rarity.name.toLowerCase()} · environ ${Math.round(rarity.chance * 100)} % des âmes reçoivent cette rareté`;

    $("paths").innerHTML = result.affinities.slice(0, 3).map((a) => {
      const p = paths[a.key];
      const pct = Math.round(a.share * 100);
      return `<div class="path-row" title="${p.trait}">
        <span style="color:${p.color}">${p.glyph}</span><span>${p.name}</span>
        <span class="bar"><i style="background:${p.color}" data-w="${pct}"></i></span>
        <span class="pct">${pct} %</span></div>`;
    }).join("");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      $("paths").querySelectorAll("i").forEach((i) => (i.style.width = i.dataset.w + "%"));
    }));

    $("toast").textContent = "";
    show("result");
    window.__lastTotem = result;
  }

  async function share() {
    const r = window.__lastTotem;
    const [name, region, tier, , , gift] = r.animal;
    const top = r.affinities.slice(0, 2).map((a) => paths[a.key].name).join(" et ");
    const text = `🔮 Mon animal totem : ${name} (${engine.RARITIES[tier].name}) — ${region}.\n« ${gift} »\nMes voies : ${top}.`;
    try {
      await navigator.clipboard.writeText(text);
      $("toast").textContent = "Ton totem a été copié ✦";
    } catch {
      $("toast").textContent = "Copie impossible dans ce navigateur.";
    }
  }

  $("start").addEventListener("click", start);
  $("back").addEventListener("click", back);
  $("restart").addEventListener("click", start);
  $("share").addEventListener("click", share);
})();
