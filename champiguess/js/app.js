/* ChampiGuesser — interface, ambiance et séquence de reveal. */
(() => {
  const $ = (s) => document.querySelector(s);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const DATA = { MUSHROOMS, TIERS };

  const state = { name: "", answers: [], qi: 0, busy: false };

  /* ═════════ Décor : réseau de mycélium dans le sol ═════════ */
  (function mycelium(el, seed) {
    let s = seed;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const f = (n) => n.toFixed(1);
    let d = "";
    const grow = (x, y, a, len, depth) => {
      if (!depth) return;
      const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
      const cx = (x + x2) / 2 + (rnd() - 0.5) * len * 0.6, cy = (y + y2) / 2 + (rnd() - 0.5) * len * 0.6;
      d += `M${f(x)},${f(y)}Q${f(cx)},${f(cy)} ${f(x2)},${f(y2)}`;
      grow(x2, y2, a + (rnd() - 0.5) * 0.9, len * 0.82, depth - 1);
      if (rnd() < 0.45) grow(x2, y2, a + (rnd() < 0.5 ? -1 : 1) * (0.5 + rnd() * 0.7), len * 0.7, depth - 1);
    };
    for (let i = 0; i < 16; i++) grow((i / 16) * 1200 + rnd() * 70, 600, -Math.PI / 2 + (rnd() - 0.5) * 1.6, 34 + rnd() * 26, 8);
    el.innerHTML = `<svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice"><path d="${d}" fill="none" stroke="#ece6d8" stroke-width="0.7" stroke-linecap="round" opacity="0.16"/></svg>`;
  })($("#mycelium"), 17);

  // Petits champignons décoratifs au sol
  // Touffes en silhouette sur les bords (le centre reste libre) ; profondeur 0 = près, 2 = loin
  const gs = $("#ground-shrooms");
  [
    ["Coulemelle", 1.5, 92, 0], ["Amanite tue-mouches", 6.5, 56, 0], ["Girolle", 10, 32, 0], ["Mycène lumineuse", 14, 24, 1],
    ["Pied bleu", 24, 28, 2], ["Ombrelle des fées", 71, 22, 2],
    ["Hygrocybe écarlate", 83, 30, 1], ["Coulemelle", 88, 64, 0], ["Amanite tue-mouches", 94, 40, 0],
  ].forEach(([nom, left, size, depth]) => {
    const d = document.createElement("div");
    d.className = `gs d${depth}`;
    d.style.cssText = `left:${left}%;width:${size}px`;
    d.innerHTML = MushroomArt(MUSHROOMS.find((x) => x.nom === nom));
    gs.appendChild(d);
  });

  // Parallaxe à la souris
  const layers = [...document.querySelectorAll(".layer")];
  window.addEventListener("pointermove", (e) => {
    const dx = e.clientX / innerWidth - 0.5, dy = e.clientY / innerHeight - 0.5;
    layers.forEach((l) => { const d = +l.dataset.depth; l.style.transform = `translate(${-dx * d}px, ${-dy * d * 0.4}px)`; });
  });

  /* ═════════ Particules ═════════ */
  class FX {
    constructor(canvas) {
      this.c = canvas; this.ctx = canvas.getContext("2d"); this.p = [];
      this.resize(); addEventListener("resize", () => this.resize());
    }
    resize() { const dpr = devicePixelRatio || 1; this.c.width = innerWidth * dpr; this.c.height = innerHeight * dpr; this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    add(o) { this.p.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, life: 1, decay: 0.01, r: 2, color: "#ece6d8", g: 0, drag: 0.99, tw: 0 }, o)); }
    step() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (let i = this.p.length - 1; i >= 0; i--) {
        const p = this.p[i];
        if (p.update) p.update(p);
        p.vx *= p.drag; p.vy = p.vy * p.drag + p.g;
        p.x += p.vx; p.y += p.vy; p.life -= p.decay;
        if (p.life <= 0) { this.p.splice(i, 1); continue; }
        let a = Math.min(1, p.life * 1.5);
        if (p.tw) a *= 0.55 + 0.45 * Math.sin(performance.now() * p.tw + p.phase);
        const r = p.r * (p.shrink ? p.life : 1);
        ctx.globalCompositeOperation = p.glow ? "lighter" : "source-over";
        const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 4);
        grd.addColorStop(0, p.color); grd.addColorStop(0.25, p.color + "aa"); grd.addColorStop(1, p.color + "00");
        ctx.globalAlpha = a; ctx.fillStyle = grd;
        ctx.beginPath(); ctx.arc(p.x, p.y, r * 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }
  }
  const ambient = new FX($("#ambient"));
  const fx = new FX($("#fx"));

  // Spores en suspension : montée lente, léger balancement, renouvellement infini
  function spore(initial) {
    ambient.add({
      x: Math.random() * innerWidth, y: initial ? Math.random() * innerHeight : innerHeight + 10,
      r: 0.5 + Math.random() * 0.9, color: Math.random() < 0.8 ? "#ece6d8" : "#c9b48f",
      life: initial ? Math.random() * 3 : 3, decay: 0.0012 + Math.random() * 0.0015, drag: 0.98,
      tw: 0.001 + Math.random() * 0.002, phase: Math.random() * 10, ff: true,
      update: (p) => { p.vx += (Math.random() - 0.5) * 0.04; p.vy += (Math.random() - 0.6) * 0.02; },
    });
  }
  for (let i = 0; i < 60; i++) spore(true);

  // Spores qui suivent le curseur
  let lastSpore = 0;
  addEventListener("pointermove", (e) => {
    const now = performance.now();
    if (now - lastSpore < 30) return;
    lastSpore = now;
    ambient.add({ x: e.clientX, y: e.clientY, vx: (Math.random() - 0.5) * 0.8, vy: -0.3 - Math.random() * 0.6, r: 0.6 + Math.random() * 0.6, color: "#ece6d8", decay: 0.02, shrink: true });
  });

  (function loop() {
    if (ambient.p.filter((p) => p.ff).length < 60) spore(false);
    ambient.step(); fx.step();
    requestAnimationFrame(loop);
  })();

  function burst(x, y, color, n, power = 8, opts = {}) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = Math.random() * power;
      fx.add(Object.assign({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1.5 + Math.random() * 2.5, color, decay: 0.008 + Math.random() * 0.012, drag: 0.96, g: 0.04, shrink: true }, opts));
    }
  }
  function goldRain(n) {
    for (let i = 0; i < n; i++) setTimeout(() => fx.add({ x: Math.random() * innerWidth, y: -10, vx: (Math.random() - 0.5) * 1, vy: 1 + Math.random() * 1.5, r: 0.8 + Math.random() * 1.2, color: Math.random() < 0.5 ? "#d9b45a" : "#efe0b0", decay: 0.004, drag: 0.995, g: 0.02, tw: 0.01, phase: Math.random() * 6 }), Math.random() * 2500);
  }
  function converge(cx, cy, color, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, d = 250 + Math.random() * 250;
      const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
      fx.add({ x, y, r: 1.2 + Math.random() * 1.8, color, life: 1, decay: 0.012, drag: 1,
        update: (p) => { p.vx = (cx - p.x) * 0.035; p.vy = (cy - p.y) * 0.035; if (Math.hypot(cx - p.x, cy - p.y) < 20) p.life = 0; } });
    }
  }

  /* ═════════ Écrans ═════════ */
  function show(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.id === id));
  }

  $("#name-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#name-input").value.trim();
    if (!name) return;
    state.name = name;
    const r = e.submitter?.getBoundingClientRect();
    if (r) burst(r.left + r.width / 2, r.top + r.height / 2, "#ece6d8", 30, 3, { g: -0.01, r: 1 });
    startQuiz();
  });

  /* ═════════ Quiz ═════════ */
  function startQuiz() {
    state.answers = []; state.qi = 0;
    $("#path").innerHTML = QUESTIONS.map(() => `<div class="step"></div>`).join("");
    renderQuestion(true);
    show("screen-quiz");
  }

  function renderQuestion(first) {
    const q = QUESTIONS[state.qi];
    [...$("#path").children].forEach((el, i) => { el.classList.toggle("done", i < state.qi); el.classList.toggle("current", i === state.qi); });
    $("#q-count").textContent = `Question ${state.qi + 1} / ${QUESTIONS.length}`;
    $("#question").textContent = q.q;
    const box = $("#answers");
    box.innerHTML = "";
    q.a.forEach((ans, i) => {
      const b = document.createElement("button");
      b.className = "answer"; b.textContent = ans.t;
      b.style.animationDelay = `${(first ? 0.5 : 0.1) + i * 0.08}s`;
      b.addEventListener("click", (e) => choose(i, b, e));
      box.appendChild(b);
    });
  }

  async function choose(i, btn, e) {
    if (state.busy) return;
    state.busy = true;
    btn.classList.add("chosen");
    burst(e.clientX, e.clientY, "#ece6d8", 14, 2, { g: -0.01, r: 1 });
    state.answers[state.qi] = i;
    await sleep(380);
    const wrap = $("#q-wrap");
    wrap.classList.add("out");
    await sleep(450);
    state.qi++;
    if (state.qi >= QUESTIONS.length) { state.busy = false; wrap.classList.remove("out"); return reveal(); }
    renderQuestion(false);
    wrap.classList.remove("out"); wrap.classList.add("in");
    void wrap.offsetWidth;
    wrap.classList.remove("in");
    state.busy = false;
  }

  /* ═════════ Reveal ═════════ */
  // Sporée : lamelles complètes (du pied au bord) alternées avec des lamellules plus courtes
  const GILLS = 160;
  document.querySelector(".gills").innerHTML = Array.from({ length: GILLS }, (_, i) => {
    const a = (i / GILLS) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    const inner = i % 4 === 0 ? 22 : i % 2 === 0 ? 80 : 128;
    const outer = 174 + ((i * 37) % 11);
    return `<line pathLength="1" x1="${(200 + c * inner).toFixed(1)}" y1="${(200 + s * inner).toFixed(1)}" x2="${(200 + c * outer).toFixed(1)}" y2="${(200 + s * outer).toFixed(1)}" style="animation-delay:${(i * 0.009).toFixed(3)}s"/>`;
  }).join("");

  function buildCard(res) {
    const { mushroom: m, tier, golden } = res;
    const T = TIERS[tier];
    const top2 = m.traits.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 2).map(([, i]) => TRAIT_NAMES[i]);
    const front = $("#card-front");
    front.className = "card-face card-front" + (golden ? " golden" : "") + (tier >= 3 ? " glow" : "");
    front.innerHTML = `
      <div class="card-top">
        <span class="rarity-badge">${Engine.rarityLabel(tier, golden, TIERS)}</span>
        <span class="gems">${'<i class="gem"></i>'.repeat(T.gems)}</span>
      </div>
      <div class="art"><span class="serial">N° ${String(m.id + 1).padStart(3, "0")}/${MUSHROOMS.length}</span>${MushroomArt(m)}</div>
      <div class="card-body">
        <div class="card-name">${m.nom}</div>
        <div class="card-latin">${m.latin}</div>
        <p class="card-desc">${m.description}</p>
        <div class="card-power"><b>Pouvoir :</b> ${m.pouvoir}</div>
        <div class="card-foot"><span>Totem de ${escapeHtml(state.name)}</span><span>${top2.join(" et ")}</span></div>
      </div>`;
  }

  function escapeHtml(s) { return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]); }

  async function reveal() {
    const profile = Engine.profileFrom(state.answers, QUESTIONS);
    const res = Engine.draw(profile, DATA);
    const T = TIERS[res.tier];
    const color = res.golden ? "#d9b45a" : T.color;
    const scr = $("#screen-reveal"), card = $("#card"), inc = $("#incantation"), stage = $("#card-stage");

    // Reset
    scr.className = "screen";
    scr.style.setProperty("--rc", T.color);
    card.style.transition = "none";
    card.className = "card"; card.style.removeProperty("--rx"); card.style.removeProperty("--ry");
    void card.offsetWidth; card.style.transition = "";
    stage.style.setProperty("--charge", 0);
    inc.classList.remove("show");
    $("#result-title").innerHTML = "";
    buildCard(res);
    // La sporée doit rejouer son dépôt
    scr.querySelectorAll(".spore-print line").forEach((el) => { el.style.animation = "none"; void el.getBoundingClientRect(); el.style.animation = ""; });

    show("screen-reveal");
    await sleep(500);

    // 1. Invocation
    scr.classList.add("summon");
    inc.textContent = `Les spores se déposent pour toi, ${state.name}…`;
    inc.classList.add("show");
    await sleep(1900);

    // 2. La carte descend
    inc.classList.remove("show");
    await sleep(500);
    inc.textContent = res.tier >= 4 ? "Sous l'humus, un très vieux mycélium s'éveille." : res.tier >= 3 ? "Le sol s'éclaire d'une lueur verte." : "La forêt a choisi.";
    inc.classList.add("show");
    card.classList.add("dropped");
    await sleep(1200);

    // 3. Charge : tremblement + aura + étincelles qui convergent (plus long et plus fort selon la rareté)
    const rect = stage.getBoundingClientRect();
    const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
    scr.classList.add("charging");
    card.classList.add("trembling");
    const steps = 6 + res.tier * 3 + (res.golden ? 3 : 0);
    for (let i = 1; i <= steps; i++) {
      const k = i / steps;
      stage.style.setProperty("--charge", k * (0.4 + res.tier * 0.15));
      card.style.setProperty("--amp", `${0.5 + k * (0.8 + res.tier * 0.5)}px`);
      card.style.setProperty("--tremble-speed", `${0.14 - k * 0.07}s`);
      converge(cx, cy, color, 4 + res.tier * 2);
      await sleep(260);
    }

    // 4. Nuage de spores + retournement ; la bioluminescence est réservée à Épique et Légendaire
    card.classList.remove("trembling");
    burst(cx, cy, "#ece6d8", 60 + res.tier * 20, 3 + res.tier * 0.6, { g: -0.006, drag: 0.97 });
    burst(cx, cy, T.color, 30 + res.tier * 15, 3, { g: -0.006, drag: 0.97 });
    if (res.tier >= 3) { burst(cx, cy, "#b5f27a", 40 + res.tier * 20, 4, { g: -0.01, glow: true }); scr.classList.add("glow"); }
    if (res.golden) goldRain(90);
    scr.classList.remove("charging");
    inc.classList.remove("show");
    card.classList.add("flipped");
    scr.classList.add("revealed");

    const tt = $("#result-title");
    tt.className = "result-title" + (res.golden ? " golden-title" : "");
    tt.innerHTML = `<div class="who">${escapeHtml(state.name)}, ton totem est…</div><div class="rarity-big">${Engine.rarityLabel(res.tier, res.golden, TIERS)}</div>`;

  }

  // La carte s'incline et capte la lumière en suivant la souris
  const card = $("#card");
  card.addEventListener("pointermove", (e) => {
    if (!card.classList.contains("flipped")) return;
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    card.classList.add("tilting");
    card.style.setProperty("--ry", `${(px - 0.5) * 22}deg`);
    card.style.setProperty("--rx", `${(py - 0.5) * 18}deg`);
    const front = $("#card-front");
    front.style.setProperty("--mx", `${px * 100}%`);
    front.style.setProperty("--my", `${py * 100}%`);
    front.style.setProperty("--hue", `${px * 360}deg`);
  });
  card.addEventListener("pointerleave", () => {
    card.classList.remove("tilting");
    card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg");
  });

  $("#btn-reroll").addEventListener("click", () => reveal());
  $("#btn-restart").addEventListener("click", () => { $("#name-input").value = state.name; show("screen-home"); });
})();
