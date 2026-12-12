/* Robot P-4: esqueleto articulado en SVG animado con GSAP.
   Ángulos en grados; positivo = gira en sentido horario (con el robot mirando a la derecha,
   una cadera positiva lleva el pie hacia atrás y una rodilla positiva dobla la pierna hacia atrás). */
window.Robot = (() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const L1 = 100, L2 = 100, PIE = 20;      // muslo, tibia y altura del pie
  const SUELO = 880;                       // línea del suelo en el mundo
  const ZANCADA = 300;                     // píxeles del mundo por ciclo de paso
  const BORDE = "#1d2123";
  const rad = g => g * Math.PI / 180;
  const mk = (tag, at, padre) => {
    const e = document.createElementNS(NS, tag);
    for (const k in at) e.setAttribute(k, at[k]);
    if (padre) padre.appendChild(e);
    return e;
  };

  function pierna(padre, c) {
    const muslo = mk("g", {}, padre);
    mk("rect", { x: -17, y: -16, width: 34, height: L1 + 22, rx: 16, fill: c, stroke: BORDE, "stroke-width": 4 }, muslo);
    mk("rect", { x: -5, y: 12, width: 10, height: L1 - 30, rx: 5, fill: BORDE, opacity: .28 }, muslo);
    const tibia = mk("g", {}, muslo);
    mk("rect", { x: -13, y: -8, width: 26, height: L2 + 12, rx: 12, fill: c, stroke: BORDE, "stroke-width": 4 }, tibia);
    mk("path", { d: `M7 12 V${L2 - 22}`, stroke: "#c9a14a", "stroke-width": 4, opacity: .7 }, tibia);
    const pie = mk("g", {}, tibia);
    mk("path", { d: "M-26 4 L50 4 Q66 6 68 16 L68 22 L-28 22 Q-32 12 -26 4 Z", fill: "#2a2f31", stroke: BORDE, "stroke-width": 3 }, pie);
    mk("circle", { cx: 0, cy: L2, r: 10, fill: "#2a2f31", stroke: BORDE, "stroke-width": 3 }, tibia);
    mk("circle", { cx: 0, cy: L1, r: 15, fill: "#2a2f31", stroke: BORDE, "stroke-width": 3 }, muslo);
    mk("circle", { cx: 0, cy: L1, r: 5, fill: "#8a9094" }, muslo);
    return { muslo, tibia, pie };
  }

  function brazo(padre, c) {
    const hombro = mk("g", {}, padre);
    mk("rect", { x: -12, y: -8, width: 24, height: 84, rx: 12, fill: c, stroke: BORDE, "stroke-width": 4 }, hombro);
    const ante = mk("g", {}, hombro);
    mk("rect", { x: -11, y: -6, width: 22, height: 72, rx: 11, fill: c, stroke: BORDE, "stroke-width": 4 }, ante);
    mk("path", { d: "M-13 62 L13 62 L18 84 L6 76 L1 90 L-6 76 L-16 84 Z", fill: "#2a2f31", stroke: BORDE, "stroke-width": 2 }, ante);
    mk("circle", { cx: 0, cy: 0, r: 11, fill: "#2a2f31", stroke: BORDE, "stroke-width": 3 }, ante);
    mk("circle", { cx: 0, cy: 0, r: 13, fill: "#2a2f31", stroke: BORDE, "stroke-width": 3 }, hombro);
    return { hombro, ante };
  }

  function crear(padre, op = {}) {
    const raiz = mk("g", { class: "robot" + (op.holo ? " holo" : "") }, padre);
    const cuerpo = mk("g", {}, raiz);
    const cA = "#7f878b", cB = "#5a6164";

    const pB = pierna(cuerpo, cB);
    const torso = mk("g", {}, cuerpo);
    const bB = brazo(torso, cB);
    mk("rect", { x: -70, y: -162, width: 30, height: 104, rx: 10, fill: "#4e5833", stroke: BORDE, "stroke-width": 4 }, torso);
    mk("path", { d: "M-62 -150 H-48 M-62 -132 H-48 M-62 -114 H-48", stroke: "#c9a14a", "stroke-width": 3, opacity: .6 }, torso);
    mk("rect", { x: -42, y: -36, width: 86, height: 40, rx: 16, fill: "#34393c", stroke: BORDE, "stroke-width": 4 }, torso);
    mk("path", { d: "M-46 -24 C-54 -80 -56 -138 -42 -166 C-30 -188 32 -192 46 -170 C60 -140 58 -80 50 -24 Z", fill: cA, stroke: BORDE, "stroke-width": 4 }, torso);
    mk("path", { d: "M-30 -150 L34 -154 L38 -100 L-27 -96 Z", fill: "#6c7a3c", stroke: BORDE, "stroke-width": 3 }, torso);
    mk("path", { d: "M-22 -84 H24 M-22 -72 H24 M-22 -60 H24", stroke: BORDE, "stroke-width": 4, opacity: .45 }, torso);
    for (const [x, y] of [[-24, -144], [28, -147], [-21, -104], [31, -106]]) mk("circle", { cx: x, cy: y, r: 3.5, fill: "#2a2f31" }, torso);
    mk("path", { d: "M-40 -40 C-30 -30 30 -30 44 -42", fill: "none", stroke: "#8b5a33", "stroke-width": 6, opacity: .35 }, torso);
    const luz = mk("circle", { cx: 32, cy: -44, r: 7, fill: "#7dff9a" }, torso);
    mk("rect", { x: 6, y: -200, width: 22, height: 22, rx: 4, fill: "#34393c", stroke: BORDE, "stroke-width": 3 }, torso);
    const cabeza = mk("g", {}, torso);
    mk("path", { d: "M-44 4 C-48 -46 -18 -78 14 -78 C50 -78 64 -50 64 -14 L64 4 Z", fill: cA, stroke: BORDE, "stroke-width": 4 }, cabeza);
    mk("path", { d: "M-30 -40 C-24 -60 0 -70 20 -70", fill: "none", stroke: "#a9b0b3", "stroke-width": 4, opacity: .6 }, cabeza);
    mk("rect", { x: 14, y: -48, width: 52, height: 24, rx: 11, fill: "#16191a", stroke: BORDE, "stroke-width": 3 }, cabeza);
    const halo = op.holo ? null : mk("rect", { x: 14, y: -48, width: 52, height: 24, rx: 11, fill: "#ffb347", filter: "url(#halo)", opacity: .9 }, cabeza);
    const visor = mk("rect", { x: 20, y: -43, width: 40, height: 14, rx: 7, fill: "#ffc266" }, cabeza);
    mk("circle", { cx: -12, cy: -26, r: 11, fill: "#2a2f31", stroke: BORDE, "stroke-width": 3 }, cabeza);
    mk("path", { d: "M-34 -2 H58", stroke: BORDE, "stroke-width": 3, opacity: .4 }, cabeza);

    const pA = pierna(cuerpo, cA);
    const torso2 = mk("g", {}, cuerpo);       // brazo delantero, por delante de las piernas
    const bA = brazo(torso2, cA);

    const st = {
      x: 0, y: 0, rot: 0, px: 50, py: L1 + L2 + PIE, dir: 1, escala: 0.8, libre: false,
      andar: 0, fase: 0, inclin: 0, cabeza: 0, visor: 1, visorMix: 0, luz: "#7dff9a", opacidad: 1, temblor: 0, dy: 0,
      ov: { hA: 0, kA: 0, hB: 0, kB: 0, sA: 0, eA: 0, sB: 0, eB: 0 }, wP: 0, wB: 0,
    };
    let xPrevio = null, mixPrevio = 0;

    function angulos() {
      const a = st.andar, p = st.fase, q = p + Math.PI;
      const flex = f => (6 + 54 * Math.pow(Math.max(0, Math.cos(f)), 1.6)) * a + 6 * (1 - a);
      const w = {
        hA: -27 * Math.sin(p) * a - 5 * (1 - a), kA: flex(p),
        hB: -27 * Math.sin(q) * a + 7 * (1 - a), kB: flex(q),
        sA: 26 * Math.sin(p) * a + 5 * (1 - a), eA: -20 - 12 * a,
        sB: 26 * Math.sin(q) * a - 6 * (1 - a), eB: -20 - 12 * a,
      };
      const o = st.ov, mp = st.wP, mb = st.wB;
      return {
        hA: w.hA + (o.hA - w.hA) * mp, kA: w.kA + (o.kA - w.kA) * mp,
        hB: w.hB + (o.hB - w.hB) * mp, kB: w.kB + (o.kB - w.kB) * mp,
        sA: w.sA + (o.sA - w.sA) * mb, eA: w.eA + (o.eA - w.eA) * mb,
        sB: w.sB + (o.sB - w.sB) * mb, eB: w.eB + (o.eB - w.eB) * mb,
      };
    }
    const apoyo = g => Math.max(
      L1 * Math.cos(rad(g.hA)) + L2 * Math.cos(rad(g.hA + g.kA)) + PIE,
      L1 * Math.cos(rad(g.hB)) + L2 * Math.cos(rad(g.hB + g.kB)) + PIE);
    const caderaY = () => SUELO - apoyo(angulos()) * st.escala;
    const caderaPose = g => SUELO - apoyo(g) * st.escala;

    function render(t) {
      if (xPrevio !== null) st.fase += (st.x - xPrevio) * st.dir / ZANCADA * 2 * Math.PI;
      xPrevio = st.x;
      const g = angulos();
      const y = st.libre ? st.y : caderaY();
      const resp = st.andar < 0.2 && !document.body.classList.contains("quieto") ? Math.sin(t * 1.7) * 1.2 : 0;
      const tx = st.temblor ? (Math.random() - 0.5) * st.temblor : 0;
      const ty = st.temblor ? (Math.random() - 0.5) * st.temblor : 0;
      raiz.setAttribute("transform", `translate(${(st.x + tx).toFixed(1)},${(y + st.dy + ty).toFixed(1)}) scale(${(st.escala * st.dir).toFixed(4)},${st.escala})`);
      cuerpo.setAttribute("transform", st.rot ? `rotate(${st.rot.toFixed(2)},${st.px},${st.py})` : "");
      const tr = `rotate(${(st.inclin + resp).toFixed(2)})`;
      torso.setAttribute("transform", tr);
      torso2.setAttribute("transform", tr);
      for (const [p, h, k] of [[pA, g.hA, g.kA], [pB, g.hB, g.kB]]) {
        p.muslo.setAttribute("transform", `rotate(${h.toFixed(2)})`);
        p.tibia.setAttribute("transform", `translate(0,${L1}) rotate(${k.toFixed(2)})`);
        p.pie.setAttribute("transform", `translate(0,${L2}) rotate(${(-(h + k)).toFixed(2)})`);
      }
      for (const [b, s, e] of [[bA, g.sA, g.eA], [bB, g.sB, g.eB]]) {
        b.hombro.setAttribute("transform", `translate(4,-148) rotate(${s.toFixed(2)})`);
        b.ante.setAttribute("transform", `translate(0,74) rotate(${e.toFixed(2)})`);
      }
      cabeza.setAttribute("transform", `translate(16,-196) rotate(${st.cabeza.toFixed(2)})`);
      visor.setAttribute("opacity", st.visor);
      if (st.visorMix !== mixPrevio) {
        mixPrevio = st.visorMix;
        const m = st.visorMix, c = `rgb(${Math.round(255 + (125 - 255) * m)},${Math.round(194 + (255 - 194) * m)},${Math.round(102 + (154 - 102) * m)})`;
        visor.setAttribute("fill", c); if (halo) halo.setAttribute("fill", c);
      }
      if (halo) halo.setAttribute("opacity", 0.9 * st.visor);
      luz.setAttribute("fill", st.luz);
      raiz.style.opacity = st.opacidad;
    }

    return { st, render, raiz, caderaY, caderaPose, reiniciarFase: () => { xPrevio = null; } };
  }

  /* ---------- movimientos reutilizables ---------- */
  function andar(r, x, dur, op = {}) {
    const tl = gsap.timeline();
    tl.to(r.st, { andar: op.amp ?? 1, duration: Math.min(0.4, dur / 3), ease: "sine.out" }, 0);
    tl.to(r.st, { x, duration: dur, ease: op.ease || "power1.inOut" }, 0);
    tl.to(r.st, { andar: 0, duration: Math.min(0.45, dur / 3), ease: "sine.inOut" }, dur - Math.min(0.45, dur / 3));
    return tl;
  }
  function pose(r, ov, op = {}) {
    const tl = gsap.timeline();
    const d = op.dur ?? 0.4, e = op.ease || "power2.inOut";
    tl.to(r.st.ov, Object.assign({}, ov, { duration: d, ease: e }), 0);
    const w = {};
    if (["hA", "kA", "hB", "kB"].some(k => k in ov)) w.wP = op.wP ?? 1;
    if (["sA", "eA", "sB", "eB"].some(k => k in ov)) w.wB = op.wB ?? 1;
    if (Object.keys(w).length) tl.to(r.st, Object.assign(w, { duration: d, ease: e }), 0);
    return tl;
  }
  const soltar = (tl, r, px, py, pos) => tl.set(r.st, { libre: true, y: () => r.caderaY(), px, py }, pos);

  return { crear, andar, pose, soltar, SUELO, L1, L2, PIE };
})();
