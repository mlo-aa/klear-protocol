/* design/landing/landing-motion.js — Movimiento e interacción de la landing de Klear. Vanilla JS, ~6 KB, sin dependencias ni requests externos.
   Requiere landing.css (§6 y §7). Todo respeta prefers-reduced-motion: con «reduce» no se ejecuta ninguna animación y la página queda en su estado final. */
(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mq = (q) => window.matchMedia(q);
  const reduce = mq('(prefers-reduced-motion: reduce)');
  const fine = mq('(hover: hover) and (pointer: fine)');
  const wide = mq('(min-width: 1024px)');
  const tall = mq('(min-height: 820px)');

  if (reduce.matches) {                 // estado final, sin movimiento
    $$('[data-reveal]').forEach((el) => el.classList.add('in'));
    return;
  }

  /* ── 1. Nav glass que se compacta al scrollear (umbral 24 px) ── */
  const nav = $('#nav');
  let ticking = false;
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; if (nav) nav.classList.toggle('is-compact', window.scrollY > 24); updateScrolly(); }); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { configureScrolly(); onScroll(); }, { passive: true });

  /* ── 2. Aparición al scroll ([data-reveal]) ── */
  const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  $$('[data-reveal]').forEach((el) => io.observe(el));

  /* ── 3. Atmósfera: pausar blobs fuera de pantalla y con la pestaña oculta ── */
  const panels = $$('.hero, .producto, .cierre');
  const ioPause = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('is-paused', !e.isIntersecting)), { rootMargin: '120px' });
  panels.forEach((p) => ioPause.observe(p));
  document.addEventListener('visibilitychange', () => root.classList.toggle('tab-hidden', document.hidden));

  /* ── 4. Paralaje del vidrio + resplandor: puntero (desktop), dedo (móvil) y giroscopio (Android) ── */
  const hero = $('#hero');
  if (hero) {
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const loop = () => {            // lerp 0.08 por frame (≈ 90 ms de inercia)
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      hero.style.setProperty('--px', cx.toFixed(4)); hero.style.setProperty('--py', cy.toFixed(4));
      raf = (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) ? requestAnimationFrame(loop) : 0;
    };
    const aim = (x, y) => { tx = clamp(x, -1, 1); ty = clamp(y, -1, 1); if (!raf) raf = requestAnimationFrame(loop); };
    const glow = (clientX, clientY, on) => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--gx', (clientX - r.left) + 'px'); hero.style.setProperty('--gy', (clientY - r.top) + 'px'); hero.style.setProperty('--glow', on ? 1 : 0);
    };
    const fromPoint = (clientX, clientY) => { const r = hero.getBoundingClientRect(); aim(((clientX - r.left) / r.width - 0.5) * 2, ((clientY - r.top) / r.height - 0.5) * 2); glow(clientX, clientY, true); };
    if (fine.matches) {
      hero.addEventListener('pointermove', (e) => fromPoint(e.clientX, e.clientY), { passive: true });
      hero.addEventListener('pointerleave', () => { aim(0, 0); hero.style.setProperty('--glow', 0); });
    } else {
      ['touchstart', 'touchmove'].forEach((t) => hero.addEventListener(t, (e) => { const p = e.touches[0]; if (p) fromPoint(p.clientX, p.clientY); }, { passive: true }));
      hero.addEventListener('touchend', () => { aim(0, 0); hero.style.setProperty('--glow', 0); }, { passive: true });
      // Giroscopio: Android/Chrome lo entrega sin permiso. En iOS requiere un gesto: se activa solo con <button data-motion-enable>.
      const onOrient = (e) => { if (e.gamma == null) return; aim(e.gamma / 25, ((e.beta || 45) - 45) / 25); };
      const enableGyro = () => window.addEventListener('deviceorientation', onOrient, { passive: true });
      if ('DeviceOrientationEvent' in window) {
        if (typeof DeviceOrientationEvent.requestPermission === 'function') {
          const b = $('[data-motion-enable]');
          if (b) b.addEventListener('click', () => DeviceOrientationEvent.requestPermission().then((s) => { if (s === 'granted') enableGyro(); }).catch(() => {}));
        } else enableGyro();
      }
    }
  }

  /* ── 5. Tilt + lift en tarjetas (.tilt) y brillo de botones (.btn) — solo puntero fino ── */
  if (fine.matches) {
    $$('.tilt').forEach((el) => {
      el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--ry', (x * 3).toFixed(2) + 'deg'); el.style.setProperty('--rx', (-y * 3).toFixed(2) + 'deg'); });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
    $$('.btn').forEach((el) => el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); }, { passive: true }));
  }

  /* ── 6. Contadores en stats ([data-count]) ── */
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const ioCount = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return; ioCount.unobserve(e.target);
    const el = e.target, end = parseInt(el.dataset.count, 10), dur = end > 100 ? 1400 : 900, t0 = performance.now();
    el.style.display = 'inline-block'; el.style.minWidth = el.getBoundingClientRect().width + 'px';
    const step = (t) => { const k = clamp((t - t0) / dur); el.textContent = String(Math.round(end * ease(k))); if (k < 1) requestAnimationFrame(step); };
    el.textContent = '0'; requestAnimationFrame(step);
  }), { threshold: 0.6 });
  $$('[data-count]').forEach((el) => ioCount.observe(el));

  /* ── 7. Scrollytelling ──
     .problema → escribe --p ∈ [0,1] (barrido del XDR + armado del visor).  .como → paso activo 0|1|2.
     Con viewport ≥ 1024×820 la sección se ancla (sticky, .is-pinned); si no, sigue activa pero sin anclar (p según posición en pantalla). */
  const secs = $$('[data-scrolly]');
  function configureScrolly() {
    const pinned = wide.matches && tall.matches;
    secs.forEach((s) => { s.classList.add('is-scrolly'); s.classList.toggle('is-pinned', pinned); });
  }
  function progress(sec) {
    const wrap = $('.scrolly', sec), pin = $('.scrolly__pin', sec), vh = window.innerHeight, r = wrap.getBoundingClientRect();
    if (sec.classList.contains('is-pinned')) return clamp((96 - r.top) / Math.max(1, r.height - pin.offsetHeight));
    return clamp((vh * 0.9 - r.top) / Math.max(1, r.height * 0.85));
  }
  function updateScrolly() {
    secs.forEach((sec) => {
      const p = progress(sec);
      if (sec.dataset.scrolly === 'problema') sec.style.setProperty('--p', p.toFixed(4));
      else {
        const idx = p < 0.34 ? 0 : p < 0.67 ? 1 : 2;
        $$('.step', sec).forEach((st, i) => st.classList.toggle('is-active', i === idx));
        $$('.como__progress i', sec).forEach((b, i) => b.style.setProperty('--f', clamp(p * 3 - i).toFixed(3)));
      }
    });
  }
  configureScrolly(); updateScrolly();
})();
