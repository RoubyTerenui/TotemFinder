/* ChampiGuesser — dessin procédural des champignons en SVG (viewBox 0 0 200 200, sol à y=182). */
(function (root) {
  let uid = 0;

  function hexToRgb(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mix(h, target, amt) {
    const a = hexToRgb(h), b = hexToRgb(target);
    return "#" + a.map((c, i) => Math.round(c + (b[i] - c) * amt).toString(16).padStart(2, "0")).join("");
  }
  const light = (h, a) => mix(h, "#ffffff", a);
  const dark = (h, a) => mix(h, "#000000", a);

  function rng(seed) {
    let s = seed * 9301 + 49297;
    return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  }

  function MushroomArt(m) {
    const id = "m" + uid++;
    const o = m.opts || {};
    const R = rng(m.id + 7);
    const capG = `url(#${id}cap)`, stemG = `url(#${id}stem)`;
    const capEdge = o.bicolor || dark(m.cap, 0.35);

    const defs = `
      <defs>
        <radialGradient id="${id}cap" cx="38%" cy="28%" r="80%">
          <stop offset="0" stop-color="${light(m.cap, 0.35)}"/>
          <stop offset="0.45" stop-color="${m.cap}"/>
          <stop offset="1" stop-color="${capEdge}"/>
        </radialGradient>
        <linearGradient id="${id}stem" x1="0" x2="1">
          <stop offset="0" stop-color="${dark(m.stem, 0.25)}"/>
          <stop offset="0.4" stop-color="${light(m.stem, 0.15)}"/>
          <stop offset="1" stop-color="${dark(m.stem, 0.3)}"/>
        </linearGradient>
        <clipPath id="${id}clip"><path d="M60,125 C55,70 80,30 100,28 C120,30 145,70 140,125 Z"/></clipPath>
      </defs>`;

    function stem(top, bottom, wTop, wBot, x = 100, fill = stemG) {
      const mid = (top + bottom) / 2;
      let s = `<path d="M${x - wBot},${bottom} Q${x - wTop - 3},${mid} ${x - wTop},${top} L${x + wTop},${top} Q${x + wTop + 3},${mid} ${x + wBot},${bottom} Z" fill="${fill}"/>`;
      if (o.ring) s += `<path d="M${x - wTop - 6},${top + 14} Q${x},${top + 26} ${x + wTop + 6},${top + 14} L${x + wTop + 2},${top + 8} L${x - wTop - 2},${top + 8} Z" fill="${light(m.stem, 0.2)}" opacity="0.9"/>`;
      if (o.volva) s += `<path d="M${x - wBot - 8},${bottom} Q${x - wBot - 6},${bottom - 18} ${x - wBot + 2},${bottom - 16} L${x + wBot - 2},${bottom - 16} Q${x + wBot + 6},${bottom - 18} ${x + wBot + 8},${bottom} Z" fill="#f2efe6" opacity="0.95"/>`;
      if (o.blue) s += `<path d="M${x - wTop},${top + 20} L${x + wTop},${top + 20} L${x + wBot},${bottom} L${x - wBot},${bottom} Z" fill="#3a6ad8" opacity="0.35"/>`;
      return s;
    }

    function spots(cx, cy, rx, ry, n, color) {
      let s = "";
      for (let i = 0; i < n; i++) {
        const a = R() * Math.PI - Math.PI, d = Math.sqrt(R());
        const x = cx + Math.cos(a) * rx * d * 0.85, y = cy + Math.sin(a) * ry * d * 0.8;
        s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(3 + R() * 5).toFixed(1)}" ry="${(2.5 + R() * 3.5).toFixed(1)}" fill="${color}" opacity="0.92"/>`;
      }
      return s;
    }

    function capDecor(cx, cy, rx, ry) {
      let s = "";
      if (o.spots) s += spots(cx, cy, rx, ry, 11, o.spots);
      if (o.scales) s += spots(cx, cy, rx, ry, 16, dark(m.cap, 0.3)).replace(/opacity="0.92"/g, 'opacity="0.55"');
      if (o.bleeding) for (let i = 0; i < 7; i++) {
        const x = cx - rx * 0.7 + R() * rx * 1.4, y = cy - ry * 0.6 + R() * ry * 0.7;
        s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(3 + R() * 3).toFixed(1)}" fill="#c4101a"/><circle cx="${(x - 1).toFixed(1)}" cy="${(y - 1).toFixed(1)}" r="1.2" fill="#ff8a90"/>`;
      }
      if (o.slimy || o.lacquer) s += `<ellipse cx="${cx - rx * 0.35}" cy="${cy - ry * 0.45}" rx="${rx * 0.28}" ry="${ry * 0.12}" fill="#fff" opacity="0.45" transform="rotate(-18 ${cx - rx * 0.35} ${cy - ry * 0.45})"/>`;
      return s;
    }

    const under = (cx, cy, rx, ry) => {
      const c = o.pores || o.gills || dark(m.stem, 0.15);
      let s = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
      if (!o.pores) for (let i = -5; i <= 5; i++) s += `<line x1="${cx}" y1="${cy - ry * 0.2}" x2="${cx + i * rx / 5.5}" y2="${cy + ry * 0.7}" stroke="${dark(c, 0.25)}" stroke-width="0.8" opacity="0.6"/>`;
      if (o.teeth) for (let i = -6; i <= 6; i++) s += `<line x1="${cx + i * rx / 7}" y1="${cy}" x2="${cx + i * rx / 7}" y2="${cy + 6 + R() * 4}" stroke="${light(m.cap, 0.3)}" stroke-width="2.4" stroke-linecap="round"/>`;
      return s;
    };

    // ─── formes ───
    const shapes = {
      dome() {
        const fat = o.fat ? 8 : 0;
        if (o.flatTop) return stem(110, 182, 12, 15) + under(100, 112, 62, 8) +
          `<path d="M36,112 C40,78 160,78 164,112 C140,124 60,124 36,112 Z" fill="${capG}"/>` + capDecor(100, 102, 60, 20);
        return stem(116, 182, 13 + fat, 17 + fat * 1.4) + under(100, 118, 60, 8) +
          `<path d="M38,118 C38,${50 - fat} 162,${50 - fat} 162,118 C140,127 60,127 38,118 Z" fill="${capG}"/>` + capDecor(100, 92, 58, 36);
      },
      flat() {
        const top = o.tall ? 72 : o.small ? 122 : 108;
        const k = o.small ? 0.7 : 1;
        const cy = top + 4, rx = 75 * k;
        return stem(cy, 182, o.tall ? 6 : 8, o.tall ? 10 : 11) + under(100, cy, rx - 3, 6 * k) +
          `<path d="M${100 - rx},${cy} C${100 - rx * 0.7},${cy - 34 * k} ${100 - rx * 0.25},${cy - 42 * k} 100,${cy - 42 * k} C${100 + rx * 0.25},${cy - 42 * k} ${100 + rx * 0.7},${cy - 34 * k} ${100 + rx},${cy} C${100 + rx * 0.5},${cy + 7} ${100 - rx * 0.5},${cy + 7} ${100 - rx},${cy} Z" fill="${capG}"/>` +
          `<ellipse cx="100" cy="${cy - 38 * k}" rx="${10 * k}" ry="${5 * k}" fill="${dark(m.cap, 0.15)}" opacity="0.5"/>` + capDecor(100, cy - 18 * k, rx * 0.9, 24 * k);
      },
      cone() {
        const k = o.small ? 0.75 : 1, apex = o.pointy ? 18 : 34;
        const base = 104, w = 36 * k;
        return stem(base, 182, o.thin ? 3 : 5, o.thin ? 4 : 6) +
          `<path d="M${100 - w},${base} C${100 - w * 0.85},${base - 40 * k} ${100 - 12},${apex + 6} 100,${apex} C${100 + 12},${apex + 6} ${100 + w * 0.85},${base - 40 * k} ${100 + w},${base} C${100 + w * 0.5},${base + 6} ${100 - w * 0.5},${base + 6} ${100 - w},${base} Z" fill="${capG}"/>` +
          Array.from({ length: 7 }, (_, i) => `<line x1="100" y1="${apex + 10}" x2="${100 - w + i * w / 3}" y2="${base}" stroke="${dark(m.cap, 0.2)}" stroke-width="0.8" opacity="0.45"/>`).join("") + capDecor(100, base - 30, w, 30);
      },
      bell() {
        let s = stem(128, 182, 9, 11) + `<path d="M66,132 C60,60 74,28 100,28 C126,28 140,60 134,132 C120,138 80,138 66,132 Z" fill="${capG}"/>` +
          `<path d="M66,132 C80,138 120,138 134,132" stroke="#1a1418" stroke-width="5" fill="none" opacity="0.75"/>`;
        if (o.shaggy) for (let i = 0; i < 26; i++) {
          const x = 72 + R() * 56, y = 42 + R() * 84;
          s += `<path d="M${x},${y} q3,4 1,9" stroke="${dark(m.cap, 0.35)}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
        }
        return s;
      },
      funnel() {
        const deep = o.deep ? 18 : 0;
        let s = `<path d="M93,138 L91,182 L109,182 L107,138 Z" fill="${stemG}"/>` +
          `<path d="M48,${70 - deep} C70,${82 - deep} 130,${82 - deep} 152,${70 - deep} C140,100 116,120 108,142 L92,142 C84,120 60,100 48,${70 - deep} Z" fill="${capG}"/>` +
          `<ellipse cx="100" cy="${72 - deep}" rx="52" ry="11" fill="${dark(m.cap, 0.3)}"/>` +
          `<ellipse cx="100" cy="${73 - deep}" rx="44" ry="8" fill="${dark(m.cap, 0.45)}"/>`;
        if (o.wavy || !o.deep) for (let i = 0; i < 7; i++) s += `<path d="M${60 + i * 13},${88 - deep * 0.5} Q${66 + i * 12},${112} 98,140" stroke="${dark(m.cap, 0.2)}" stroke-width="1" fill="none" opacity="0.5"/>`;
        if (o.rings) for (let i = 1; i <= 3; i++) s += `<ellipse cx="100" cy="${73 - deep}" rx="${12 * i}" ry="${2.2 * i}" stroke="${light(m.cap, 0.2)}" stroke-width="1.5" fill="none" opacity="0.6"/>`;
        return s;
      },
      morel() {
        let s = stem(118, 182, 16, 20) + `<path d="M60,125 C55,70 80,30 100,28 C120,30 145,70 140,125 Z" fill="${capG}"/><g clip-path="url(#${id}clip)">`;
        for (let y = 36; y < 128; y += 14) for (let x = 56 + ((y / 14) % 2) * 8; x < 146; x += 16)
          s += `<ellipse cx="${x}" cy="${y}" rx="6" ry="5.5" fill="${dark(m.cap, 0.55)}"/>`;
        return s + `</g>`;
      },
      coral() {
        let s = "";
        if (o.curly || o.fronds) {
          for (let i = 0; i < 26; i++) {
            const x = 52 + R() * 96, y = 90 + R() * 78, rot = R() * 180;
            const c = i % 2 ? m.cap : light(m.cap, 0.15);
            s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${o.fronds ? 20 : 14}" ry="${o.fronds ? 8 : 10}" fill="${c}" stroke="${dark(m.cap, 0.25)}" stroke-width="1.2" transform="rotate(${rot.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
          }
          return `<ellipse cx="100" cy="176" rx="30" ry="8" fill="${m.stem}"/>` + s;
        }
        const br = (x, y, ang, len, w, d) => {
          const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
          s += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${d < 2 ? m.stem : m.cap}" stroke-width="${w}" stroke-linecap="round"/>`;
          if (d < 4) { br(x2, y2, ang - 0.35 - R() * 0.2, len * 0.72, w * 0.7, d + 1); br(x2, y2, ang + 0.35 + R() * 0.2, len * 0.72, w * 0.7, d + 1); }
          else s += `<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="${w * 0.6}" fill="${light(m.cap, 0.35)}"/>`;
        };
        br(100, 182, -Math.PI / 2, 34, 18, 0);
        br(86, 182, -Math.PI / 2 - 0.4, 26, 12, 1);
        br(114, 182, -Math.PI / 2 + 0.4, 26, 12, 1);
        return s;
      },
      shelf() {
        const k = o.small ? 0.7 : 1;
        let s = `<rect x="0" y="0" width="44" height="200" fill="#3a2a1e"/><rect x="38" y="0" width="8" height="200" fill="#2a1e14"/>` +
          Array.from({ length: 8 }, (_, i) => `<path d="M${6 + (i % 3) * 12},${i * 26} q4,14 0,22" stroke="#21170f" stroke-width="2" fill="none"/>`).join("");
        const ys = o.small ? [60, 100, 135, 165] : [70, 120, 162];
        ys.forEach((y, j) => {
          const w = (o.hoof ? 80 : 110 - j * 12) * k, h = (o.hoof ? 46 : 26) * k;
          const shelfPath = `M44,${y} C${44 + w * 0.6},${y - h} ${44 + w},${y - h * 0.4} ${44 + w},${y + 4} C${44 + w * 0.7},${y + 10} ${44 + w * 0.3},${y + 10} 44,${y + 8} Z`;
          s += `<path d="${shelfPath}" fill="${capG}"/>`;
          if (o.stripes) o.stripes.forEach((c, i) => {
            const f = 1 - (i + 1) / (o.stripes.length + 1);
            s += `<path d="M44,${y + 2} C${44 + w * f * 0.6},${y - h * f} ${44 + w * f},${y - h * 0.4 * f} ${44 + w * f},${y + 4}" stroke="${c}" stroke-width="${4 * k}" fill="none" opacity="0.85"/>`;
          });
          s += `<path d="M44,${y + 8} C${44 + w * 0.3},${y + 10} ${44 + w * 0.7},${y + 10} ${44 + w},${y + 4}" stroke="${light(m.cap, 0.4)}" stroke-width="2" fill="none"/>`;
        });
        return s;
      },
      ball() {
        const r = o.big ? 50 : 36, cy = 182 - r + 4;
        let s = `<ellipse cx="100" cy="${cy}" rx="${r}" ry="${r * 0.95}" fill="${capG}"/>`;
        if (o.pearls) for (let i = 0; i < 40; i++) { const a = R() * Math.PI * 2, d = Math.sqrt(R()) * r * 0.85; s += `<circle cx="${(100 + Math.cos(a) * d).toFixed(1)}" cy="${(cy + Math.sin(a) * d).toFixed(1)}" r="${(1 + R() * 2).toFixed(1)}" fill="${light(m.cap, 0.5)}"/>`; }
        if (o.cracked) for (let i = 0; i < 9; i++) { const x = 100 - r * 0.6 + R() * r * 1.2, y = cy - r * 0.6 + R() * r; s += `<path d="M${x.toFixed(1)},${y.toFixed(1)} l${(R() * 14 - 7).toFixed(1)},${(R() * 10).toFixed(1)} l${(R() * 12 - 6).toFixed(1)},${(R() * 8).toFixed(1)}" stroke="${dark(m.cap, 0.5)}" stroke-width="1.4" fill="none"/>`; }
        return s;
      },
      star() {
        let s = "";
        if (o.tentacle) {
          for (let i = 0; i < 5; i++) {
            const a = Math.PI + 0.2 + i * (Math.PI - 0.4) / 4;
            const x = 100 + Math.cos(a) * 80, y = 168 + Math.sin(a) * 75;
            s += `<path d="M100,168 Q${100 + Math.cos(a) * 40 + (R() * 20 - 10)},${168 + Math.sin(a) * 55} ${x.toFixed(0)},${y.toFixed(0)}" stroke="${m.cap}" stroke-width="12" stroke-linecap="round" fill="none"/>` +
              `<path d="M100,168 Q${100 + Math.cos(a) * 40},${168 + Math.sin(a) * 55} ${x.toFixed(0)},${y.toFixed(0)}" stroke="#3a0a0a" stroke-width="2" stroke-dasharray="3 6" fill="none" opacity="0.6"/>`;
          }
          return s + `<ellipse cx="100" cy="174" rx="24" ry="12" fill="${m.stem}"/>`;
        }
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const x = 100 + Math.cos(a) * 62, y = 160 + Math.sin(a) * 22;
          const xl = 100 + Math.cos(a - 0.3) * 20, yl = 160 + Math.sin(a - 0.3) * 8;
          const xr = 100 + Math.cos(a + 0.3) * 20, yr = 160 + Math.sin(a + 0.3) * 8;
          s += `<path d="M${xl.toFixed(1)},${yl.toFixed(1)} Q${x.toFixed(1)},${(y - 6).toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)} Q${x.toFixed(1)},${(y + 2).toFixed(1)} ${xr.toFixed(1)},${yr.toFixed(1)} Z" fill="${i % 2 ? m.cap : light(m.cap, 0.12)}" stroke="${dark(m.cap, 0.3)}"/>`;
        }
        return s + `<circle cx="100" cy="142" r="24" fill="${dark(m.stem, 0.1)}"/><circle cx="100" cy="142" r="24" fill="${capG}" opacity="0.5"/><path d="M96,118 L100,110 L104,118 Z" fill="${dark(m.stem, 0.3)}"/>`;
      },
      cage() {
        let s = `<ellipse cx="100" cy="176" rx="26" ry="10" fill="${m.stem}"/><circle cx="100" cy="112" r="56" fill="${capG}"/>`;
        const pts = [[100, 112], [72, 92], [128, 92], [72, 134], [128, 134], [100, 72], [100, 152], [52, 112], [148, 112]];
        pts.forEach(([x, y]) => (s += `<ellipse cx="${x}" cy="${y}" rx="${x === 52 || x === 148 ? 6 : 11}" ry="${y === 72 || y === 152 ? 5 : 10}" fill="#081410"/>`));
        return s;
      },
      spike() {
        let s = `<path d="M50,78 C50,44 150,44 150,78 C150,92 50,92 50,78 Z" fill="${capG}"/>`;
        for (let i = 0; i < 34; i++) {
          const x = 52 + (i / 33) * 96 + (R() * 3 - 1.5);
          const len = 40 + Math.sin((i / 33) * Math.PI) * 55 + R() * 12;
          s += `<line x1="${x.toFixed(1)}" y1="80" x2="${x.toFixed(1)}" y2="${(80 + len).toFixed(1)}" stroke="${i % 3 ? m.cap : light(m.cap, 0.4)}" stroke-width="4" stroke-linecap="round"/>`;
        }
        return `<rect x="0" y="32" width="200" height="18" rx="8" fill="#3a2a1e"/>` + s;
      },
      cup() {
        const d = o.deep ? 14 : 0;
        return (o.deep ? `<path d="M96,160 L98,182 L102,182 L104,160 Z" fill="${dark(m.cap, 0.3)}"/>` : "") +
          `<path d="M44,${118 - d} C44,${176 - d} 156,${176 - d} 156,${118 - d} Z" fill="${dark(m.cap, 0.2)}"/>` +
          `<ellipse cx="100" cy="${118 - d}" rx="56" ry="20" fill="${capG}"/>` +
          `<ellipse cx="94" cy="${114 - d}" rx="22" ry="6" fill="#fff" opacity="0.25"/>`;
      },
      ear() {
        let s = `<rect x="0" y="40" width="200" height="16" rx="7" fill="#3a2a1e"/>`;
        if (o.brain) {
          for (let i = 0; i < 14; i++) { const x = 60 + R() * 80, y = 70 + R() * 60; s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(12 + R() * 10).toFixed(1)}" ry="${(9 + R() * 7).toFixed(1)}" fill="${i % 2 ? m.cap : light(m.cap, 0.2)}" stroke="${dark(m.cap, 0.25)}" stroke-width="1.5"/>`; }
          return s + capDecor(100, 100, 40, 30);
        }
        return s + `<path d="M70,56 C40,70 40,140 80,150 C100,156 110,130 100,120 C130,130 160,100 140,70 C130,56 100,52 70,56 Z" fill="${capG}"/>` +
          `<path d="M80,80 C70,100 80,125 95,118 M110,75 C125,85 125,100 115,108" stroke="${dark(m.cap, 0.4)}" stroke-width="3" fill="none" stroke-linecap="round"/>` + capDecor(100, 100, 40, 40);
      },
      club() {
        let s = "";
        if (o.zombie) {
          s += `<path d="M20,190 L190,60" stroke="#4a3624" stroke-width="10" stroke-linecap="round"/>`;
          s += `<g transform="rotate(-37 100 128)"><ellipse cx="70" cy="128" rx="16" ry="10" fill="#2a1a10"/><ellipse cx="96" cy="128" rx="10" ry="8" fill="#2a1a10"/><ellipse cx="116" cy="128" rx="9" ry="8" fill="#2a1a10"/>` +
            [80, 96, 108].map((x) => `<path d="M${x},134 l-6,12 M${x},134 l6,12" stroke="#2a1a10" stroke-width="2"/>`).join("") + `</g>`;
          s += `<path d="M112,112 C112,80 120,50 132,26" stroke="${m.stem}" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="124" cy="62" rx="7" ry="5" fill="${light(m.cap, 0.4)}"/>`;
          return s;
        }
        if (o.antler) {
          const br = (x, y, a, l, d) => {
            const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l;
            s += `<line x1="${x}" y1="${y}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${d > 1 ? o.tips : m.cap}" stroke-width="${7 - d * 1.5}" stroke-linecap="round"/>`;
            if (d < 3) { br(x2, y2, a - 0.45, l * 0.7, d + 1); br(x2, y2, a + 0.45, l * 0.7, d + 1); }
          };
          [[70, -1.75], [100, -1.57], [130, -1.4]].forEach(([x, a], i) => br(x, 182, a, 40 - i * 4, 0));
          return s;
        }
        const clubs = o.thin ? [[100, 40]] : [[76, 70], [100, 46], [124, 82]];
        clubs.forEach(([x, top]) => {
          s += `<path d="M${x - 3},182 L${x - 2},${top + 40} L${x + 2},${top + 40} L${x + 3},182 Z" fill="${stemG}"/>` +
            `<ellipse cx="${x}" cy="${top + 22}" rx="${o.thin ? 6 : 10}" ry="${o.thin ? 26 : 24}" fill="${capG}"/>`;
        });
        if (o.thin) s += `<path d="M70,182 C70,168 130,168 130,182 Z" fill="#7a5a3a"/><path d="M76,176 q12,-8 24,0 q12,8 24,0" stroke="#c8a070" stroke-width="7" fill="none" stroke-linecap="round"/>`;
        return s;
      },
      veil() {
        let s = `<ellipse cx="100" cy="176" rx="24" ry="10" fill="#efe8dc"/>` + stem(70, 178, 10, 13);
        if (!o.noVeil) {
          s += `<path d="M88,78 C70,110 52,140 46,166 L154,166 C148,140 130,110 112,78 Z" fill="#fff" opacity="0.18"/>`;
          for (let y = 84; y < 166; y += 9) for (let x = 40; x < 162; x += 9) {
            const half = (y - 78) * 0.62 + 12;
            if (Math.abs(x - 100) < half) s += `<circle cx="${x + ((y / 9) % 2) * 4.5}" cy="${y}" r="3.6" fill="none" stroke="#fffaf0" stroke-width="1.4" opacity="0.9"/>`;
          }
        }
        return s + `<path d="M84,74 C82,44 92,32 100,32 C108,32 118,44 116,74 Z" fill="${capG}"/><circle cx="100" cy="34" r="4" fill="#f2efe6"/>`;
      },
      truffle() {
        if (o.chaga) {
          let s = `<rect x="66" y="0" width="68" height="200" fill="#ece8e0"/>` +
            Array.from({ length: 6 }, (_, i) => `<rect x="${70 + (i % 2) * 30}" y="${10 + i * 32}" width="${20 + (i % 3) * 8}" height="4" rx="2" fill="#2a2a2a"/>`).join("");
          s += `<path d="M80,80 C70,90 66,130 84,148 C100,160 130,150 134,120 C138,96 120,76 100,76 Z" fill="${m.cap}"/>`;
          for (let i = 0; i < 10; i++) { const x = 80 + R() * 46, y = 88 + R() * 54; s += `<path d="M${x.toFixed(1)},${y.toFixed(1)} l${(R() * 10 - 5).toFixed(1)},6 l${(R() * 8 - 4).toFixed(1)},5" stroke="${m.stem}" stroke-width="2" fill="none"/>`; }
          return s;
        }
        let s = `<circle cx="100" cy="150" r="34" fill="${capG}"/>`;
        for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, d = 26 + R() * 8; s += `<circle cx="${(100 + Math.cos(a) * d).toFixed(1)}" cy="${(150 + Math.sin(a) * d).toFixed(1)}" r="${(4 + R() * 3).toFixed(1)}" fill="${i % 2 ? m.cap : dark(m.cap, 0.2)}"/>`; }
        for (let i = 0; i < 14; i++) { const a = R() * Math.PI * 2, d = R() * 22; s += `<circle cx="${(100 + Math.cos(a) * d).toFixed(1)}" cy="${(150 + Math.sin(a) * d).toFixed(1)}" r="3" fill="${light(m.cap, 0.15)}" opacity="0.6"/>`; }
        if (o.white) s += `<ellipse cx="90" cy="138" rx="12" ry="6" fill="#fff" opacity="0.4"/>`;
        return s + `<path d="M40,182 C50,166 70,172 80,176 C95,170 110,172 125,177 C140,168 155,170 162,182 Z" fill="#3a2a1a"/>`;
      },
    };

    const draw = shapes[m.shape] || shapes.dome;
    let body = draw();
    if (o.cluster && !["shelf", "ball", "truffle", "club"].includes(m.shape)) {
      const copy = (tx, s) => `<g transform="translate(${tx},182) scale(${s}) translate(-100,-182)" opacity="0.92">${body}</g>`;
      body = copy(52, 0.62) + copy(150, 0.55) + body;
    }
    const glow = o.glow ? `filter: drop-shadow(0 0 6px ${o.glow}) drop-shadow(0 0 16px ${o.glow});` : "";
    const ground = ["shelf", "spike", "ear", "truffle"].includes(m.shape) && !o.chaga ? "" :
      `<ellipse cx="100" cy="183" rx="62" ry="7" fill="#000" opacity="0.35"/>`;
    return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" class="mushroom-art" style="${glow}">${defs}${ground}<g>${body}</g></svg>`;
  }

  const api = { MushroomArt, mix, light, dark };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else Object.assign(root, api);
})(this);
