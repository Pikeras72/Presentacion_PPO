/* Diario de un caminante — navegación, escritura a mano, terminal y vista de ponente.
   Teclas: → / espacio / AvPág avanzar (si algo se está escribiendo, lo completa) · ← / RePág volver ·
           A / B responder la consulta · F pantalla completa · P vista de ponente · M pausar efectos · H ocultar progreso. */
(() => {
  "use strict";
  const escenas = [...document.querySelectorAll(".escena")];
  const N = escenas.length;
  const tipo = i => escenas[i].dataset.tipo;
  const pasosMax = escenas.map(s => Math.max(0, ...[...s.querySelectorAll("[data-paso]")].map(b => +b.dataset.paso)));
  const titulo = i => {
    const s = escenas[i];
    if (tipo(i) === "diario") return (s.querySelector(".dia")?.textContent || "") + " · " + (s.querySelector("h2")?.textContent || "");
    return s.dataset.titulo || "Arranque";
  };
  const notas = i => (escenas[i].querySelector(".notas")?.textContent || "").trim();

  if (new URLSearchParams(location.search).has("ponente")) { vistaPonente(); return; }

  /* ---------- escala ---------- */
  const esc = document.getElementById("escenario");
  const ajustar = () => { const k = Math.min(innerWidth / 1920, innerHeight / 1080); esc.style.transform = `scale(${k}) translate(-50%, -50%)`; };
  addEventListener("resize", ajustar); ajustar();

  const crt = document.getElementById("crt"), term = document.getElementById("term");
  const encendido = crt.querySelector(".encendido"), destello = crt.querySelector(".destello");
  const pagina = document.querySelector("#pagina .contenido");
  const negro = document.getElementById("negro");

  /* ---------- borde rasgado del pergamino ---------- */
  (function bordeRasgado() {
    let s = 5; const az = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    const pts = [], w = 740, h = 1020, m = 18;
    for (let x = m; x <= w - m; x += 18) pts.push([x, m + az() * 16 - (x % 90 < 18 ? 8 : 0)]);
    for (let y = m; y <= h - m; y += 22) pts.push([w - m + (az() - 0.5) * 18, y]);
    for (let x = w - m; x >= m; x -= 16) pts.push([x, h - m - az() * 22 + (x % 130 < 16 ? 10 : 0)]);
    for (let y = h - m; y >= m; y -= 24) pts.push([m + (az() - 0.5) * 14, y]);
    const d = "M" + pts.map(p => p.map(v => v.toFixed(1)).join(" ")).join(" L") + " Z";
    document.getElementById("borde-pagina").setAttribute("d", d);
    document.getElementById("sombra-borde").setAttribute("d", d);
  })();

  /* ---------- máquina de escribir de la terminal ---------- */
  const cursor = document.createElement("span"); cursor.className = "cursor";
  function teclear(raiz, cps = 95) {
    const eventos = [];
    (function recorrer(n) {
      for (const h of [...n.childNodes]) {
        if (h.nodeType === 3) {
          if (!h.textContent.trim()) continue;
          eventos.push({ t: "txt", n: h, s: h.textContent, i: 0 }); h.textContent = "";
        } else if (h.nodeType === 1) {
          if (h.hidden) continue;
          if (h.matches("svg, .hueco, .ops")) { h.classList.add("mostrar"); eventos.push({ t: "ver", el: h }); }
          else recorrer(h);
        }
      }
    })(raiz);
    let k = 0, acumulado = 0, ultimo = performance.now(), espera = 0, vivo = true;
    const ctl = { activo: true, fin, alTerminar: null };
    function ver(el, inmediato) {
      el.classList.add("v");
      el.querySelectorAll?.(".trazo").forEach(p => {
        const L = p.getTotalLength ? p.getTotalLength() : 0;
        if (!L) return;
        if (inmediato) gsap.set(p, { strokeDasharray: "none" });
        else gsap.fromTo(p, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut", onComplete: () => gsap.set(p, { strokeDasharray: "none" }) });
      });
      if (el.matches(".hueco")) cargarMedia(el);
    }
    function paso(ahora) {
      if (!vivo) return;
      const dt = ahora - ultimo; ultimo = ahora;
      if (espera > 0) { espera -= dt; requestAnimationFrame(paso); return; }
      acumulado += dt * cps / 1000;
      while (k < eventos.length && acumulado >= 1) {
        const e = eventos[k];
        if (e.t === "ver") { ver(e.el); e.el.after(cursor); k++; espera = 250; acumulado = 0; break; }
        const n = Math.min(Math.floor(acumulado), e.s.length - e.i);
        e.i += n; acumulado -= n;
        e.n.textContent = e.s.slice(0, e.i);
        e.n.after(cursor);
        if (e.i >= e.s.length) { k++; espera = 55; acumulado = 0; break; }
      }
      if (k >= eventos.length) return terminar();
      requestAnimationFrame(paso);
    }
    function terminar() {
      vivo = false; ctl.activo = false;
      raiz.appendChild(cursor);
      if (ctl.alTerminar) ctl.alTerminar();
    }
    function fin() {
      if (!vivo) return;
      for (; k < eventos.length; k++) {
        const e = eventos[k];
        if (e.t === "txt") e.n.textContent = e.s; else ver(e.el, true);
      }
      terminar();
    }
    if (!eventos.length) { ctl.activo = false; vivo = false; return ctl; }
    requestAnimationFrame(paso);
    return ctl;
  }

  /* ---------- escritura a mano del diario ---------- */
  function escribirDiario(cont, op) {
    const cola = [];
    const envolver = (nodo, enTitulo) => {
      for (const h of [...nodo.childNodes]) {
        if (h.nodeType === 3) {
          if (!h.textContent.trim() && h.textContent.includes("\n")) continue;
          const f = document.createDocumentFragment();
          for (const ch of h.textContent.replace(/\s+/g, " ")) {
            const sp = document.createElement("span"); sp.className = "c"; sp.textContent = ch; f.append(sp);
            cola.push({ t: "c", el: sp, ch, titulo: enTitulo });
          }
          h.replaceWith(f);
        } else if (h.nodeType === 1) {
          if (h.matches("i[data-cue]")) { cola.push({ t: "cue", nombre: h.dataset.cue, pausa: +(h.dataset.pausa || 350) }); continue; }
          envolver(h, enTitulo);
          if (h.tagName === "S") cola.push({ t: "tachar", el: h });
          if (["P", "LI"].includes(h.tagName)) cola.push({ t: "pausa", ms: 300 });
        }
      }
    };
    const dia = cont.querySelector(".dia"), h2 = cont.querySelector("h2"), sub = cont.querySelector(".subrayado path"), cuerpo = cont.querySelector(".cuerpo");
    envolver(h2, true);
    cola.push({ t: "subrayar" });
    cola.push({ t: "pausa", ms: 350 });
    envolver(cuerpo, false);
    const L = sub.getTotalLength();
    gsap.set(sub, { strokeDasharray: L, strokeDashoffset: L });
    gsap.set(dia, { opacity: 0 });

    let k = 0, vivo = true, temporizador = null;
    const ctl = { activo: true, fin };
    gsap.to(dia, { opacity: 1, duration: .5 });
    const siguiente = () => {
      if (!vivo) return;
      if (k >= cola.length) { vivo = false; ctl.activo = false; return; }
      const e = cola[k++];
      let ms = 0;
      if (e.t === "c") {
        e.el.classList.add("v");
        const base = e.titulo ? 34 : 27;
        ms = base + (Math.random() - 0.5) * 22;
        if (",;:".includes(e.ch)) ms += 140;
        if (".!?…".includes(e.ch)) ms += 260;
      } else if (e.t === "cue") { op.cue(e.nombre); ms = e.pausa; }
      else if (e.t === "tachar") { setTimeout(() => e.el.classList.add("tachado"), 120); ms = 420; }
      else if (e.t === "subrayar") { gsap.to(sub, { strokeDashoffset: 0, duration: .5, ease: "power2.out" }); ms = 300; }
      else if (e.t === "pausa") ms = e.ms;
      temporizador = setTimeout(siguiente, ms);
    };
    function fin() {
      if (!vivo) return;
      vivo = false; ctl.activo = false; clearTimeout(temporizador);
      const pendientes = [];
      for (; k < cola.length; k++) {
        const e = cola[k];
        if (e.t === "c") e.el.classList.add("v");
        else if (e.t === "tachar") e.el.classList.add("tachado");
        else if (e.t === "cue") pendientes.push(e.nombre);
      }
      gsap.killTweensOf([sub, dia]); gsap.set(sub, { strokeDashoffset: 0 }); gsap.set(dia, { opacity: 1 });
      op.completar(pendientes);
    }
    temporizador = setTimeout(siguiente, op.retraso || 500);
    return ctl;
  }

  /* ---------- medios de los huecos ---------- */
  function cargarMedia(f) {
    if (f.dataset.cargando) return;
    f.dataset.cargando = 1;
    const src = f.dataset.media;
    if (!src) return;
    if (f.dataset.tipo === "video" || /\.(mp4|webm)$/i.test(src)) {
      const v = document.createElement("video");
      Object.assign(v, { muted: true, loop: true, autoplay: true, playsInline: true, src });
      v.addEventListener("loadeddata", () => { f.classList.add("cargado"); f.appendChild(v); v.play().catch(() => {}); });
    } else {
      const img = new Image();
      img.onload = () => { f.classList.add("cargado"); f.appendChild(img); };
      img.src = src;
    }
  }

  /* ---------- transiciones de la terminal ---------- */
  function encenderCRT(instantaneo) {
    crt.classList.add("activa"); document.body.classList.add("en-terminal");
    gsap.killTweensOf([crt, encendido, destello]);
    if (instantaneo) { gsap.set(crt, { opacity: 1 }); gsap.set(encendido, { scaleX: 1, scaleY: 1, filter: "brightness(1)" }); return gsap.timeline(); }
    const tl = gsap.timeline();
    tl.set(encendido, { scaleX: 0.02, scaleY: 0.004, filter: "brightness(4)" });
    tl.fromTo(crt, { opacity: 0 }, { opacity: 1, duration: .3 });
    tl.to(encendido, { scaleX: 1, duration: .2, ease: "power2.out" });
    tl.to(encendido, { scaleY: 1, duration: .28, ease: "power3.out" });
    tl.fromTo(destello, { opacity: .5 }, { opacity: 0, duration: .5 }, "<");
    tl.to(encendido, { filter: "brightness(1)", duration: .45 }, "<");
    return tl;
  }
  function apagarCRT(alAcabar) {
    gsap.killTweensOf([crt, encendido, destello]);
    const tl = gsap.timeline({ onComplete: () => { crt.classList.remove("activa"); document.body.classList.remove("en-terminal"); gsap.set(crt, { opacity: 1 }); alAcabar && alAcabar(); } });
    tl.to(encendido, { scaleY: 0.006, filter: "brightness(3)", duration: .22, ease: "power2.in" });
    tl.to(encendido, { scaleX: 0, duration: .16, ease: "power2.in" });
    tl.fromTo(destello, { opacity: .35 }, { opacity: 0, duration: .25 }, "<");
    tl.to(crt, { opacity: 0, duration: .5, ease: "power1.out" }, "+=.05");
    return tl;
  }
  function interferencia(alMedio) {
    const tl = gsap.timeline();
    tl.to(encendido, { skewX: 10, x: -30, opacity: .3, filter: "brightness(2)", duration: .07 });
    tl.to(encendido, { skewX: -6, x: 20, opacity: .1, duration: .07 });
    tl.call(alMedio);
    tl.to(encendido, { skewX: 0, x: 0, opacity: 1, filter: "brightness(1)", duration: .12 });
    return tl;
  }

  /* ---------- montar cada tipo de escena ---------- */
  let cur = -1, paso = 0, ocupado = false;

  function montarTerminal(i, k, instantaneo) {
    const s = escenas[i];
    const tit = s.dataset.titulo;
    term.innerHTML = `<div class="cab"><span>LAB. DE LOCOMOCIÓN 7 · TERMINAL DE REGISTRO</span><span>SUJETO P-4</span></div>`
      + (tit ? `<h3>${tit}</h3>` : "")
      + [...s.children].filter(c => !c.matches(".notas")).map(c => c.outerHTML).join("");
    visibilidadBloques(k);
    if (instantaneo) {
      term.querySelectorAll(".hueco").forEach(cargarMedia);
      term.appendChild(cursor);
      escritorGrupo = null;
      return;
    }
    // la cabecera y el título se teclean, después los bloques del paso actual
    const nuevos = [term.querySelector("h3"), ...term.querySelectorAll(`[data-paso="${k}"]`)].filter(Boolean);
    escribirBloques(nuevos);
  }
  function visibilidadBloques(k) {
    term.querySelectorAll("[data-paso]").forEach(b => {
      const hasta = b.dataset.hasta !== undefined ? +b.dataset.hasta : Infinity;
      b.classList.toggle("oculto", !(+b.dataset.paso <= k && k <= hasta));
    });
  }
  function escribirBloques(bloques) {
    // teclea varios bloques seguidos; los que esperan turno quedan ocultos hasta entonces
    const cola = [...bloques];
    cola.forEach(b => { b.style.visibility = "hidden"; });
    let actual = null;
    const ultimo = bloques[bloques.length - 1];
    const uno = () => {
      const b = cola.shift();
      if (!b) { actual = null; if (ultimo) ultimo.appendChild(cursor); return; }
      b.style.visibility = "";
      actual = teclear(b, b.matches("h3") ? 70 : 95);
      actual.alTerminar = uno;
      if (!actual.activo) uno();
    };
    escritorGrupo = {
      get activo() { return !!(actual && actual.activo) || cola.length > 0; },
      fin() {
        if (actual) actual.fin();
        while (cola.length) { const b = cola.shift(); b.style.visibility = ""; teclear(b).fin(); }
        actual = null;
        if (ultimo) ultimo.appendChild(cursor);
      },
    };
    uno();
  }
  let escritorGrupo = null;

  function montarDiario(i, instantaneo) {
    const s = escenas[i];
    Lab.entrar(s.dataset.anim);
    pagina.innerHTML = "";
    const clon = s.cloneNode(true);
    clon.querySelector(".notas")?.remove();
    const dia = clon.querySelector(".dia"), h2 = clon.querySelector("h2"), cuerpo = clon.querySelector(".cuerpo");
    pagina.append(dia, h2);
    pagina.insertAdjacentHTML("beforeend", `<svg class="subrayado" viewBox="0 0 590 24" preserveAspectRatio="none"><path d="M4 14 C 90 4, 190 22, 300 12 S 500 6, 586 15"/></svg>`);
    pagina.append(cuerpo);
    gsap.fromTo("#pagina", { x: 60, opacity: 0, rotation: 3 }, { x: 0, opacity: 1, rotation: 1.2, duration: instantaneo ? 0 : .7, ease: "power3.out" });
    const op = { cue: n => Lab.cue(n), completar: lista => Lab.completar(lista), retraso: 700 };
    if (instantaneo) {
      Lab.iniciar();
      const e = escribirDiario(pagina, op); e.fin();
      escritorGrupo = null;
      return;
    }
    Lab.iniciar();
    escritorGrupo = escribirDiario(pagina, op);
  }

  /* ---------- navegación ---------- */
  function irA(n, k = 0, instantaneo = false) {
    if (n < 0 || n >= N) return;
    const antes = cur;
    const deTerminal = antes >= 0 && tipo(antes) === "terminal";
    cur = n; paso = Math.min(k, pasosMax[n]);
    if (escritorGrupo && escritorGrupo.activo) escritorGrupo.fin();
    escritorGrupo = null;
    actualizar();

    if (tipo(n) === "terminal") {
      if (instantaneo || antes < 0 && n > 0) { encenderCRT(true); montarTerminal(n, paso, true); return; }
      if (deTerminal) { ocupado = true; interferencia(() => { montarTerminal(n, paso, false); ocupado = false; }); return; }
      term.innerHTML = "";
      ocupado = true;
      encenderCRT(false).call(() => { montarTerminal(n, paso, false); ocupado = false; });
    } else {
      if (instantaneo) { crt.classList.remove("activa"); document.body.classList.remove("en-terminal"); montarDiario(n, true); return; }
      if (deTerminal) {
        ocupado = true;
        Lab.entrar(escenas[n].dataset.anim);
        pagina.innerHTML = "";
        apagarCRT(() => { ocupado = false; if (cur === n) montarDiario(n, false); });
      } else {
        ocupado = true;
        gsap.to(negro, { opacity: 1, duration: .35, onComplete: () => { montarDiario(n, false); gsap.to(negro, { opacity: 0, duration: .5 }); ocupado = false; } });
      }
    }
  }

  function siguiente() {
    if (ocupado) return;
    if (escritorGrupo && escritorGrupo.activo) { escritorGrupo.fin(); return; }
    if (tipo(cur) === "terminal" && paso < pasosMax[cur]) {
      paso++;
      const b = [...term.querySelectorAll(`[data-paso="${paso}"]`)];
      visibilidadBloques(paso);
      escribirBloques(b);
      actualizar();
      return;
    }
    if (cur < N - 1) irA(cur + 1);
  }
  function anterior() {
    if (ocupado) return;
    if (cur > 0) irA(cur - 1, pasosMax[cur - 1], true);
  }

  /* ---------- consultas a la sala ---------- */
  function responder(c, op) {
    if (!c || c.dataset.respondida) return;
    c.dataset.respondida = op;
    const ok = c.dataset.correcta;
    c.querySelectorAll("button[data-op]").forEach(b => {
      if (b.dataset.op === ok) b.classList.add("correcta");
      if (b.dataset.op === op && op !== ok) b.classList.add("mal");
    });
    const v = c.querySelector(".veredicto"), j = c.querySelector(".just");
    v.textContent = op === ok ? `> RESPUESTA ${op}: CORRECTO` : `> RESPUESTA ${op}: INCORRECTO · LA BUENA ERA ${ok}`;
    v.className = "veredicto " + (op === ok ? "" : "alerta");
    j.hidden = false;
    escribirBloques([v, j]);
    gsap.fromTo(c.querySelector(op === ok ? ".correcta" : ".mal"), { scale: 1.12 }, { scale: 1, duration: .5, ease: "elastic.out(1, .4)" });
  }
  term.addEventListener("click", e => {
    const b = e.target.closest("button[data-op]");
    if (b) responder(b.closest(".consulta"), b.dataset.op);
  });

  /* ---------- progreso, teclado y ponente ---------- */
  const barra = document.getElementById("progreso");
  function actualizar() {
    barra.style.width = (cur / (N - 1) * 100) + "%";
    history.replaceState(null, "", "#" + cur + (paso ? "." + paso : ""));
    emitir();
  }
  addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key;
    if (["ArrowRight", "PageDown", " ", "Enter", "ArrowDown"].includes(k)) { e.preventDefault(); siguiente(); }
    else if (["ArrowLeft", "PageUp", "Backspace", "ArrowUp"].includes(k)) { e.preventDefault(); anterior(); }
    else if (k === "a" || k === "A" || k === "b" || k === "B") {
      const c = [...term.querySelectorAll(".consulta")].find(x => !x.classList.contains("oculto") && !x.dataset.respondida);
      if (c && crt.classList.contains("activa")) responder(c, k.toUpperCase());
    }
    else if (k === "Home") irA(0, 0, true);
    else if (k === "End") irA(N - 1, 0, true);
    else if (k === "f" || k === "F") { if (!document.fullscreenElement) document.documentElement.requestFullscreen?.(); else document.exitFullscreen?.(); }
    else if (k === "m" || k === "M") document.body.classList.toggle("quieto");
    else if (k === "h" || k === "H") document.body.classList.toggle("sin-progreso");
    else if (k === "p" || k === "P") abrirPonente();
  });
  setTimeout(() => { document.getElementById("ayuda").style.opacity = 0; }, 8000);

  let ventana = null;
  function abrirPonente() { ventana = window.open(location.pathname + "?ponente", "ponente-ppo", "width=1150,height=780"); }
  function emitir() { if (ventana && !ventana.closed) ventana.postMessage({ ppo: "estado", cur, paso }, "*"); }
  addEventListener("message", e => {
    if (!ventana || e.source !== ventana || !e.data || !e.data.ppo) return;
    const d = e.data;
    if (d.ppo === "sig") siguiente(); else if (d.ppo === "ant") anterior(); else if (d.ppo === "hola") emitir();
  });

  /* ---------- arranque ---------- */
  Lab.construir();
  document.fonts.ready.then(() => {
    const [h0, h1] = (location.hash.slice(1) || "0").split(".").map(Number);
    const n = isNaN(h0) ? 0 : Math.max(0, Math.min(N - 1, h0));
    if (n === 0 && !h1) irA(0, 0, false); else irA(n, isNaN(h1) ? 0 : h1, true);
  });

  /* ================= vista de ponente ================= */
  function vistaPonente() {
    document.body.className = "ponente";
    document.getElementById("escenario").remove();
    document.getElementById("guion").style.display = "none";
    const t = escenas.map((_, i) => titulo(i)), nt = escenas.map((_, i) => notas(i));
    document.body.insertAdjacentHTML("beforeend", `
      <div id="ponente">
        <div><h1 id="pt"></h1><p class="sub" id="ps"></p><div class="nota" id="pn"></div></div>
        <div class="lado">
          <div class="caja"><p class="k">TIEMPO</p><p class="reloj" id="pr">00:00</p></div>
          <div class="caja"><p class="k">SIGUIENTE</p><p class="v" id="psig"></p></div>
          <div class="botones"><button id="pb-ant">← ANTERIOR</button><button id="pb-sig">SIGUIENTE →</button></div>
          <button id="pb-reloj">REINICIAR TIEMPO</button>
        </div>
      </div>`);
    const madre = window.opener;
    const enviar = m => madre && !madre.closed && madre.postMessage(m, "*");
    let inicio = null;
    const pintar = (c, k) => {
      document.getElementById("pt").textContent = t[c];
      document.getElementById("ps").textContent = `ESCENA ${c} DE ${N - 1} · ${tipo(c) === "diario" ? "DIARIO" : "TERMINAL"} · PASO ${k} DE ${pasosMax[c]}`;
      document.getElementById("pn").textContent = nt[c];
      document.getElementById("psig").textContent = k < pasosMax[c] ? "Siguiente bloque de esta pantalla" : c < N - 1 ? t[c + 1] : "Fin";
    };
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
