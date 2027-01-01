/* Finca La Fortaleza · script.js (vanilla, sin librerías) */
(function () {
  'use strict';

  // ===== Única constante de WhatsApp (+52 555 457 5663; confirmar con el cliente) =====
  const WHATSAPP_NUMERO = "525554575663";

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeIO = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const root = document.documentElement;
  root.className = 'js';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  const isDesk = () => window.innerWidth >= 900;
  const vh = () => window.innerHeight;

  /* ---------- Cargador ---------- */
  const cargador = $('#cargador');
  let cargadorCerrado = false;
  let holdLiberado = false;
  function liberarHold() {
    if (holdLiberado) return;
    holdLiberado = true;
    $$('[data-hold]').forEach(el => el.classList.add('is-in'));
  }
  function cerrarCargador() {
    if (cargadorCerrado) return;
    cargadorCerrado = true;
    document.body.classList.remove('cargando');
    if (cargador) cargador.remove();
    liberarHold();
  }
  const t0 = performance.now();
  function alCargar() {
    const espera = reduce ? 300 : Math.max(0, 2300 - (performance.now() - t0));
    setTimeout(cerrarCargador, espera);
    setTimeout(liberarHold, reduce ? 200 : 1900);
  }
  if (document.readyState === 'complete') alCargar(); else window.addEventListener('load', alCargar);
  setTimeout(cerrarCargador, 2400); // tope absoluto

  /* ---------- WhatsApp ---------- */
  const waURL = msg => 'https://wa.me/' + WHATSAPP_NUMERO + '?text=' + encodeURIComponent(msg);
  function configurarWA() {
    if (!WHATSAPP_NUMERO) {
      $$('[data-wa]').forEach(a => { a.hidden = true; });
      const f = $('#waFlot'); if (f) f.hidden = true;
      const b = $('#formBtn'); if (b) b.hidden = true;
      return;
    }
    $$('[data-wa]').forEach(a => {
      if (a.id === 'planoCta') return;
      a.href = waURL(a.dataset.wa);
      a.target = '_blank'; a.rel = 'noopener';
    });
  }
  configurarWA();

  /* ---------- Reveals con respaldo por geometría ---------- */
  const revEls = $$('[data-reveal], [data-lines]');
  revEls.forEach(el => {
    const lns = $$('.ln', el);
    lns.forEach((l, i) => { l.firstElementChild && l.firstElementChild.style.setProperty('--l', i); });
  });
  function marcar(el) {
    if (el.hasAttribute('data-hold') && !holdLiberado) return;
    if (el.classList.contains('is-in')) return;
    el.classList.add('is-in');
    if (el.classList.contains('contadores')) contar(el);
    if (el.classList.contains('tilt')) setTimeout(() => { el.dataset.tiltOk = '1'; }, 1000);
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => {
      es.forEach(e => { if (e.isIntersecting) { marcar(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revEls.forEach(el => io.observe(el));
  }
  function respaldoGeo() {
    const h = vh();
    revEls.forEach(el => {
      if (el.classList.contains('is-in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < h * 0.94 && r.bottom > 0) marcar(el);
    });
  }
  let rafGeo = 0;
  function pedirGeo() { if (!rafGeo) rafGeo = requestAnimationFrame(() => { rafGeo = 0; respaldoGeo(); }); }
  window.addEventListener('scroll', pedirGeo, { passive: true });
  window.addEventListener('resize', pedirGeo);
  setTimeout(respaldoGeo, 2000);
  setTimeout(respaldoGeo, 3500);

  /* ---------- Contadores ---------- */
  function contar(cont) {
    $$('[data-count]', cont).forEach(n => {
      const fin = parseInt(n.dataset.count, 10);
      if (reduce || isNaN(fin)) return;
      const ini = performance.now(), dur = 1500;
      (function paso(t) {
        const p = clamp((t - ini) / dur, 0, 1);
        n.textContent = Math.round(fin * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(paso); else n.textContent = fin;
      })(ini);
    });
    $$('.contador', cont).forEach((c, i) => c.style.setProperty('--c', i));
  }
  $$('.contadores .contador').forEach((c, i) => c.style.setProperty('--c', i));

  /* ---------- Header y menú ---------- */
  const header = $('#header');
  const burger = $('#burger');
  const menu = $('#menuMovil');
  let ultimoY = window.scrollY;
  function menuToggle(abrir) {
    const on = abrir === undefined ? burger.getAttribute('aria-expanded') !== 'true' : abrir;
    burger.setAttribute('aria-expanded', on);
    burger.setAttribute('aria-label', on ? 'Cerrar menú' : 'Abrir menú');
    menu.classList.toggle('abierto', on);
    menu.setAttribute('aria-hidden', !on);
    header.classList.toggle('menu-abierto', on);
    document.body.style.overflow = on ? 'hidden' : '';
  }
  if (burger) {
    burger.addEventListener('click', () => menuToggle());
    $$('a', menu).forEach(a => a.addEventListener('click', () => menuToggle(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('abierto')) menuToggle(false); });
  }

  /* ---------- Scroll principal (rAF) ---------- */
  const hero = $('#inicio'), heroFoto = $('#heroFoto'), heroZoom = $('#heroZoom'), heroTexto = $('#heroTexto');
  const heroDoce = $('#heroDoce'), heroVelo = $('#heroVelo'), heroFinal = $('#heroFinal'), heroStage = $('#heroStage');
  const llegada = $('#llegada'), llegadaImg = $('#llegadaImg'), llegadaTarjeta = $('#llegadaTarjeta');
  const galeria = $('#casa'), casaTrack = $('#casaTrack'), casaNum = $('#casaNum'), casaBarra = $('#casaBarra');
  const mats = $$('.mat');
  const sol = $('#contacto');
  const manif = $('#manifiestoTxt');
  const progreso = $('#progreso');
  const relojPunto = $('#relojPunto');
  const mapa = $('#mapa'), trazos = $$('.trazo');
  const pars = $$('[data-par]');
  const sections = $$('main [data-hora]');

  // Manifiesto: palabra por palabra
  let palabras = [];
  if (manif && !reduce) {
    (function partir(nodo) {
      Array.from(nodo.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(tk => {
            if (!tk) return;
            if (/^\s+$/.test(tk)) { frag.appendChild(document.createTextNode(tk)); return; }
            const s = document.createElement('span'); s.className = 'w'; s.textContent = tk; frag.appendChild(s);
          });
          nodo.replaceChild(frag, n);
        } else if (n.nodeType === 1) partir(n);
      });
    })(manif);
    palabras = $$('.w', manif);
  }

  // Galería horizontal: alto de la sección
  let recorrido = 0;
  function medirGaleria() {
    if (!galeria || !casaTrack) return;
    if (!isDesk() || reduce) { galeria.style.height = ''; casaTrack.style.transform = ''; recorrido = 0; return; }
    recorrido = Math.max(0, casaTrack.scrollWidth - window.innerWidth);
    galeria.style.height = (recorrido + vh()) + 'px';
  }
  medirGaleria();
  window.addEventListener('resize', medirGaleria);
  window.addEventListener('load', medirGaleria);
  $$('.casa__track img').forEach(i => i.addEventListener('load', medirGaleria));

  const paneles = $$('.panel--foto');
  const panelImgs = paneles.map(p => $('img', p));
  let fotoActual = '';

  function tick() {
    const y = window.scrollY, h = vh(), w = window.innerWidth;
    const doc = document.documentElement;
    const total = Math.max(1, doc.scrollHeight - h);
    const pTotal = clamp(y / total, 0, 1);

    // header
    header.classList.toggle('is-solid', y > 40);
    if (!header.classList.contains('menu-abierto')) {
      header.classList.toggle('oculto', y > ultimoY && y > 400);
    }
    ultimoY = y;

    // progreso / reloj
    if (progreso) progreso.style.setProperty('--p', pTotal.toFixed(4));
    root.style.setProperty('--rp', pTotal.toFixed(4));
    if (relojPunto) relojPunto.style.setProperty('--rp', pTotal.toFixed(4));
    const rj = $('#reloj'); if (rj) rj.style.setProperty('--rp', pTotal.toFixed(4));

    // sección activa -> reloj solar
    let activa = null;
    for (const s of sections) {
      const r = s.getBoundingClientRect();
      if (r.top < h * 0.5 && r.bottom > h * 0.5) { activa = s; break; }
    }
    if (activa && activa.dataset.hora !== fotoActual) {
      fotoActual = activa.dataset.hora;
      const hh = $('#relojHora'), mm = $('#relojMomento');
      if (hh) hh.textContent = activa.dataset.hora;
      if (mm) mm.textContent = activa.dataset.momento || '';
      if (rj) rj.classList.toggle('reloj--noche', /^(2[0-3]|0[0-4]|19)/.test(activa.dataset.hora) && activa.id !== 'contacto' || activa.id === 'noche');
    }

    // hero (desktop con pin)
    if (hero && heroFoto) {
      if (isDesk() && !reduce) {
        const rect = hero.getBoundingClientRect();
        const rec = Math.max(1, rect.height - h);
        const p = clamp(-rect.top / rec, 0, 1);
        const a = easeIO(clamp(p / 0.6, 0, 1));
        const set = (k, v) => heroFoto.style.setProperty(k, v);
        set('--t', lerp(9, 0, a) + 'vh'); set('--b', lerp(9, 0, a) + 'vh');
        set('--r', lerp(5, 0, a) + 'vw'); set('--l', lerp(54, 0, a) + 'vw');
        set('--rad', lerp(20, 0, a) + 'vw');
        heroZoom.style.transform = 'scale(' + lerp(1.18, 1, a).toFixed(4) + ')';
        const tp = clamp(p / 0.35, 0, 1);
        heroTexto.style.transform = 'translateY(' + (-tp * 80).toFixed(1) + 'px)';
        heroTexto.style.opacity = (1 - tp).toFixed(3);
        heroTexto.style.pointerEvents = tp > .8 ? 'none' : '';
        heroVelo.style.opacity = a.toFixed(3);
        if (heroDoce) heroDoce.style.transform = 'translate3d(' + (-p * 12).toFixed(2) + 'vw,0,0)';
        const fp = clamp((p - 0.6) / 0.35, 0, 1);
        heroFinal.style.opacity = fp.toFixed(3);
        heroFinal.style.visibility = fp > 0.02 ? 'visible' : 'hidden';
        heroFinal.style.transform = 'translateY(' + ((1 - fp) * 30).toFixed(1) + 'px)';
      } else {
        heroFoto.style.cssText = '';
        heroZoom.style.transform = '';
        heroTexto.style.transform = ''; heroTexto.style.opacity = ''; heroTexto.style.pointerEvents = '';
        if (heroVelo) heroVelo.style.opacity = '';
        if (heroFinal) { heroFinal.style.opacity = ''; heroFinal.style.visibility = ''; heroFinal.style.transform = ''; }
      }
    }

    // manifiesto
    if (palabras.length) {
      const r = manif.getBoundingClientRect();
      const ini = h * 0.85, fin = h * 0.4;
      const p = clamp((ini - r.top) / Math.max(1, (ini - fin) + r.height), 0, 1);
      const n = palabras.length;
      palabras.forEach((s, i) => {
        const k = clamp((p * (n + 6) - i) / 6, 0, 1);
        s.style.opacity = (0.16 + 0.84 * k).toFixed(2);
      });
    }

    // llegada
    if (llegada && llegadaImg) {
      if (reduce) { llegadaImg.style.setProperty('--i', 1); llegadaTarjeta.classList.add('on'); }
      else {
        const r = llegada.getBoundingClientRect();
        const rec = Math.max(1, r.height - h);
        const p = isDesk() || r.height > h * 1.2 ? clamp(-r.top / rec, 0, 1) : 1;
        const i = easeIO(clamp(p / 0.55, 0, 1));
        llegadaImg.style.setProperty('--i', i.toFixed(4));
        llegadaTarjeta.classList.toggle('on', p > 0.5);
      }
    }

    // galería horizontal
    if (galeria && casaTrack && isDesk() && !reduce && recorrido > 0) {
      const r = galeria.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - h), 0, 1);
      casaTrack.style.transform = 'translate3d(' + (-p * recorrido).toFixed(1) + 'px,0,0)';
      if (casaBarra) casaBarra.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      if (casaNum) casaNum.textContent = '0' + (Math.min(4, Math.floor(p * 4.999) + 1)) + ' / 04';
      paneles.forEach((pn, i) => {
        const pr = pn.getBoundingClientRect();
        const c = (pr.left + pr.width / 2 - w / 2) / w;
        pn.style.transform = 'perspective(1400px) rotateY(' + clamp(c * -9, -7, 7).toFixed(2) + 'deg)';
        if (panelImgs[i]) panelImgs[i].style.transform = 'translate3d(' + clamp(c * -8, -6, 6).toFixed(2) + '%,0,0)';
      });
    }

    // materiales apilados
    if (isDesk() && !reduce) {
      mats.forEach((m, i) => {
        const sig = mats[i + 1];
        let p = 0;
        if (sig) {
          const top = sig.getBoundingClientRect().top;
          const base = m.getBoundingClientRect().top;
          p = clamp(1 - (top - base - 26) / (h * 0.5), 0, 1);
        }
        m.style.transform = 'scale(' + (1 - 0.06 * p).toFixed(4) + ')';
        m.style.filter = 'brightness(' + (1 - 0.18 * p).toFixed(3) + ')';
      });
    } else mats.forEach(m => { m.style.transform = ''; m.style.filter = ''; });

    // parallax
    if (!reduce) {
      pars.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > h + 100) return;
        const c = (r.top + r.height / 2 - h / 2);
        const k = parseFloat(el.dataset.par) || 0;
        el.style.transform = 'translate3d(0,' + (c * k).toFixed(1) + 'px,0)' + (el.tagName === 'IMG' ? ' scale(1.12)' : '');
      });
    }

    // mapa: trazos con el scroll
    if (mapa && trazos.length) {
      const r = mapa.getBoundingClientRect();
      const p = clamp((h * 0.9 - r.top) / (h * 0.55), 0, 1);
      trazos.forEach(t => t.style.setProperty('--dl', (1 - p).toFixed(3)));
    }

    // sol del amanecer
    if (sol) {
      const r = sol.getBoundingClientRect();
      const p = clamp((h - r.top) / (r.height + h * 0.3), 0, 1);
      sol.style.setProperty('--sol', p.toFixed(3));
    }
  }
  let rafT = 0;
  function pedirTick() { if (!rafT) rafT = requestAnimationFrame(() => { rafT = 0; tick(); }); }
  window.addEventListener('scroll', pedirTick, { passive: true });
  window.addEventListener('resize', () => { medirGaleria(); pedirTick(); });
  tick();
  window.addEventListener('load', () => { medirGaleria(); tick(); });

  /* ---------- Estrellas ---------- */
  const est = $('#estrellas');
  if (est) {
    for (let i = 0; i < 30; i++) {
      const s = document.createElement('i');
      s.style.left = (Math.random() * 100).toFixed(1) + '%';
      s.style.top = (Math.random() * 100).toFixed(1) + '%';
      s.style.animationDelay = (-Math.random() * 3).toFixed(2) + 's';
      s.style.animationDuration = (2 + Math.random() * 3).toFixed(1) + 's';
      est.appendChild(s);
    }
  }

  /* ---------- Luciérnagas en canvas ---------- */
  function luciernagas(canvas, cantidad) {
    if (!canvas || reduce) return;
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, visible = true, raf = 0, dpr = 1;
    const ps = [];
    function medir() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = Math.max(1, W * dpr); canvas.height = Math.max(1, H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    medir();
    window.addEventListener('resize', medir);
    const n = window.innerWidth < 700 ? Math.round(cantidad * 0.55) : cantidad;
    for (let i = 0; i < n; i++) ps.push({
      x: Math.random(), y: Math.random(), r: 1.6 + Math.random() * 2.6,
      v: 0.012 + Math.random() * 0.03, f: Math.random() * 6.28, a: 12 + Math.random() * 26, b: Math.random() * 6.28
    });
    function dib(t) {
      raf = 0;
      if (!visible) return;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      ps.forEach(p => {
        p.y -= p.v * 0.004 * 16; if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
        const x = p.x * W + Math.sin(t * 0.0006 + p.f) * p.a;
        const y = p.y * H;
        const al = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 0.002 + p.b));
        const rr = p.r * 6;
        const g = ctx.createRadialGradient(x, y, 0, x, y, rr);
        g.addColorStop(0, 'rgba(246,200,121,' + al.toFixed(2) + ')');
        g.addColorStop(0.35, 'rgba(233,176,95,' + (al * 0.4).toFixed(2) + ')');
        g.addColorStop(1, 'rgba(233,176,95,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rr, 0, 6.2832); ctx.fill();
      });
      raf = requestAnimationFrame(dib);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => {
        visible = es[0].isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(dib);
      }, { threshold: 0 }).observe(canvas);
    } else raf = requestAnimationFrame(dib);
  }
  luciernagas($('#heroLuc'), 40);
  luciernagas($('#nocheLuc'), 26);

  /* ---------- Tilt 3D con brillo y magnético ---------- */
  if (finePointer && !reduce) {
    $$('.tilt').forEach(el => {
      el.addEventListener('pointermove', e => {
        if (!el.classList.contains('is-in')) return;
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.transform = 'perspective(900px) rotateX(' + ((0.5 - py) * 12).toFixed(2) + 'deg) rotateY(' + ((px - 0.5) * 12).toFixed(2) + 'deg)';
        el.style.setProperty('--gx', (px * 100) + '%'); el.style.setProperty('--gy', (py * 100) + '%');
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
    $$('.btn').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        const dx = clamp((e.clientX - (r.left + r.width / 2)) / r.width * 16, -8, 8);
        const dy = clamp((e.clientY - (r.top + r.height / 2)) / r.height * 16, -8, 8);
        b.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
    // tilt de la foto del hero
    if (heroStage && heroZoom) {
      heroStage.addEventListener('pointermove', e => {
        if (!isDesk()) return;
        const x = e.clientX / window.innerWidth - 0.5, y = e.clientY / vh() - 0.5;
        heroFoto.style.perspective = '1200px';
        heroFoto.dataset.tx = (x * 6).toFixed(2); heroFoto.dataset.ty = (-y * 6).toFixed(2);
      });
    }
  }

  /* ---------- Linterna ---------- */
  const lint = $('#linterna');
  if (lint) {
    const touch = !finePointer;
    if (window.innerWidth < 700) lint.style.setProperty('--rl', '120px'); else lint.style.setProperty('--rl', '190px');
    let ultimo = -9999;
    if (!touch) lint.addEventListener('pointermove', e => {
      const r = lint.getBoundingClientRect();
      lint.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      lint.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
      ultimo = performance.now();
    });
    if (touch) lint.addEventListener('touchmove', e => {
      const t = e.touches[0], r = lint.getBoundingClientRect();
      lint.style.setProperty('--mx', ((t.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      lint.style.setProperty('--my', ((t.clientY - r.top) / r.height * 100).toFixed(1) + '%');
      ultimo = performance.now();
    }, { passive: true });
    if (!reduce) {
      let vis = false;
      if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; }, { threshold: 0 }).observe(lint);
      (function loop(t) {
        if (vis && t - ultimo > 2000) {
          lint.style.setProperty('--mx', (50 + 30 * Math.sin(t * 0.0006)).toFixed(1) + '%');
          lint.style.setProperty('--my', (40 + 22 * Math.sin(t * 0.00045 + 1)).toFixed(1) + '%');
        }
        requestAnimationFrame(loop);
      })(0);
    }
    if (touch) { const p = $('.linterna__pista', lint); if (p) p.hidden = true; }
  }

  /* ---------- Plano interactivo ---------- */
  const casas = $$('.casa[data-n]');
  const pN = $('#planoCasaN'), pD = $('#planoDesc'), pCta = $('#planoCta'), pTxt = $('#planoCtaTxt');
  function elegirCasa(g) {
    casas.forEach(c => c.classList.toggle('is-active', c === g));
    const n = g.dataset.n;
    pN.textContent = 'Casa ' + (n.length < 2 ? '0' + n : n);
    pD.textContent = 'Pregunta por su disponibilidad, su planta y cómo recorrerla.';
    pTxt.textContent = 'Me interesa la casa ' + n;
    if (WHATSAPP_NUMERO) {
      pCta.href = waURL('Hola, vi el plano de Finca La Fortaleza y me interesa la casa ' + n + '. ¿Me comparten su disponibilidad y cómo recorrerla?');
      pCta.target = '_blank'; pCta.rel = 'noopener'; pCta.hidden = false;
    }
    const sel = $('#f-casa'); if (sel) sel.value = 'Casa ' + n;
  }
  casas.forEach(g => {
    g.addEventListener('click', () => elegirCasa(g));
    g.addEventListener('keydown', e => {
      const i = casas.indexOf(g);
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); elegirCasa(g); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); casas[(i + 1) % casas.length].focus(); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); casas[(i - 1 + casas.length) % casas.length].focus(); }
    });
  });

  /* ---------- Acordeón ---------- */
  $$('.acc__b').forEach(b => b.addEventListener('click', () => {
    const acc = b.closest('.acc');
    const abre = !acc.classList.contains('open');
    $$('.acc.open').forEach(o => { o.classList.remove('open'); $('.acc__b', o).setAttribute('aria-expanded', 'false'); });
    if (abre) { acc.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
  }));

  /* ---------- Lightbox ---------- */
  const lb = $('#lightbox'), lbC = $('#lightboxCont'), lbX = $('#lightboxX');
  let lbPrev = null;
  function abrirLB(btn) {
    lbPrev = btn; lbC.innerHTML = '';
    if (btn.dataset.lightbox === 'video') {
      const v = document.createElement('video');
      v.controls = true; v.playsInline = true; v.preload = 'none'; v.src = btn.dataset.src;
      if (btn.dataset.poster) v.poster = btn.dataset.poster;
      v.setAttribute('aria-label', 'Video del recorrido por Finca La Fortaleza');
      lbC.appendChild(v);
    } else {
      const i = document.createElement('img'); i.src = btn.dataset.src; i.alt = btn.dataset.alt || '';
      if (btn.dataset.zoom) i.className = 'lb--zoom';
      lbC.appendChild(i);
    }
    lb.hidden = false; document.body.style.overflow = 'hidden'; lbX.focus();
  }
  function cerrarLB() {
    if (lb.hidden) return;
    const v = $('video', lbC); if (v) v.pause();
    lb.hidden = true; lbC.innerHTML = ''; document.body.style.overflow = '';
    if (lbPrev) lbPrev.focus();
  }
  $$('[data-lightbox]').forEach(b => b.addEventListener('click', () => abrirLB(b)));
  if (lbX) lbX.addEventListener('click', cerrarLB);
  if (lb) lb.addEventListener('click', e => { if (e.target === lb) cerrarLB(); });
  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') cerrarLB();
    if (e.key === 'Tab') { e.preventDefault(); lbX.focus(); }
  });

  /* ---------- Formulario -> WhatsApp ---------- */
  const form = $('#form-contacto'), estado = $('#formEstado');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const nombre = form.nombre.value.trim(), tel = form.telefono.value.replace(/\D/g, '');
      let ok = true;
      const err = (k, m) => {
        const s = $('[data-err="' + k + '"]', form); if (s) s.textContent = m;
        const c = form[k] && form[k].closest('.campo'); if (c) c.classList.toggle('invalido', !!m);
        if (m) ok = false;
      };
      err('nombre', nombre.length < 2 ? 'Escribe tu nombre.' : '');
      err('telefono', tel.length < 10 ? 'Escribe un teléfono de 10 dígitos.' : '');
      if (!ok) { estado.textContent = ''; const bad = $('.invalido input', form); if (bad) bad.focus(); return; }
      if (!WHATSAPP_NUMERO) { estado.textContent = 'Por ahora no podemos abrir WhatsApp. Intenta más tarde.'; return; }
      const msg = 'Hola, soy ' + nombre + '. Me interesa ' + form.casa.value.toLowerCase().replace('aún no lo sé', 'conocer el condominio') +
        '. Quisiera visitarla ' + form.cuando.value.toLowerCase() + '. Mi teléfono es ' + form.telefono.value.trim() + '.' +
        (form.mensaje.value.trim() ? ' ' + form.mensaje.value.trim() : '');
      window.open(waURL(msg), '_blank', 'noopener');
      estado.textContent = 'Listo, te abrimos WhatsApp.';
    });
  }

  /* ---------- Burbuja WhatsApp ---------- */
  const bur = $('#waBurbuja'), burX = $('#waCerrar');
  if (bur && WHATSAPP_NUMERO) {
    setTimeout(() => { bur.classList.add('show'); setTimeout(() => bur.classList.remove('show'), 6000); }, 6000);
    if (burX) burX.addEventListener('click', () => bur.classList.remove('show'));
  }

  /* ---------- Anclas suaves ---------- */
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    if (a.dataset.wa && WHATSAPP_NUMERO) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const t = $(id); if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', id);
  }));
})();
