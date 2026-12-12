/* Diario de un caminante — motor de la presentación.
   Un mundo horizontal con paradas cada S píxeles; la cámara se desplaza y hace zoom siguiendo al robot.
   Teclas: → / espacio / AvPág avanzar · ← / RePág volver · Inicio / Fin · F pantalla completa ·
           P vista de ponente · M pausar animaciones de fondo · H ocultar la barra de progreso. */
(() => {
  "use strict";

  const S = 2000;                       // distancia entre paradas en el mundo
  const paradas = [...document.querySelectorAll(".parada")];
  const N = paradas.length;
  const MUNDO_W = (N - 1) * S + 1920;
  paradas.forEach((p, i) => { p.style.left = i * S + "px"; });

  const pasosMax = paradas.map(p => Math.max(0, ...[...p.querySelectorAll("[data-paso]")].map(e => +e.dataset.paso)));
  const titulo = i => {
    const h = paradas[i].querySelector("h2, h1");
    return h ? h.innerHTML.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim() : "Parada " + i;
  };

  if (new URLSearchParams(location.search).has("ponente")) { vistaPonente(); return; }

  /* ---------- escala del escenario ---------- */
  const esc = document.getElementById("escenario");
  function ajustar() {
    const k = Math.min(innerWidth / 1920, innerHeight / 1080);
    esc.style.transform = `scale(${k}) translate(-50%, -50%)`;
  }
  addEventListener("resize", ajustar);
  ajustar();

  /* ---------- terreno ---------- */
  const pozos = [];
  paradas.forEach((p, i) => { if (p.dataset.especial === "barranco") pozos.push([i * S + 455, i * S + 760]); });
  const sueloBase = x => 862 + 16 * Math.sin(x / 330) + 9 * Math.sin(x / 133 + 1.3) + 5 * Math.sin(x / 57 + 0.7);
  const enPozo = x => pozos.some(([a, b]) => x > a && x < b);
  const suelo = x => (enPozo(x) ? 3000 : sueloBase(x));

  // pseudoaleatorio reproducible
  let semilla = 7;
  const azar = () => { semilla = (semilla * 16807) % 2147483647; return (semilla - 1) / 2147483646; };

  const svgSuelo = document.getElementById("suelo");
  const X0 = -400, X1 = MUNDO_W + 400;
  svgSuelo.setAttribute("width", X1 - X0);
  svgSuelo.setAttribute("height", 1080);
  svgSuelo.setAttribute("viewBox", `${X0} 0 ${X1 - X0} 1080`);
  svgSuelo.style.cssText = `position:absolute; left:${X0}px; top:0; overflow:visible`;

  function perfil(dy) {
    let d = `M${X0},1200 L${X0},${sueloBase(X0) + dy}`;
    let dentro = false;
    for (let x = X0; x <= X1; x += 20) {
      const pozo = pozos.find(([a, b]) => x > a && x < b);
      if (pozo && !dentro) { d += ` L${pozo[0]},${sueloBase(pozo[0]) + dy} L${pozo[0] + 8},1200 L${pozo[1] - 8},1200 L${pozo[1]},${sueloBase(pozo[1]) + dy}`; dentro = true; }
      if (!pozo) { dentro = false; d += ` L${x},${(sueloBase(x) + dy).toFixed(1)}`; }
    }
    return d + ` L${X1},1200 Z`;
  }
  function linea(dy) {
    let d = "", pluma = false;
    for (let x = X0; x <= X1; x += 20) {
      if (enPozo(x)) { pluma = false; continue; }
      d += (pluma ? " L" : " M") + x + "," + (sueloBase(x) + dy).toFixed(1);
      pluma = true;
    }
    return d;
  }

  let matas = "";
  let grupo = [];
  for (let x = X0; x < X1; x += 38 + azar() * 40) {
    if (enPozo(x) || enPozo(x + 12)) continue;
    const y = sueloBase(x) - 4, h = 14 + azar() * 14;
    grupo.push(`<path d="M${x},${y} l-6,-${h * .8} M${x + 3},${y} l1,-${h} M${x + 6},${y} l7,-${h * .7}"/>`);
    if (grupo.length === 7) {
      matas += `<g class="mata" style="animation-delay:-${(azar() * 5).toFixed(2)}s">${grupo.join("")}</g>`;
      grupo = [];
    }
  }
  let piedras = "";
  for (let x = X0; x < X1; x += 260 + azar() * 380) {
    if (enPozo(x) || enPozo(x + 40)) continue;
    const y = sueloBase(x) + 26 + azar() * 70, r = 8 + azar() * 16;
    piedras += `<ellipse cx="${x}" cy="${y}" rx="${r * 1.5}" ry="${r}" fill="#6e5440" opacity=".55"/>`;
  }
  let postes = "";
  paradas.forEach((p, i) => {
    if (i === 0) return;
    const x = i * S - 40, y = sueloBase(x);
    postes += `<g transform="translate(${x},${y})"><rect x="-5" y="-120" width="10" height="124" fill="#6a4a32"/>
      <rect x="-46" y="-128" width="92" height="46" rx="4" fill="#9c7350" stroke="#5a3d27" stroke-width="3"/>
      <text x="0" y="-94" text-anchor="middle" font-family="Caveat" font-size="34" fill="#fbf4e2">${i < N - 1 ? i : "fin"}</text></g>`;
  });
  // marcas en el suelo (estaciones del recorte)
  let marcas = "";
  paradas.forEach((p, i) => {
    if (p.dataset.especial !== "marca") return;
    const cx = i * S + +p.dataset.robot, y = sueloBase(cx) + 6;
    marcas += `<g class="marca-suelo"><ellipse cx="${cx}" cy="${y}" rx="190" ry="20" fill="rgba(232,116,59,.10)" stroke="#d9534f" stroke-width="4" stroke-dasharray="14 12"/>
      <line x1="${cx + 190}" y1="${y - 26}" x2="${cx + 190}" y2="${y + 22}" stroke="#d9534f" stroke-width="5"/>
      <line x1="${cx - 190}" y1="${y - 26}" x2="${cx - 190}" y2="${y + 22}" stroke="#d9534f" stroke-width="5"/>
      <text x="${cx + 204}" y="${y - 30}" font-family="Caveat" font-size="34" fill="#a33b2f">marca (ε)</text></g>`;
  });

  svgSuelo.innerHTML = `
    <path d="${perfil(0)}" fill="#8a6a4c"/>
    <path d="${perfil(46)}" fill="#7a5c41"/>
    <path d="${perfil(120)}" fill="#6b4f37"/>
    ${piedras}
    <path d="${linea(2)}" fill="none" stroke="#6e9b4c" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${linea(-3)}" fill="none" stroke="#86b45e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <g stroke="#6e9b4c" stroke-width="3" stroke-linecap="round" fill="none">${matas}</g>
    ${postes}${marcas}`;

  /* ---------- fondo: colinas, nubes, pájaros ---------- */
  function colinas(id, f, base, amp, color, opacidad) {
    const w = Math.ceil(MUNDO_W * f + 2600);
    let d = `M0,1080 L0,${base}`;
    for (let x = 0; x <= w; x += 40) d += ` L${x},${(base - amp * (0.55 + 0.45 * Math.sin(x / 410 + f * 9)) * (0.6 + 0.4 * Math.sin(x / 1270 + 2))).toFixed(1)}`;
    d += ` L${w},1080 Z`;
    const capa = document.getElementById(id);
    capa.innerHTML = `<svg width="${w}" height="1080"><path d="${d}" fill="${color}" opacity="${opacidad}"/></svg>`;
    return capa;
  }
  const capaLejos = colinas("colinas-lejos", 0.25, 760, 210, "#a9c3bf", 0.75);
  const capaCerca = colinas("colinas-cerca", 0.5, 840, 160, "#8fb58e", 0.85);

  const capaNubes = document.getElementById("nubes");
  let nubes = "";
  for (let k = 0; k < 9; k++) {
    const x = k * 520 + azar() * 200, y = 70 + azar() * 260, s = 0.7 + azar() * 0.8, dur = 150 + azar() * 120;
    nubes += `<svg class="nube" width="${260 * s}" height="${110 * s}" viewBox="0 0 260 110" style="left:${x}px; top:${y}px; animation-duration:${dur}s; animation-delay:-${(azar() * dur).toFixed(0)}s">
      <ellipse cx="80" cy="70" rx="70" ry="34" fill="#fff"/><ellipse cx="140" cy="52" rx="62" ry="44" fill="#fff"/><ellipse cx="195" cy="72" rx="58" ry="30" fill="#fff"/></svg>`;
  }
  nubes += `<svg class="pajaros" width="120" height="50" viewBox="0 0 120 50" style="left:0; top:210px"><g fill="none" stroke="#3b3f4e" stroke-width="3" stroke-linecap="round">
      <path d="M10,20 q8,-10 16,0 q8,-10 16,0"/><path d="M50,8 q7,-9 14,0 q7,-9 14,0"/><path d="M80,30 q6,-8 12,0 q6,-8 12,0"/></g></svg>`;
  capaNubes.innerHTML = nubes;
  capaNubes.style.width = "4800px";

  /* ---------- cielo según el avance ---------- */
  const cielo = document.getElementById("cielo"), sol = document.getElementById("sol");
  const tonos = [
    [0.00, "#f3c9b5", "#fbe9d6", "#fff1d6"],
    [0.25, "#b9dcf0", "#eef6fa", "#fffbe6"],
    [0.60, "#a9d1ee", "#f2f7f2", "#fffbe6"],
    [0.85, "#c7c8ea", "#fbe3c8", "#ffe2b0"],
    [1.00, "#c9b6dd", "#f8d3b0", "#ffcf9a"],
  ];
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mezcla = (a, b, t) => "rgb(" + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t)).join(",") + ")";
  function pintarCielo(p) {
    let i = 0;
    while (i < tonos.length - 2 && p > tonos[i + 1][0]) i++;
    const [p0, a0, b0, s0] = tonos[i], [p1, a1, b1, s1] = tonos[i + 1];
    const t = Math.min(1, Math.max(0, (p - p0) / (p1 - p0)));
    cielo.style.setProperty("--cielo-a", mezcla(a0, a1, t));
    cielo.style.setProperty("--cielo-b", mezcla(b0, b1, t));
    sol.style.background = mezcla(s0, s1, t);
    sol.style.left = (230 + 1420 * p) + "px";
    sol.style.top = (120 + 420 * (1 - Math.sin(Math.PI * Math.min(1, p * 0.95 + 0.04)))) + "px";
  }

  /* ---------- robot ---------- */
  const svgRobot = document.getElementById("robot");
  const pierna = c => `<g class="muslo"><rect x="-10" y="-16" width="20" height="84" rx="9" fill="${c}" stroke="#2d2a32" stroke-width="4"/>
      <g class="tibia"><rect x="-8" y="-6" width="16" height="74" rx="8" fill="${c}" stroke="#2d2a32" stroke-width="4"/>
      <rect x="-13" y="62" width="30" height="12" rx="6" fill="#2d2a32"/></g></g>`;
  svgRobot.innerHTML = `
    <ellipse id="rb-sombra" rx="72" ry="9" fill="rgba(45,32,20,.22)"/>
    <g id="rb-lidar" stroke="#2fb592" stroke-width="2.2" stroke-linecap="round"></g>
    <g id="rb">
      <g id="rb-pb">${pierna("#b9521f")}</g>
      <g id="rb-cuerpo">
        <line x1="-30" y1="-76" x2="-38" y2="-104" stroke="#2d2a32" stroke-width="4" stroke-linecap="round"/><circle cx="-38" cy="-106" r="6" fill="#f2b134" stroke="#2d2a32" stroke-width="3"/>
        <polygon points="-78,-14 -78,-50 -22,-80 58,-74 80,-44 80,-14" fill="#e8743b" stroke="#2d2a32" stroke-width="4" stroke-linejoin="round"/>
        <rect x="-62" y="-36" width="96" height="10" rx="5" fill="#2d2a32" opacity=".18"/>
        <rect x="26" y="-66" width="40" height="24" rx="12" fill="#2d2a32"/><circle cx="52" cy="-54" r="6" fill="#5fd4b4"/>
      </g>
      <g id="rb-pa">${pierna("#f08a52")}</g>
    </g>`;
  const rb = document.getElementById("rb"), rbCuerpo = document.getElementById("rb-cuerpo");
  const sombra = document.getElementById("rb-sombra"), lidar = document.getElementById("rb-lidar");
  const piernas = ["rb-pa", "rb-pb"].map(id => {
    const g = document.getElementById(id);
    return { muslo: g.querySelector(".muslo"), tibia: g.querySelector(".tibia") };
  });
  for (let k = 0; k < 10; k++) lidar.insertAdjacentHTML("beforeend", "<line/>");
  const rayos = [...lidar.children];
  const L1 = 62, L2 = 74;

  const ancla = i => i * S + +(paradas[i].dataset.robot || 400);
  const robot = { x: ancla(0), fase: 0, andando: false, estado: "normal", t0: 0, opacidad: 1, rot: 0, dy: 0 };

  function geometriaPiernas(t) {
    const g = [];
    for (let k = 0; k < 2; k++) {
      let a1, a2;
      if (robot.andando) {
        const p = robot.fase + k * Math.PI;
        a1 = -0.5 * Math.sin(p);
        a2 = 0.85 * Math.pow(Math.max(0, Math.cos(p)), 1.4);
      } else {
        a1 = k ? 0.2 : -0.17;
        a2 = k ? 0.12 : 0.08;
      }
      if (robot.estado === "cayendo") { a1 = -0.6 + 0.3 * k; a2 = 0.9; }
      const kx = -Math.sin(a1) * L1, ky = Math.cos(a1) * L1;
      const px = kx - Math.sin(a1 + a2) * L2, py = ky + Math.cos(a1 + a2) * L2;
      g.push({ a1, a2, px, py });
    }
    return g;
  }

  function dibujarRobot(t) {
    const g = geometriaPiernas(t);
    let x = robot.x, y, rot = 0;
    const apoyo = Math.max(g[0].py, g[1].py);
    y = suelo(x) - apoyo - 2;
    if (robot.estado === "cayendo") {
      const s = Math.min(1.6, (t - robot.t0) / 1000);
      const borde = pozos.find(([a, b]) => robot.x0 < b + 10 && robot.x0 > a - 200);
      x = robot.x0 + 90 * Math.min(1, s * 1.6);
      y = sueloBase(borde ? borde[0] : x) - apoyo + 900 * s * s;
      rot = Math.min(80, 110 * s);
    } else if (robot.estado === "oculto") {
      y = 3000;
    } else if (robot.estado === "llegando") {
      const s = Math.min(1, (t - robot.t0) / 900);
      const caida = 1 - s;
      robot.dy = -420 * caida * caida;
      if (s >= 1) { robot.estado = "normal"; robot.dy = 0; }
      y += robot.dy;
    }
    if (!robot.andando && robot.estado === "normal" && !quieto) {
      rbCuerpo.setAttribute("transform", `translate(0,${(Math.sin(t / 650) * 2).toFixed(2)})`);
    } else rbCuerpo.removeAttribute("transform");
    if (robot.andando) rot = -3;

    g.forEach((p, k) => {
      piernas[k].muslo.setAttribute("transform", `rotate(${(p.a1 * 57.3).toFixed(2)})`);
      piernas[k].tibia.setAttribute("transform", `translate(0,${L1}) rotate(${(p.a2 * 57.3).toFixed(2)})`);
    });
    rb.setAttribute("transform", `translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rot})`);
    rb.style.opacity = robot.opacidad;

    const visible = robot.estado === "normal" || robot.estado === "llegando";
    const sueloAqui = sueloBase(x);
    const altura = sueloAqui - (y + apoyo);
    sombra.setAttribute("cx", x.toFixed(1));
    sombra.setAttribute("cy", (sueloAqui + 2).toFixed(1));
    sombra.setAttribute("rx", Math.max(10, 72 - altura * 0.08).toFixed(1));
    sombra.style.opacity = visible && !enPozo(x) ? robot.opacidad : 0;

    // lidar: diez rayos hacia delante y abajo que se cortan con el suelo
    if (visible && robot.estado === "normal") {
      const ox = x + 54, oy = y - 54 + (robot.andando ? 0 : Math.sin(t / 650) * 2);
      const barrido = quieto ? -1 : Math.floor(t / 140) % 14;
      rayos.forEach((l, k) => {
        const ang = (8 + k * 6.6) * Math.PI / 180;
        let ex = ox, ey = oy;
        for (let d = 0; d < 560; d += 10) {
          ex = ox + Math.cos(ang) * d; ey = oy + Math.sin(ang) * d;
          if (ey >= suelo(ex)) break;
        }
        l.setAttribute("x1", ox.toFixed(1)); l.setAttribute("y1", oy.toFixed(1));
        l.setAttribute("x2", ex.toFixed(1)); l.setAttribute("y2", ey.toFixed(1));
        l.setAttribute("stroke-opacity", k === barrido ? 0.75 : 0.22);
      });
      lidar.style.opacity = robot.opacidad;
    } else lidar.style.opacity = 0;
  }

  /* ---------- cámara ---------- */
  const mundo = document.getElementById("mundo");
  const cam = { x: 960, y: 540, z: 1 };
  let tween = null;   // { t0, dur, de:{x,y,z}, a:{x,y,z}, rx0, rx1, andar, alAcabar }
  const suave = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  function camPara(i, k) {
    const p = paradas[i];
    const v = (p.getAttribute("data-cam-" + k) || p.getAttribute("data-cam") || "0,0,1").split(",").map(Number);
    return { x: i * S + 960 + v[0], y: 540 + v[1], z: v[2] };
  }

  function aplicarCamara() {
    mundo.style.transform = `translate(${(960 - cam.x * cam.z).toFixed(2)}px, ${(540 - cam.y * cam.z).toFixed(2)}px) scale(${cam.z.toFixed(4)})`;
    const ox = cam.x - 960;
    capaLejos.style.transform = `translateX(${(-ox * 0.25).toFixed(1)}px)`;
    capaCerca.style.transform = `translateX(${(-ox * 0.5).toFixed(1)}px)`;
    capaNubes.style.transform = `translateX(${(-ox * 0.08).toFixed(1)}px)`;
    pintarCielo(Math.min(1, Math.max(0, ox / ((N - 1) * S))));
  }

  /* ---------- bucle ---------- */
  let quieto = false;
  function cuadro(t) {
    if (tween) {
      const u = Math.min(1, (t - tween.t0) / tween.dur), e = suave(u);
      cam.x = tween.de.x + (tween.a.x - tween.de.x) * e;
      cam.y = tween.de.y + (tween.a.y - tween.de.y) * e;
      cam.z = tween.de.z + (tween.a.z - tween.de.z) * e - (tween.lejos ? 0.08 * Math.sin(Math.PI * e) : 0);
      if (tween.andar) {
        const nx = tween.rx0 + (tween.rx1 - tween.rx0) * e;
        robot.fase += Math.abs(nx - robot.x) / 420 * 2 * Math.PI;
        robot.x = nx;
        robot.andando = u < 1;
      }
      if (u >= 1) { const f = tween.alAcabar; tween = null; robot.andando = false; if (f) f(t); }
    }
    aplicarCamara();
    dibujarRobot(t);
    requestAnimationFrame(cuadro);
  }

  /* ---------- pasos y navegación ---------- */
  let cur = 0, paso = 0;

  function aplicarPasos() {
    paradas.forEach((p, i) => {
      const k = i < cur ? pasosMax[i] : i > cur ? 0 : paso;
      p.querySelectorAll("[data-paso]").forEach(el => {
        const desde = +el.dataset.paso, hasta = el.dataset.hasta !== undefined ? +el.dataset.hasta : Infinity;
        el.classList.toggle("visible", k >= desde && k <= hasta);
      });
    });
  }

  function moverCamara(i, k, dur, extra = {}) {
    tween = Object.assign({ t0: performance.now(), dur, de: { ...cam }, a: camPara(i, k) }, extra);
  }

  function irA(n, k, instantaneo = false) {
    n = Math.max(0, Math.min(N - 1, n));
    k = Math.max(0, Math.min(pasosMax[n], k));
    const antes = cur, pasoAntes = paso;
    cur = n; paso = k;
    aplicarPasos();
    const esp = paradas[n].dataset.especial;

    if (instantaneo) {
      tween = null;
      Object.assign(cam, camPara(n, k));
      robot.x = ancla(n); robot.opacidad = 1;
      robot.estado = esp === "barranco" && k >= 1 ? "oculto" : "normal";
    } else if (n !== antes) {
      const adelante = n === antes + 1;
      const desdeBarranco = paradas[antes].dataset.especial === "barranco";
      const lejos = Math.abs(n - antes) >= 1;
      if (adelante && !desdeBarranco && robot.estado === "normal") {
        moverCamara(n, k, 2100, { lejos, andar: true, rx0: robot.x, rx1: ancla(n) });
      } else if (adelante && desdeBarranco) {
        robot.estado = "oculto";
        moverCamara(n, k, 2100, { lejos, alAcabar: t => { robot.x = ancla(n); robot.estado = "llegando"; robot.t0 = t; robot.opacidad = 1; } });
      } else {
        // hacia atrás o salto: el robot desaparece y reaparece en su sitio
        robot.opacidad = 0;
        const final = esp === "barranco" && k >= 1 ? "oculto" : "normal";
        moverCamara(n, k, Math.min(2100, 900 + 300 * Math.abs(n - antes)), { lejos, alAcabar: () => { robot.x = ancla(n); robot.estado = final; robot.opacidad = 1; } });
      }
    } else {
      moverCamara(n, k, 1100);
      if (esp === "barranco") {
        if (k >= 1 && pasoAntes === 0 && robot.estado === "normal") {
          robot.estado = "cayendo"; robot.t0 = performance.now(); robot.x0 = robot.x;
          setTimeout(() => { if (robot.estado === "cayendo") robot.estado = "oculto"; }, 1700);
        } else if (k === 0) {
          robot.estado = "normal"; robot.x = ancla(n); robot.opacidad = 1;
        }
      }
    }
    actualizarProgreso();
    history.replaceState(null, "", "#" + n + (k ? "." + k : ""));
    emitir();
  }

  const siguiente = () => (paso < pasosMax[cur] ? irA(cur, paso + 1) : irA(cur + 1, 0));
  const anterior = () => (paso > 0 ? irA(cur, paso - 1) : cur > 0 && irA(cur - 1, pasosMax[cur - 1]));

  /* ---------- barra de progreso ---------- */
  const barra = document.getElementById("progreso");
  barra.innerHTML = paradas.map(() => "<i></i>").join("");
  function actualizarProgreso() {
    [...barra.children].forEach((d, i) => { d.className = i < cur ? "hecho" : i === cur ? "aqui" : ""; });
  }

  /* ---------- teclado ---------- */
  addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key;
    if (["ArrowRight", "PageDown", " ", "Enter", "ArrowDown"].includes(k)) { e.preventDefault(); siguiente(); }
    else if (["ArrowLeft", "PageUp", "Backspace", "ArrowUp"].includes(k)) { e.preventDefault(); anterior(); }
    else if (k === "Home") irA(0, 0);
    else if (k === "End") irA(N - 1, 0);
    else if (k === "f" || k === "F") { if (!document.fullscreenElement) document.documentElement.requestFullscreen?.(); else document.exitFullscreen?.(); }
    else if (k === "m" || k === "M") { quieto = !quieto; document.body.classList.toggle("quieto", quieto); }
    else if (k === "h" || k === "H") document.body.classList.toggle("sin-progreso");
    else if (k === "p" || k === "P") abrirPonente();
  });
  setTimeout(() => { const a = document.getElementById("ayuda"); if (a) a.style.opacity = 0; }, 7000);

  /* ---------- huecos para nuestros datos ---------- */
  document.querySelectorAll(".hueco[data-media]").forEach(f => {
    const src = f.dataset.media;
    if (f.dataset.tipo === "video" || /\.(mp4|webm)$/i.test(src)) {
      const v = document.createElement("video");
      Object.assign(v, { muted: true, loop: true, autoplay: true, playsInline: true, src });
      v.addEventListener("loadeddata", () => { f.classList.add("cargado"); f.appendChild(v); v.play().catch(() => {}); });
    } else {
      const img = new Image();
      img.alt = f.querySelector(".desc")?.textContent || "";
      img.onload = () => { f.classList.add("cargado"); f.appendChild(img); };
      img.src = src;
    }
  });

  /* ---------- vista de ponente ---------- */
  let ventana = null;
  function abrirPonente() {
    ventana = window.open(location.pathname + "?ponente", "ponente-ppo", "width=1150,height=780");
  }
  function emitir() {
    if (ventana && !ventana.closed) ventana.postMessage({ ppo: "estado", cur, paso }, "*");
  }
  addEventListener("message", e => {
    if (!ventana || e.source !== ventana || !e.data || !e.data.ppo) return;
    const d = e.data;
    if (d.ppo === "sig") siguiente();
    else if (d.ppo === "ant") anterior();
    else if (d.ppo === "ir") irA(+d.n || 0, 0);
    else if (d.ppo === "hola") emitir();
  });

  /* ---------- arranque ---------- */
  const [h0, h1] = (location.hash.slice(1) || "0").split(".").map(Number);
  irA(isNaN(h0) ? 0 : h0, isNaN(h1) ? 0 : h1, true);
  requestAnimationFrame(cuadro);

  /* ================= vista de ponente (misma página con ?ponente) ================= */
  function vistaPonente() {
    document.body.className = "ponente";
    document.getElementById("escenario").remove();
    const notas = paradas.map(p => (p.querySelector(".notas")?.textContent || "").trim());
    const titulos = paradas.map((_, i) => titulo(i));
    const pasosM = pasosMax;
    document.body.insertAdjacentHTML("beforeend", `
      <div id="ponente">
        <div><h1 id="pt"></h1><p class="sub" id="ps"></p><div class="nota" id="pn"></div></div>
        <div class="lado">
          <div class="caja"><p class="k">Tiempo</p><p class="reloj" id="pr">00:00</p></div>
          <div class="caja"><p class="k">Siguiente</p><p class="v" id="psig"></p></div>
          <div class="botones"><button id="pb-ant">← Anterior</button><button id="pb-sig">Siguiente →</button></div>
          <button id="pb-reloj">Reiniciar tiempo</button>
          <div class="caja"><p class="k">Teclas en esta ventana</p><p class="v" style="font-size:16px">→ / espacio avanza · ← vuelve. Las órdenes se envían a la presentación.</p></div>
        </div>
      </div>`);
    const madre = window.opener;
    const enviar = m => madre && !madre.closed && madre.postMessage(Object.assign({ ppo: m.ppo }, m), "*");
    let inicio = null;
    function pintar(c, k) {
      document.getElementById("pt").textContent = titulos[c];
      document.getElementById("ps").textContent = `Parada ${c} de ${N - 1} · paso ${k} de ${pasosM[c]}`;
      document.getElementById("pn").textContent = notas[c];
      document.getElementById("psig").textContent = k < pasosM[c] ? "Paso " + (k + 1) + " de esta parada" : c < N - 1 ? titulos[c + 1] : "Fin";
    }
    addEventListener("message", e => {
      if (e.source !== madre || !e.data || e.data.ppo !== "estado") return;
      if (inicio === null && (e.data.cur > 0 || e.data.paso > 0)) inicio = Date.now();
      pintar(e.data.cur, e.data.paso);
    });
    addEventListener("keydown", e => {
      if (["ArrowRight", "PageDown", " ", "Enter"].includes(e.key)) { e.preventDefault(); enviar({ ppo: "sig" }); }
      if (["ArrowLeft", "PageUp", "Backspace"].includes(e.key)) { e.preventDefault(); enviar({ ppo: "ant" }); }
    });
    document.getElementById("pb-sig").onclick = () => enviar({ ppo: "sig" });
    document.getElementById("pb-ant").onclick = () => enviar({ ppo: "ant" });
    document.getElementById("pb-reloj").onclick = () => { inicio = Date.now(); };
    setInterval(() => {
      const s = inicio ? Math.floor((Date.now() - inicio) / 1000) : 0;
      document.getElementById("pr").textContent = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
    }, 500);
    pintar(0, 0);
    enviar({ ppo: "hola" });
  }
})();
