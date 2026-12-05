// Port of design/landing/landing-motion.js (SPEC §9), scoped to a root element and with cleanup.
// One difference: the nav also compacts under reduced motion, because without its dark
// background it cannot be read over the light sections (the CSS drops the transition).
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const matches = (query: string) => window.matchMedia(query).matches;

export function initMotion(root: HTMLElement): () => void {
  const $$ = (s: string, r: Element = root) => Array.from(r.querySelectorAll<HTMLElement>(s));
  const abort = new AbortController();
  const observers: IntersectionObserver[] = [];
  const frames = new Set<number>();
  const restore: (() => void)[] = [];
  const passive = { passive: true, signal: abort.signal };

  const frame = (fn: FrameRequestCallback) => {
    const id = requestAnimationFrame((t) => {
      frames.delete(id);
      fn(t);
    });
    frames.add(id);
  };
  const observe = (targets: Element[], fn: (e: IntersectionObserverEntry, io: IntersectionObserver) => void, options: IntersectionObserverInit) => {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => fn(e, io)), options);
    targets.forEach((t) => io.observe(t));
    observers.push(io);
  };
  const cleanup = () => {
    abort.abort();
    observers.forEach((o) => o.disconnect());
    frames.forEach((id) => cancelAnimationFrame(id));
    restore.forEach((fn) => fn());
  };

  const still = matches("(prefers-reduced-motion: reduce)");
  const nav = root.querySelector<HTMLElement>(".nav");
  const sections = still ? [] : $$("[data-scrolly]");

  // Scrollytelling: pinned from 1024×820, otherwise progress follows the position on screen.
  const progress = (sec: HTMLElement) => {
    const wrap = sec.querySelector<HTMLElement>(".scrolly")!;
    const pin = sec.querySelector<HTMLElement>(".scrolly__pin")!;
    const r = wrap.getBoundingClientRect();
    if (sec.classList.contains("is-pinned")) return clamp((96 - r.top) / Math.max(1, r.height - pin.offsetHeight));
    return clamp((window.innerHeight * 0.9 - r.top) / Math.max(1, r.height * 0.85));
  };
  const update = () => {
    nav?.classList.toggle("is-compact", window.scrollY > 24);
    for (const sec of sections) {
      const p = progress(sec);
      if (sec.dataset.scrolly === "problema") {
        sec.style.setProperty("--p", p.toFixed(4));
        continue;
      }
      const index = p < 0.34 ? 0 : p < 0.67 ? 1 : 2;
      $$(".step", sec).forEach((step, i) => step.classList.toggle("is-active", i === index));
      $$(".como__progress i", sec).forEach((bar, i) => bar.style.setProperty("--f", clamp(p * 3 - i).toFixed(3)));
    }
  };
  const configure = () => {
    const pinned = matches("(min-width: 1024px)") && matches("(min-height: 820px)");
    sections.forEach((s) => {
      s.classList.add("is-scrolly");
      s.classList.toggle("is-pinned", pinned);
    });
  };
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    frame(() => {
      ticking = false;
      update();
    });
  };
  window.addEventListener("scroll", onScroll, passive);
  window.addEventListener("resize", () => (configure(), onScroll()), passive);
  configure();
  update();
  restore.push(() => sections.forEach((s) => s.classList.remove("is-scrolly", "is-pinned")));

  if (still) {
    $$("[data-reveal]").forEach((el) => el.classList.add("in"));
    return cleanup;
  }

  observe(
    $$("[data-reveal]"),
    (e, io) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      io.unobserve(e.target);
    },
    { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
  );

  // Atmosphere: paused off screen and with the tab hidden.
  observe($$(".hero, .producto, .cierre"), (e) => e.target.classList.toggle("is-paused", !e.isIntersecting), { rootMargin: "120px" });
  document.addEventListener("visibilitychange", () => document.documentElement.classList.toggle("tab-hidden", document.hidden), passive);

  const fine = matches("(hover: hover) and (pointer: fine)");

  // Hero glass: parallax and glow with the pointer, a finger or the gyroscope.
  const hero = root.querySelector<HTMLElement>(".hero");
  if (hero) {
    let tx = 0, ty = 0, cx = 0, cy = 0, running = false;
    const loop = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      hero.style.setProperty("--px", cx.toFixed(4));
      hero.style.setProperty("--py", cy.toFixed(4));
      running = Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001;
      if (running) frame(loop);
    };
    const aim = (x: number, y: number) => {
      tx = clamp(x, -1, 1);
      ty = clamp(y, -1, 1);
      if (!running) {
        running = true;
        frame(loop);
      }
    };
    const fromPoint = (x: number, y: number) => {
      const r = hero.getBoundingClientRect();
      aim(((x - r.left) / r.width - 0.5) * 2, ((y - r.top) / r.height - 0.5) * 2);
      hero.style.setProperty("--gx", `${x - r.left}px`);
      hero.style.setProperty("--gy", `${y - r.top}px`);
      hero.style.setProperty("--glow", "1");
    };
    const rest = () => {
      aim(0, 0);
      hero.style.setProperty("--glow", "0");
    };
    if (fine) {
      hero.addEventListener("pointermove", (e) => fromPoint(e.clientX, e.clientY), passive);
      hero.addEventListener("pointerleave", rest, passive);
    } else {
      const touch = (e: TouchEvent) => {
        const p = e.touches[0];
        if (p) fromPoint(p.clientX, p.clientY);
      };
      hero.addEventListener("touchstart", touch, passive);
      hero.addEventListener("touchmove", touch, passive);
      hero.addEventListener("touchend", rest, passive);
      // Only where the browser gives orientation without asking. iOS would need a permission
      // button, which the design does not have, so there the finger is the only input.
      const Orientation = window.DeviceOrientationEvent as { requestPermission?: unknown } | undefined;
      if (Orientation && typeof Orientation.requestPermission !== "function")
        window.addEventListener(
          "deviceorientation",
          (e) => {
            if (e.gamma != null) aim(e.gamma / 25, ((e.beta ?? 45) - 45) / 25);
          },
          passive,
        );
    }
  }

  // Card tilt and the highlight that follows the pointer on buttons.
  if (fine) {
    $$(".tilt").forEach((el) => {
      el.addEventListener(
        "pointermove",
        (e) => {
          const r = el.getBoundingClientRect();
          el.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width - 0.5) * 6).toFixed(2)}deg`);
          el.style.setProperty("--rx", `${(-((e.clientY - r.top) / r.height - 0.5) * 6).toFixed(2)}deg`);
        },
        passive,
      );
      el.addEventListener(
        "pointerleave",
        () => {
          el.style.setProperty("--rx", "0deg");
          el.style.setProperty("--ry", "0deg");
        },
        passive,
      );
    });
    $$(".btn").forEach((el) =>
      el.addEventListener(
        "pointermove",
        (e) => {
          const r = el.getBoundingClientRect();
          el.style.setProperty("--mx", `${e.clientX - r.left}px`);
          el.style.setProperty("--my", `${e.clientY - r.top}px`);
        },
        passive,
      ),
    );
  }

  // Stat counters.
  observe(
    $$("[data-count]"),
    (e, io) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const el = e.target as HTMLElement;
      const end = Number(el.dataset.count);
      const duration = end > 100 ? 1400 : 900;
      el.style.display = "inline-block";
      el.style.minWidth = `${el.getBoundingClientRect().width}px`;
      restore.push(() => (el.textContent = String(end)));
      let start: number | undefined;
      const step: FrameRequestCallback = (t) => {
        start ??= t;
        const k = clamp((t - start) / duration);
        el.textContent = String(Math.round(end * (1 - (1 - k) ** 3)));
        if (k < 1) frame(step);
      };
      el.textContent = "0";
      frame(step);
    },
    { threshold: 0.6 },
  );

  return cleanup;
}
