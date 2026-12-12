/* El laboratorio: escenario, cámara, efectos y la coreografía del robot en cada página del diario. */
window.Lab = (() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const W = 12800, S = Robot.SUELO;
  const FOCO_X = 575;                      // dónde cae el foco en pantalla (la zona libre a la izquierda del pergamino)
  const svg = document.getElementById("mundo");
  const mk = (tag, at, padre) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (padre) padre.appendChild(e); return e; };
  let semilla = 11;
  const azar = () => { semilla = (semilla * 16807) % 2147483647; return (semilla - 1) / 2147483646; };

  /* ---------- escenario estático ---------- */
  function construir() {
    svg.setAttribute("width", W); svg.setAttribute("height", 1080);
    svg.setAttribute("viewBox", `0 0 ${W} 1080`);
    let h = `<defs>
      <filter id="halo" x="-60%" y="-120%" width="220%" height="340%"><feGaussianBlur stdDeviation="7"/></filter>
      <filter id="suave" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>
      <radialGradient id="cono" cx="50%" cy="0%" r="100%" fx="50%" fy="0%"><stop offset="0" stop-color="#fff6cf" stop-opacity=".30"/><stop offset=".55" stop-color="#e8f0c0" stop-opacity=".07"/><stop offset="1" stop-color="#e8f0c0" stop-opacity="0"/></radialGradient>
      <radialGradient id="charco" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#f3eab8" stop-opacity=".22"/><stop offset="1" stop-color="#f3eab8" stop-opacity="0"/></radialGradient>
      <linearGradient id="pared" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c241f"/><stop offset=".55" stop-color="#2a352e"/><stop offset="1" stop-color="#232c26"/></linearGradient>
      <linearGradient id="suelo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4d43"/><stop offset="1" stop-color="#25271f"/></linearGradient>
      <linearGradient id="oxido" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b5a33" stop-opacity=".45"/><stop offset="1" stop-color="#8b5a33" stop-opacity="0"/></linearGradient>
      <linearGradient id="cristal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fd8c0" stop-opacity=".16"/><stop offset=".5" stop-color="#9fd8c0" stop-opacity=".04"/><stop offset="1" stop-color="#9fd8c0" stop-opacity=".12"/></linearGradient>
      <linearGradient id="ventana" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1a16"/><stop offset="1" stop-color="#16261f"/></linearGradient>
      <pattern id="peligro" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="40" height="40" fill="#d4a017"/><rect width="20" height="40" fill="#1b1b16"/></pattern>
    </defs>
    <rect width="${W}" height="${S}" fill="url(#pared)"/>`;
    // paneles de pared
    for (let x = 0; x < W; x += 320) {
      h += `<rect x="${x + 6}" y="150" width="308" height="${S - 190}" fill="#28332c" stroke="#151c17" stroke-width="4"/>
        <rect x="${x + 26}" y="172" width="268" height="${S - 236}" fill="none" stroke="#324036" stroke-width="2"/>`;
      for (const [cx, cy] of [[x + 18, 162], [x + 302, 162], [x + 18, S - 52], [x + 302, S - 52]]) h += `<circle cx="${cx}" cy="${cy}" r="4" fill="#151c17"/>`;
      if (azar() < 0.45) h += `<rect x="${x + 40 + azar() * 200}" y="${200 + azar() * 200}" width="${16 + azar() * 30}" height="${180 + azar() * 260}" fill="url(#oxido)"/>`;
    }
    // franja superior y tuberías
    h += `<rect width="${W}" height="128" fill="#161d18"/>
      <rect y="122" width="${W}" height="26" fill="#5e4a33"/><rect y="124" width="${W}" height="6" fill="#86684a" opacity=".7"/>
      <rect y="156" width="${W}" height="16" fill="#3d4a39"/>`;
    for (let x = 180; x < W; x += 420) h += `<rect x="${x}" y="116" width="26" height="38" rx="4" fill="#3b2e20"/><rect x="${x + 4}" y="152" width="18" height="24" rx="3" fill="#2a3326"/>`;
    for (let x = 900; x < W; x += 1450) h += `<rect x="${x}" y="150" width="28" height="${S - 150}" fill="#4a3d2d"/><rect x="${x + 4}" y="150" width="6" height="${S - 150}" fill="#6e5a40" opacity=".6"/><rect x="${x - 4}" y="520" width="36" height="22" rx="4" fill="#33291e"/>`;
    // suelo
    h += `<rect y="${S}" width="${W}" height="${1080 - S}" fill="url(#suelo)"/>
      <rect y="${S - 16}" width="${W}" height="16" fill="url(#peligro)" opacity=".85"/>
      <rect y="${S - 18}" width="${W}" height="3" fill="#0f120e"/>`;
    for (const y of [928, 990, 1060]) h += `<rect y="${y}" width="${W}" height="2" fill="#1f211b" opacity=".8"/>`;
    for (let x = 0; x < W; x += 170) h += `<path d="M${x} ${S} L${x - 70} 1080" stroke="#1f211b" stroke-width="2" opacity=".7"/>`;
    for (let k = 0; k < 60; k++) { const x = azar() * W; h += `<ellipse cx="${x}" cy="${S + 30 + azar() * 160}" rx="${30 + azar() * 70}" ry="${6 + azar() * 12}" fill="#1c1d17" opacity=".35"/>`; }
    // carteles
    const cartel = (x, y, texto, w = 420, color = "#d4a017") => {
      h += `<g transform="translate(${x},${y})"><rect width="${w}" height="64" rx="6" fill="#1b1d16" stroke="${color}" stroke-width="4"/>
        <text x="${w / 2}" y="44" text-anchor="middle" font-family="Stencil" font-size="32" letter-spacing="4" fill="${color}">${texto}</text></g>`;
    };
    cartel(120, 250, "ESTACIÓN DE CARGA");
    cartel(1700, 220, "ARCHIVO DE PROTOTIPOS", 560);
    cartel(3060, 230, "PISTA DE PRUEBAS 3", 440);
    cartel(4720, 230, "ZONA DE ENTRENAMIENTO", 520, "#d9534f");
    cartel(6540, 230, "CALIBRACIÓN DE MARCHA", 520);
    cartel(8200, 230, "PISTA LARGA · 40 M", 460);
    cartel(11360, 230, "DESPACHO DEL SUJETO", 500);
    // ventanas de observación con investigadores
    for (const vx of [3300, 5080, 9300]) {
      h += `<rect x="${vx}" y="300" width="560" height="260" rx="8" fill="url(#ventana)" stroke="#11160f" stroke-width="10"/>
        <g class="investigadores" opacity=".75">
          <g class="inv1"><circle cx="${vx + 150}" cy="420" r="30" fill="#0a110d"/><path d="M${vx + 95} 560 Q${vx + 100} 465 ${vx + 150} 458 Q${vx + 205} 465 ${vx + 210} 560 Z" fill="#c8d3c4" opacity=".22"/><rect x="${vx + 168}" y="480" width="40" height="52" fill="#d8d0b0" opacity=".3" transform="rotate(-12 ${vx + 188} 506)"/></g>
          <g class="inv2"><circle cx="${vx + 390}" cy="430" r="28" fill="#0a110d"/><path d="M${vx + 340} 560 Q${vx + 345} 472 ${vx + 390} 466 Q${vx + 440} 472 ${vx + 445} 560 Z" fill="#c8d3c4" opacity=".18"/></g>
        </g>
        <rect x="${vx}" y="300" width="560" height="260" fill="url(#cristal)"/>
        <path d="M${vx + 40} 300 L${vx + 160} 560 M${vx + 90} 300 L${vx + 210} 560" stroke="#cfeee0" stroke-opacity=".07" stroke-width="22"/>`;
    }
    // estación de carga (zona 0)
    h += `<g><rect x="480" y="${S - 6}" width="190" height="22" rx="6" fill="#2b2f2a" stroke="#d4a017" stroke-width="3"/>
      <path d="M520 ${S - 6} C 500 800, 420 760, 380 700" stroke="#14170f" stroke-width="12" fill="none"/>
      <rect x="300" y="610" width="120" height="${S - 610}" fill="#2a2f29" stroke="#141813" stroke-width="5"/>
      <rect x="318" y="630" width="84" height="64" rx="10" fill="#0b2414"/><rect x="318" y="630" width="84" height="64" rx="10" fill="#4dff88" opacity=".18" filter="url(#suave)"/>
      <path d="M328 650 H390 M328 664 H372 M328 678 H384" stroke="#4dff88" stroke-width="4" opacity=".8"/></g>`;
    // mesa del despacho (zona final)
    h += `<g><rect x="11860" y="700" width="440" height="20" fill="#5a4129" stroke="#2c1e12" stroke-width="4"/>
      <rect x="11880" y="720" width="18" height="${S - 720}" fill="#3f2d1c"/><rect x="12262" y="720" width="18" height="${S - 720}" fill="#3f2d1c"/>
      <path d="M11930 698 L11960 690 L12100 694 L12096 702 Z" fill="#e6d4a8"/>
      <path d="M12230 700 L12210 600 L12160 560" stroke="#2c2f2a" stroke-width="10" fill="none"/>
      <path d="M12120 548 L12200 548 L12180 590 L12140 590 Z" fill="#6c7a3c" stroke="#232912" stroke-width="4"/>
      <ellipse cx="12160" cy="700" rx="200" ry="26" fill="url(#charco)" opacity="1.6"/>
      <rect x="11660" y="782" width="110" height="16" rx="5" fill="#4a3a29" stroke="#2c1e12" stroke-width="3"/>
      <rect x="11670" y="798" width="12" height="${S - 798}" fill="#33281c"/><rect x="11750" y="798" width="12" height="${S - 798}" fill="#33281c"/>
      <rect x="11650" y="660" width="16" height="130" rx="6" fill="#4a3a29"/>
      <rect x="11500" y="400" width="300" height="14" fill="#3f2d1c"/><rect x="11520" y="350" width="40" height="50" fill="#6b4a2c"/><rect x="11570" y="360" width="30" height="40" fill="#7b5a3c"/><rect x="11620" y="340" width="60" height="60" fill="#4e5833"/></g>`;
    // lámparas con su cono de luz
    for (let x = 220; x < W; x += 560) {
      h += `<g class="lampara" style="animation-delay:-${(azar() * 9).toFixed(2)}s">
        <path d="M${x - 70} 64 L${x + 70} 64 L${x + 330} ${S} L${x - 330} ${S} Z" fill="url(#cono)"/>
        <ellipse cx="${x}" cy="${S + 40}" rx="300" ry="50" fill="url(#charco)"/>
        <rect x="${x - 2}" y="0" width="4" height="40" fill="#11150f"/>
        <rect x="${x - 90}" y="40" width="180" height="24" rx="5" fill="#2b2f28" stroke="#11150f" stroke-width="4"/>
        <rect x="${x - 76}" y="58" width="152" height="8" rx="4" fill="#f4ffe0"/></g>`;
    }
    svg.innerHTML = h;

    // ---- elementos con vida ----
    capas.vitrinas = mk("g", {}, svg);
    VITRINAS.forEach((v, i) => {
      const g = mk("g", { class: "vitrina" }, capas.vitrinas);
      mk("rect", { x: v - 110, y: S - 30, width: 220, height: 30, rx: 4, fill: "#2a2d26", stroke: "#11140f", "stroke-width": 4 }, g);
      mk("path", { d: `M${v - 100} ${S - 30} V500 Q${v - 100} 440 ${v} 440 Q${v + 100} 440 ${v + 100} 500 V${S - 30}`, fill: "#0c1310", stroke: "#3c4538", "stroke-width": 6 }, g);
      const luz = mk("path", { d: `M${v - 96} ${S - 32} V500 Q${v - 96} 444 ${v} 444 Q${v + 96} 444 ${v + 96} 500 V${S - 32} Z`, fill: "#d9f5c9", opacity: 0 }, g);
      if (i < 3) mk("use", { href: "#proto-" + ["r1", "ac2", "tr3"][i], x: v - 90, y: 520, width: 180, height: 330 }, g);
      const sombra = mk("rect", { x: v - 98, y: 444, width: 196, height: S - 476, fill: "#05080a", opacity: .72 }, g);
      mk("path", { d: `M${v - 100} ${S - 30} V500 Q${v - 100} 440 ${v} 440 Q${v + 100} 440 ${v + 100} 500 V${S - 30}`, fill: "url(#cristal)", stroke: "#6d7a67", "stroke-width": 3 }, g);
      mk("path", { d: `M${v - 70} 470 L${v - 70} ${S - 60}`, stroke: "#e8fff2", "stroke-opacity": .12, "stroke-width": 10 }, g);
      const placa = mk("g", {}, g);
      mk("rect", { x: v - 56, y: S - 26, width: 112, height: 22, rx: 3, fill: "#c9a14a" }, placa);
      const t = mk("text", { x: v, y: S - 9, "text-anchor": "middle", "font-family": "Stencil", "font-size": 18, fill: "#1b1d16" }, placa);
      t.textContent = ["R-1", "AC-2", "TR-3", "P-4"][i];
      vitrinas.push({ luz, sombra });
    });

    // marcador de recompensa (zona de la zancada)
    capas.marcador = mk("g", { transform: `translate(4020,360)` }, svg);
    mk("circle", { r: 132, fill: "#1b1d16", stroke: "#d4a017", "stroke-width": 8 }, capas.marcador);
    mk("circle", { r: 116, fill: "#e8dfc0" }, capas.marcador);
    for (let k = 0; k <= 10; k++) {
      const a = (-120 + k * 24) * Math.PI / 180;
      mk("line", { x1: Math.sin(a) * 96, y1: -Math.cos(a) * 96, x2: Math.sin(a) * 110, y2: -Math.cos(a) * 110, stroke: "#2a2417", "stroke-width": k % 5 ? 3 : 6 }, capas.marcador);
    }
    const aEsp = 60 * Math.PI / 180;
    mk("path", { d: `M${Math.sin(aEsp) * 70} ${-Math.cos(aEsp) * 70} L${Math.sin(aEsp) * 116} ${-Math.cos(aEsp) * 116}`, stroke: "#c0392b", "stroke-width": 8, "stroke-dasharray": "8 6" }, capas.marcador);
    const tEsp = mk("text", { x: 60, y: -10, "font-family": "Stencil", "font-size": 17, fill: "#8c2a1c" }, capas.marcador); tEsp.textContent = "ESPERADO";
    const tRec = mk("text", { x: 0, y: 64, "text-anchor": "middle", "font-family": "Stencil", "font-size": 20, fill: "#2a2417" }, capas.marcador); tRec.textContent = "RECOMPENSA";
    aguja = mk("g", {}, capas.marcador);
    mk("path", { d: "M-6 0 L0 -100 L6 0 Z", fill: "#1b1d16" }, aguja);
    mk("circle", { r: 12, fill: "#1b1d16" }, capas.marcador);

    // línea del suelo (zona de calibración)
    capas.linea = mk("g", {}, svg);
    lineaTrazo = mk("path", { d: `M${LINEA} ${S - 2} L${LINEA - 90} 1080`, stroke: "#e8b923", "stroke-width": 16, fill: "none", "stroke-linecap": "butt" }, capas.linea);
    lineaTexto = mk("text", { x: LINEA - 230, y: 1040, "font-family": "Stencil", "font-size": 40, fill: "#e8b923", opacity: 0, transform: `rotate(-6 ${LINEA - 150} 1030)` }, capas.linea);
    lineaTexto.textContent = "LÍMITE";

    // medidor de «nota de aprendizaje» (zona de calibración)
    capas.nota = mk("g", { opacity: 0 }, svg);
    mk("rect", { x: MEDIDOR - 90, y: 236, width: 180, height: 250, rx: 8, fill: "#151a14", stroke: "#d4a017", "stroke-width": 5 }, capas.nota);
    const tn = mk("text", { x: MEDIDOR, y: 274, "text-anchor": "middle", "font-family": "Stencil", "font-size": 26, fill: "#d4a017" }, capas.nota); tn.textContent = "NOTA";
    mk("rect", { x: MEDIDOR - 40, y: 290, width: 80, height: 180, fill: "#0b1f12", stroke: "#2fa85a", "stroke-width": 2 }, capas.nota);
    barraNota = mk("rect", { x: MEDIDOR - 36, y: 466, width: 72, height: 0, fill: "#5dff8f" }, capas.nota);
    igual = mk("text", { x: MEDIDOR, y: 530, "text-anchor": "middle", "font-family": "VT323", "font-size": 46, fill: "#ffb347", opacity: 0 }, capas.nota); igual.textContent = "SE QUEDA IGUAL";

    // meta (pista larga)
    capas.meta = mk("g", {}, svg);
    for (const px of [META - 140, META + 140]) mk("rect", { x: px - 12, y: 420, width: 24, height: S - 420, fill: "#3b3f36", stroke: "#11140f", "stroke-width": 4 }, capas.meta);
    mk("rect", { x: META - 160, y: 400, width: 320, height: 60, rx: 6, fill: "#1b1d16", stroke: "#d4a017", "stroke-width": 4 }, capas.meta);
    for (let k = 0; k < 6; k++) bombillas.push(mk("circle", { cx: META - 125 + k * 50, cy: 430, r: 14, fill: "#3a2a1a", stroke: "#11140f", "stroke-width": 3 }, capas.meta));
    mk("rect", { x: META - 4, y: S - 2, width: 8, height: 200, fill: "#e8e2c8", opacity: .7 }, capas.meta);

    capas.fantasmas = mk("g", {}, svg);
    capas.robot = mk("g", {}, svg);
    capas.efectos = mk("g", {}, svg);
    p4 = Robot.crear(capas.robot);
    for (let k = 0; k < 3; k++) fantasmas.push(Robot.crear(capas.fantasmas, { holo: true }));

    // investigadores: pequeños gestos
    gsap.to(".inv1", { rotation: 3, transformOrigin: "50% 100%", duration: 2.4, yoyo: true, repeat: -1, ease: "sine.inOut" });
    gsap.to(".inv2", { x: 14, duration: 3.6, yoyo: true, repeat: -1, ease: "sine.inOut" });

    gsap.ticker.add(t => {
      aplicarCamara();
      p4.render(t);
      fantasmas.forEach(f => f.raiz.style.display !== "none" && f.render(t));
    });
    iniciarPolvo();
  }

  const VITRINAS = [1830, 2090, 2350, 2610], LINEA = 7300, META = 10500, MEDIDOR = 7250;
  const capas = {}, vitrinas = [], fantasmas = [], bombillas = [];
  let aguja, lineaTrazo, lineaTexto, p4, barraNota, igual;

  /* ---------- cámara ---------- */
  const cam = { x: 640, y: 540, z: 1, sx: 0, sy: 0, seguir: false };
  function aplicarCamara() {
    if (cam.seguir) cam.x = Math.max(8300, Math.min(10650, p4.st.x + 160));
    svg.style.transform = `translate(${(FOCO_X - cam.x * cam.z + cam.sx).toFixed(1)}px, ${(540 - cam.y * cam.z + cam.sy).toFixed(1)}px) scale(${cam.z.toFixed(4)})`;
    polvo.offset = cam.x;
  }

  /* ---------- efectos ---------- */
  function golpe(x, fuerza = 1) {
    gsap.fromTo(cam, { sx: -18 * fuerza, sy: 12 * fuerza }, { sx: 0, sy: 0, duration: 0.7, ease: "elastic.out(1, 0.25)" });
    for (let k = 0; k < 26; k++) {
      const c = mk("circle", { cx: x + (azar() - 0.5) * 160, cy: S - 4, r: 4 + azar() * 10, fill: "#9c8f74", opacity: .55 }, capas.efectos);
      gsap.to(c, { attr: { cx: "+=" + (azar() - 0.5) * 340, cy: "-=" + (30 + azar() * 110), r: "+=" + azar() * 14 }, opacity: 0, duration: 1 + azar() * 0.9, ease: "power2.out", onComplete: () => c.remove() });
    }
  }
  function chispas(x, y) {
    for (let k = 0; k < 14; k++) {
      const l = mk("line", { x1: x, y1: y, x2: x, y2: y, stroke: "#ffd27a", "stroke-width": 3, opacity: 1 }, capas.efectos);
      const a = azar() * Math.PI * 2, d = 40 + azar() * 70;
      gsap.to(l, { attr: { x2: x + Math.cos(a) * d, y2: y + Math.sin(a) * d }, opacity: 0, duration: 0.45 + azar() * 0.3, ease: "power2.out", onComplete: () => l.remove() });
    }
  }
  function flotar(x, y, texto, color = "#ffb347") {
    const t = mk("text", { x, y, "text-anchor": "middle", "font-family": "VT323", "font-size": 64, fill: color }, capas.efectos);
    t.textContent = texto;
    gsap.fromTo(t, { opacity: 0, attr: { y } }, { opacity: 1, attr: { y: y - 60 }, duration: 0.5, ease: "power2.out" });
    gsap.to(t, { opacity: 0, delay: 1.4, duration: 0.6, onComplete: () => t.remove() });
  }

  function rotulo(x, y, texto, color, tam = 44) {
    const t = mk("text", { x, y, "text-anchor": "middle", "font-family": "VT323", "font-size": tam, fill: color, opacity: 0 }, capas.efectos);
    t.textContent = texto;
    return t;
  }

  /* ---------- polvo en suspensión ---------- */
  const polvo = { offset: 0 };
  function iniciarPolvo() {
    const cv = document.getElementById("polvo"), cx = cv.getContext("2d");
    const ps = Array.from({ length: 90 }, () => ({ x: Math.random() * 2400, y: Math.random() * 1000, r: .6 + Math.random() * 1.8, v: .1 + Math.random() * .35, f: Math.random() * 6 }));
    gsap.ticker.add(t => {
      cx.clearRect(0, 0, 1920, 1080);
      if (document.body.classList.contains("en-terminal")) return;
      for (const p of ps) {
        p.y -= p.v * 0.4; p.x += Math.sin(t * 0.5 + p.f) * 0.25;
        if (p.y < -10) { p.y = 1010; p.x = Math.random() * 2400; }
        const sx = ((p.x - polvo.offset * 0.35) % 2400 + 2400) % 2400 - 240;
        cx.globalAlpha = 0.18 + 0.15 * Math.sin(t * 1.3 + p.f);
        cx.fillStyle = "#f1e7c4";
        cx.beginPath(); cx.arc(sx, p.y, p.r, 0, 6.283); cx.fill();
      }
    });
  }

  /* ---------- estado por defecto de todo lo que se anima ---------- */
  function reiniciar() {
    gsap.killTweensOf([p4.st, p4.st.ov, cam, aguja, lineaTrazo, lineaTexto, ...bombillas, ...vitrinas.flatMap(v => [v.luz, v.sombra]), ...fantasmas.flatMap(f => [f.st, f.st.ov])]);
    Object.assign(p4.st, { x: 0, y: 0, rot: 0, px: 50, py: 220, dir: 1, libre: false, andar: 0, inclin: 0, cabeza: 0, visor: 1, visorMix: 0, luz: "#7dff9a", opacidad: 1, temblor: 0, dy: 0, wP: 0, wB: 0 });
    Object.assign(p4.st.ov, { hA: 0, kA: 0, hB: 0, kB: 0, sA: 0, eA: 0, sB: 0, eB: 0 });
    p4.reiniciarFase();
    Object.assign(cam, { y: 540, z: 1, sx: 0, sy: 0, seguir: false });
    vitrinas.forEach(v => { v.luz.setAttribute("opacity", 0); v.sombra.setAttribute("opacity", .72); });
    gsap.set(aguja, { rotation: -120, svgOrigin: "0 0" });
    const largo = lineaTrazo.getTotalLength();
    gsap.set(lineaTrazo, { strokeDasharray: largo, strokeDashoffset: largo });
    gsap.set(lineaTexto, { opacity: 0 });
    gsap.killTweensOf([capas.nota, barraNota, igual]);
    gsap.set(capas.nota, { opacity: 0 }); gsap.set(barraNota, { attr: { y: 466, height: 0 }, fill: "#5dff8f" }); gsap.set(igual, { opacity: 0 });
    bombillas.forEach(b => b.setAttribute("fill", "#3a2a1a"));
    fantasmas.forEach(f => { f.raiz.style.display = "none"; Object.assign(f.st, { opacidad: 0, andar: 0, temblor: 0 }); f.reiniciarFase(); });
    capas.efectos.innerHTML = "";
  }

  /* ---------- coreografías ---------- */
  const R = Robot, P = () => p4;
  const agachado = { hA: -64, kA: 120, hB: -54, kB: 112 };
  const encendidoVitrina = (tl, i, pos) => {
    tl.to(vitrinas[i].luz, { attr: { opacity: .16 }, duration: .06, repeat: 3, yoyo: true }, pos);
    tl.to(vitrinas[i].luz, { attr: { opacity: .12 }, duration: .2 }, ">");
    tl.to(vitrinas[i].sombra, { attr: { opacity: 0 }, duration: .5, ease: "power2.out" }, "<-.2");
  };
  const fantasmaPaso = (tl, f, desde, hasta, pos, op = {}) => {
    tl.set(f.raiz, { display: "block" }, pos);
    tl.set(f.st, { x: desde, opacidad: 0, temblor: op.temblor || 0, andar: 0 }, pos);
    tl.call(() => f.reiniciarFase(), null, pos);
    tl.to(f.st, { opacidad: op.op ?? .85, duration: .35 }, pos);
    tl.add(R.andar(f, hasta, op.dur || 2.2, { ease: "none", amp: 1 }), pos);
    tl.to(f.st, { opacidad: 0, duration: .45 }, `>-.45`);
  };

  const escenas = {
    despertar: {
      foco: 640,
      preparar() {
        const r = P();
        Object.assign(r.st, { x: 575, wP: 1, wB: 1, inclin: 24, cabeza: 30, visor: 0, luz: "#283028" });
        Object.assign(r.st.ov, agachado, { sA: -16, eA: -52, sB: -6, eB: -52 });
      },
      inicio() {
        const r = P(), tl = gsap.timeline({ delay: .3 });
        tl.to(r.st, { visor: 1, duration: .05 }).to(r.st, { visor: 0, duration: .08 }).to(r.st, { visor: .7, duration: .05 })
          .to(r.st, { visor: .1, duration: .1 }).to(r.st, { visor: 1, duration: .1 }).set(r.st, { luz: "#7dff9a" })
          .to(r.st, { cabeza: 8, duration: .7, ease: "power2.out" }, "+=.1");
        return tl;
      },
      cues: {
        pie() {
          const r = P(), tl = gsap.timeline();
          tl.to(r.st, { wP: 0, wB: 0, inclin: 0, cabeza: 0, duration: 1.5, ease: "power2.inOut" });
          tl.to(r.st, { inclin: -4, duration: .3, yoyo: true, repeat: 1, ease: "sine.inOut" });
          return tl;
        },
        pasos() {
          const r = P(), tl = gsap.timeline();
          tl.add(R.andar(r, 800, 2.1, { amp: .75, ease: "sine.inOut" }), 0);
          tl.add(R.pose(r, { sA: -55, eA: -25, sB: 45, eB: -30 }, { dur: .4, wB: .8 }), 0);
          tl.to(r.st, { keyframes: [{ inclin: 9, duration: .35 }, { inclin: -7, duration: .4 }, { inclin: 11, duration: .35 }, { inclin: -4, duration: .4 }, { inclin: 6, duration: .3 }], ease: "sine.inOut" }, 0);
          return tl;
        },
        caida() {
          const r = P(), tl = gsap.timeline();
          R.soltar(tl, r, -22, 220, 0);
          tl.to(r.st, { rot: -14, duration: .28, ease: "sine.out" }, 0);
          tl.add(R.pose(r, { hA: -55, kA: 12, hB: -38, kB: 22, sA: -150, eA: -12, sB: -125, eB: -24 }, { dur: .5 }), 0.1);
          tl.to(r.st, { rot: -80, duration: .55, ease: "power2.in" }, .28);
          tl.to(r.st, { cabeza: -14, duration: .5 }, .3);
          tl.call(() => golpe(r.st.x - 120, .8), null, .83);
          tl.to(r.st, { rot: -74, duration: .12, ease: "power1.out" }, .83).to(r.st, { rot: -80, duration: .25, ease: "bounce.out" });
          tl.add(R.pose(r, { hA: -40, kA: 30, hB: -20, kB: 40, sA: -120, eA: -30, sB: -100, eB: -30 }, { dur: .5 }), .95);
          tl.to(r.st, { keyframes: [{ visor: .2, duration: .06 }, { visor: 1, duration: .06 }, { visor: .4, duration: .06 }, { visor: 1, duration: .1 }] }, .9);
          return tl;
        },
      },
    },

    archivo: {
      foco: 2160,
      preparar() { Object.assign(P().st, { x: 1500 }); },
      inicio() { return R.andar(P(), 1690, 1.6, { ease: "power1.out" }); },
      cues: Object.fromEntries([0, 1, 2, 3].map(i => ["v" + (i + 1), () => {
        const r = P(), tl = gsap.timeline();
        if (i > 0) tl.add(R.andar(r, VITRINAS[i] - 140, 1.25));
        encendidoVitrina(tl, i, i > 0 ? "-=.35" : 0);
        tl.to(r.st, { cabeza: -12, duration: .45, ease: "power2.out" }, "<");
        if (i === 3) {
          tl.to(r.st, { keyframes: [{ luz: "#ffb347", duration: .01 }, { luz: "#7dff9a", duration: .3, delay: .3 }, { luz: "#ffb347", duration: .01, delay: .2 }, { luz: "#7dff9a", duration: .3, delay: .3 }] }, ">");
          tl.to(r.st, { cabeza: 10, duration: .5, ease: "power2.inOut" }, "<");
          tl.to(r.st, { cabeza: -2, duration: .6, ease: "power2.inOut" });
        } else tl.to(r.st, { cabeza: 0, duration: .5 }, "+=.35");
        return tl;
      }])),
    },

    zancada: {
      foco: 3610,
      preparar() { Object.assign(P().st, { x: 3020 }); gsap.set(aguja, { rotation: -120 }); },
      inicio() { return R.andar(P(), 3330, 2.2, { ease: "power1.out" }); },
      cues: {
        zancada() {
          const r = P(), tl = gsap.timeline();
          tl.add(R.pose(r, { hA: -52, kA: 8, hB: 40, kB: 24, sA: 40, eA: -20, sB: -40, eB: -30 }, { dur: .3, ease: "power2.out" }), 0);
          tl.to(r.st, { inclin: 9, duration: .3 }, 0);
          tl.to(r.st, { x: 3560, duration: .62, ease: "power2.out" }, .15);
          tl.to(r.st, { dy: -18, duration: .3, yoyo: true, repeat: 1, ease: "sine.out" }, .15);
          tl.call(() => golpe(3610, .35), null, .75);
          tl.to(r.st, { wP: 0, wB: 0, inclin: 0, duration: .55, ease: "power2.inOut" }, .85);
          return tl;
        },
        puntos() {
          const r = P(), tl = gsap.timeline();
          tl.call(() => flotar(r.st.x + 40, 470, "+ PUNTOS"), null, 0);
          tl.to(aguja, { rotation: 34, duration: 1.3, ease: "back.out(1.4)" }, .15);
          tl.to(r.st, { cabeza: -10, duration: .4 }, .3);
          tl.add(R.pose(r, { sA: -150, eA: -95 }, { dur: .5 }), 1.1);
          tl.to(r.st, { cabeza: 12, duration: .5, ease: "sine.inOut" }, 1.1);
          tl.to(r.st.ov, { eA: -80, duration: .18, yoyo: true, repeat: 3 }, 1.6);
          tl.to(r.st, { wB: 0, cabeza: 4, duration: .6 }, 2.4);
          return tl;
        },
      },
    },

    caida: {
      foco: 5240,
      preparar() { Object.assign(P().st, { x: 4340 }); },
      inicio() { return R.andar(P(), 4740, 2.6, { ease: "power1.in" }); },
      cues: {
        rapido() {
          const r = P(), tl = gsap.timeline();
          tl.to(r.st, { andar: 1.3, inclin: 9, duration: .3 }, 0);
          tl.to(r.st, { x: 5030, duration: 1.15, ease: "none" }, 0);
          return tl;
        },
        cambio() {
          const r = P(), tl = gsap.timeline();
          tl.add(R.pose(r, { hA: -66, kA: 4, hB: 52, kB: 76, sA: -120, eA: -10, sB: 70, eB: -20 }, { dur: .16, ease: "power3.out" }), 0);
          tl.to(r.st, { x: 5090, inclin: 17, temblor: 6, duration: .38, ease: "power1.out" }, 0);
          tl.to(r.st, { andar: 0, duration: .2 }, 0);
          return tl;
        },
        suelo() {
          const r = P(), tl = gsap.timeline();
          R.soltar(tl, r, 66, 222, 0);
          tl.to(r.st, { temblor: 0, duration: .1 }, 0);
          tl.to(r.st, { rot: 84, duration: .62, ease: "power2.in" }, 0);
          tl.add(R.pose(r, { hA: -8, kA: 8, hB: 6, kB: 10, sA: -118, eA: -16, sB: -100, eB: -24 }, { dur: .45 }), 0);
          tl.to(r.st, { inclin: 4, duration: .4 }, 0);
          tl.to(cam, { z: 1.08, y: 600, duration: 1.4, ease: "power2.inOut" }, 0);
          tl.call(() => { golpe(r.st.x + 260, 1.3); chispas(r.st.x + 330, S - 40); }, null, .62);
          tl.to(r.st, { rot: 79, duration: .12, ease: "power1.out" }, .62).to(r.st, { rot: 84, duration: .3, ease: "bounce.out" });
          tl.to(r.st, { keyframes: [{ visor: .1, duration: .07 }, { visor: .9, duration: .07 }, { visor: .2, duration: .1 }, { visor: .5, duration: .2 }] }, .65);
          tl.set(r.st, { luz: "#ff4a3a" }, .7);
          tl.to(r.st, { cabeza: 8, duration: .4, ease: "power2.out" }, .7);
          return tl;
        },
      },
    },

    repaso: {
      foco: 5240,
      preparar() { escenas.caida.preparar(); estadoFinal("caida"); gsap.killTweensOf(cam); Object.assign(cam, { z: 1, y: 540, sx: 0, sy: 0 }); capas.efectos.innerHTML = ""; },
      inicio() { return gsap.timeline(); },
      cues: {
        levanta() {
          const r = P(), tl = gsap.timeline();
          tl.set(r.st, { luz: "#ffb347" }, 0);
          tl.add(R.pose(r, { sA: -95, eA: 34, sB: -80, eB: 30 }, { dur: .4 }), 0);
          tl.to(r.st, { rot: 38, duration: .8, ease: "power2.out" }, .25);
          tl.add(R.pose(r, agachado, { dur: .55 }), .5);
          tl.to(r.st, { rot: 0, duration: .55, ease: "power2.inOut" }, 1.05);
          tl.to(r.st, { y: () => r.caderaPose({ ...agachado }), duration: .55, ease: "power2.inOut" }, 1.05);
          tl.set(r.st, { libre: false, rot: 0, inclin: 14, visor: 1 }, 1.6);
          tl.to(r.st, { wP: 0, wB: 0, inclin: 0, cabeza: 0, duration: .9, ease: "power2.inOut" }, 1.62);
          tl.set(r.st, { luz: "#7dff9a" }, 2.2);
          return tl;
        },
        graba() {
          const r = P(), tl = gsap.timeline();
          const rec = rotulo(r.st.x + 30, 450, "● REC", "#ff4a3a", 50);
          tl.to(rec, { opacity: 1, duration: .05 }, 0);
          tl.to(rec, { opacity: .2, duration: .3, yoyo: true, repeat: 5 }, .1);
          tl.add(R.andar(r, 5380, 2, { ease: "power1.inOut" }), 0);
          tl.to(rec, { attr: { x: 5410 }, duration: 2, ease: "power1.inOut" }, 0);
          tl.to(rec, { opacity: 0, duration: .3 }, 2.05);
          tl.to(r.st, { dir: -1, duration: .35, ease: "power2.inOut" }, 2.1);
          tl.add(R.andar(r, 4780, 2, {}), 2.45);
          tl.to(r.st, { dir: 1, duration: .35, ease: "power2.inOut" }, 4.5);
          return tl;
        },
        repasa() {
          const r = P(), tl = gsap.timeline();
          [0, 1, 2].forEach(k => {
            const t0 = k * 2.1;
            fantasmaPaso(tl, fantasmas[k], 5090, 5380, t0, { op: .75, dur: 1.9 });
            const et = rotulo(5235, 430, `REPASO ${k + 1}`, "#7dffb0", 48);
            tl.to(et, { opacity: 1, duration: .3 }, t0).to(et, { opacity: 0, duration: .3 }, t0 + 1.7);
            tl.to(r.st, { visorMix: (k + 1) / 3, inclin: [3, -2, 4][k], duration: .7 }, t0 + 1.1);
            tl.to(r.st, { cabeza: [6, -4, 8][k], duration: .5 }, t0 + .4);
          });
          tl.to(r.st, { inclin: 0, cabeza: 0, duration: .5 }, 6.4);
          return tl;
        },
        compara() {
          const r = P(), tl = gsap.timeline(), f = fantasmas[0];
          tl.set(f.raiz, { display: "block" }, 0);
          tl.set(f.st, { x: 5150, opacidad: 0, andar: 0, temblor: 0, visorMix: 0 }, 0);
          tl.to(f.st, { opacidad: .7, duration: .5 }, 0);
          const flecha = mk("path", { d: "M4850 520 H5080 M4866 506 L4850 520 L4866 534 M5064 506 L5080 520 L5064 534", stroke: "#ffb347", "stroke-width": 5, fill: "none", "stroke-dasharray": "14 10", opacity: 0 }, capas.efectos);
          const pregunta = rotulo(4965, 470, "¿CUÁNTO HE CAMBIADO?", "#ffb347", 44);
          tl.to([flecha, pregunta], { opacity: 1, duration: .5 }, .4);
          tl.to(r.st, { cabeza: -5, duration: .4 }, .4);
          return tl;
        },
      },
    },

    linea: {
      foco: 7050,
      preparar() { Object.assign(P().st, { x: 6640 }); },
      inicio() { return gsap.timeline(); },
      cues: {
        linea() {
          const tl = gsap.timeline();
          tl.to(lineaTrazo, { strokeDashoffset: 0, duration: 1, ease: "power2.inOut" });
          tl.to(lineaTexto, { opacity: .9, duration: .5 }, "-=.2");
          tl.to(capas.nota, { opacity: 1, duration: .5 }, .4);
          tl.to(P().st, { cabeza: 14, duration: .5 }, 0).to(P().st, { cabeza: 0, duration: .5 }, 1.1);
          return tl;
        },
        sube() {
          const r = P(), tl = gsap.timeline();
          tl.add(R.andar(r, 7230, 2.4, { ease: "power1.inOut" }), 0);
          tl.to(barraNota, { attr: { y: 296, height: 170 }, duration: 2.4, ease: "power1.inOut" }, 0);
          return tl;
        },
        cruza() {
          const r = P(), tl = gsap.timeline();
          tl.add(R.andar(r, 7440, 1.8, { amp: .9, ease: "power2.out" }), 0);
          tl.to(igual, { opacity: 1, duration: .2 }, .5);
          tl.to(igual, { opacity: .25, duration: .3, yoyo: true, repeat: 3 }, .7);
          tl.to(barraNota, { fill: "#ffb347", duration: .2 }, .5);
          tl.to(r.st, { cabeza: 12, duration: .5 }, 1.5);
          return tl;
        },
        atras() {
          const r = P(), tl = gsap.timeline();
          tl.add(R.andar(r, 7190, 1.6, { amp: .7, ease: "power1.inOut" }), 0);
          tl.to(barraNota, { fill: "#5dff8f", duration: .3 }, .4);
          tl.to(igual, { opacity: 0, duration: .3 }, .4);
          tl.to(r.st, { keyframes: [{ cabeza: 9, duration: .25 }, { cabeza: 0, duration: .25 }, { cabeza: 7, duration: .22 }, { cabeza: 0, duration: .3 }] }, 1.7);
          return tl;
        },
      },
    },

    meta: {
      foco: 8300,
      preparar() { Object.assign(P().st, { x: 8150 }); cam.seguir = true; },
      inicio() { return gsap.timeline(); },
      cues: {
        recorrido() {
          const r = P(), tl = gsap.timeline();
          tl.add(R.andar(r, META + 160, 7, { amp: 1.05, ease: "sine.inOut" }), 0);
          tl.to(r.st, { inclin: 4, duration: .6 }, 0);
          bombillas.forEach((b, k) => tl.set(b, { attr: { fill: "#7dff9a" } }, 5.2 + k * .12));
          return tl;
        },
        meta() {
          const r = P(), tl = gsap.timeline();
          tl.add(R.pose(r, { sA: -168, eA: -38 }, { dur: .35, ease: "back.out(2)" }), 0);
          tl.to(r.st, { cabeza: -12, inclin: -3, duration: .4 }, 0);
          tl.call(() => flotar(r.st.x + 20, 430, "¡META!", "#7dff9a"), null, .1);
          tl.to(r.st, { dy: -14, duration: .18, yoyo: true, repeat: 1 }, .1);
          tl.to(r.st, { wB: 0, cabeza: 0, inclin: 0, duration: .6 }, 1.5);
          return tl;
        },
      },
    },

    escritorio: {
      foco: 11850,
      preparar() {
        const r = P();
        const sentado = { hA: -86, kA: 86, hB: -80, kB: 82 };
        Object.assign(r.st, { x: 11716, libre: true, wP: 1, wB: 1, inclin: 5, cabeza: 20 });
        Object.assign(r.st.ov, sentado, { sA: -64, eA: -56, sB: -44, eB: -70 });
        r.st.y = r.caderaPose(sentado);
        gsap.to(r.st.ov, { eA: -44, sA: -58, duration: .32, yoyo: true, repeat: -1, ease: "sine.inOut" });
      },
      inicio() { return gsap.timeline(); },
      cues: {
        mira() {
          const r = P(), tl = gsap.timeline();
          gsap.killTweensOf(r.st.ov);
          tl.to(r.st.ov, { sA: -30, eA: -40, duration: .5 }, 0);
          tl.to(r.st, { cabeza: -6, inclin: 0, duration: .6, ease: "power2.out" }, 0);
          tl.to(r.st, { keyframes: [{ visor: .2, duration: .08 }, { visor: 1, duration: .1 }, { visor: .2, duration: .08, delay: .25 }, { visor: 1, duration: .1 }] }, .7);
          return tl;
        },
      },
    },
  };

  /* ---------- control desde la presentación ---------- */
  let maestro = gsap.timeline({ paused: true }), actual = null, lanzadas = [];
  function entrar(nombre) {
    maestro.kill();
    reiniciar();
    actual = nombre; lanzadas = [];
    const e = escenas[nombre];
    cam.x = e.foco;
    e.preparar();
    maestro = gsap.timeline({ paused: true });
    aplicarCamara();
    p4.render(0);
  }
  function iniciar() {
    const e = escenas[actual];
    if (e.inicio) maestro.add(e.inicio(), 0);
    maestro.play();
  }
  function cue(nombre) {
    const e = escenas[actual];
    if (!e || !e.cues[nombre] || lanzadas.includes(nombre)) return;
    lanzadas.push(nombre);
    maestro.add(e.cues[nombre](), Math.max(maestro.time(), Math.min(maestro.duration(), maestro.time() + 0.05)));
    maestro.play();
  }
  function estadoFinal(nombre) {
    // lleva al robot al estado final de otra escena (por ejemplo, tumbado tras la caída)
    const e = escenas[nombre], tl = gsap.timeline({ paused: true });
    tl.add(e.inicio(), 0);
    for (const c of Object.keys(e.cues)) tl.add(e.cues[c](), tl.duration());
    tl.progress(1, true);
    tl.kill();
  }
  function completarActual(lista) {
    const e = escenas[actual];
    for (const c of lista || Object.keys(e.cues)) if (!lanzadas.includes(c)) { lanzadas.push(c); maestro.add(e.cues[c](), maestro.duration()); }
    maestro.progress(1, true);
    if (actual === "meta") cam.seguir = true;
  }

  return { construir, entrar, iniciar, cue, completar: completarActual, escenas };
})();
