/* ============================================================
   JSP — Interaction Layer
   GSAP + ScrollTrigger + Lenis
   ============================================================ */

gsap.registerPlugin(ScrollTrigger);

const qs = (s, c = document) => c.querySelector(s);
const qsa = (s, c = document) => Array.from(c.querySelectorAll(s));
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTouch = window.matchMedia("(hover: none)").matches;

/* ------------------------------------------------------------
   TEXT SPLIT UTILITIES
------------------------------------------------------------ */
function splitWords(el) {
  const words = [];
  const walk = (node) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === 3) {
        const parts = child.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((part) => {
          if (part.trim() === "") {
            frag.appendChild(document.createTextNode(part));
          } else {
            const outer = document.createElement("span");
            outer.className = "word";
            const inner = document.createElement("span");
            inner.className = "word-inner";
            inner.textContent = part;
            outer.appendChild(inner);
            frag.appendChild(outer);
            words.push(inner);
          }
        });
        node.replaceChild(frag, child);
      } else if (child.nodeType === 1) {
        if (child.tagName === "BR") return;
        walk(child);
      }
    });
  };
  walk(el);
  return words;
}

function wrapHeroLines() {
  qsa("[data-hero-line]").forEach((line) => {
    const inner = document.createElement("span");
    inner.className = "line-inner";
    while (line.firstChild) inner.appendChild(line.firstChild);
    line.appendChild(inner);
    splitWords(inner);
  });
}

/* ------------------------------------------------------------
   LENIS SMOOTH SCROLL
------------------------------------------------------------ */
const lenis = typeof Lenis !== "undefined" ? new Lenis({ lerp: 0.085, wheelMultiplier: 1, smoothWheel: true, smoothTouch: false }) : null;

if (lenis) {
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

if (lenis) {
  lenis.on("scroll", ({ direction }) => {
    toggleHeader(direction);
  });
} else {
  let lastY = 0;
  window.addEventListener("scroll", () => {
    const direction = window.scrollY > lastY ? 1 : -1;
    lastY = window.scrollY;
    toggleHeader(direction);
  });
}

function toggleHeader(direction) {
  const header = qs("#header");
  if (!header) return;
  const hidden =
    direction === 1 && window.scrollY > 140 && !document.body.classList.contains("menu-open");
  header.classList.toggle("is-hidden", hidden);
}

function scrollToTarget(target) {
  const el = typeof target === "string" ? qs(target) : target;
  if (!el) return;
  if (lenis) {
    lenis.scrollTo(el, { offset: -30, duration: 1.5 });
  } else {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}
qsa('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    if (id.length < 2) return;
    e.preventDefault();
    scrollToTarget(id);
    if (document.body.classList.contains("menu-open")) closeMenu();
  });
});

/* ------------------------------------------------------------
   MAGNETIC ELEMENTS
------------------------------------------------------------ */
function initMagnetic() {
  if (isTouch) return;
  qsa("[data-magnetic]").forEach((el) => {
    const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3" });
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.35);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
    });
    el.addEventListener("mouseleave", () => {
      xTo(0);
      yTo(0);
    });
  });
}

/* ------------------------------------------------------------
   MARQUEES
------------------------------------------------------------ */
const marqueeTweens = [];
function initMarquees() {
  qsa("[data-marquee]").forEach((track) => {
    track.innerHTML += track.innerHTML;
    const speed = parseFloat(track.dataset.speed || "1") || 1;
    const reverse = track.dataset.direction === "reverse";
    const start = reverse ? -50 : 0;
    const end = reverse ? 0 : -50;
    const tween = gsap.fromTo(
      track,
      { xPercent: start },
      { xPercent: end, duration: 34 / speed, ease: "none", repeat: -1 }
    );
    marqueeTweens.push(tween);
  });

  if (reduced) return;
  let resetTimer;
  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: (self) => {
      const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 2200, 3);
      marqueeTweens.forEach((t) => t.timeScale(boost));
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => marqueeTweens.forEach((t) => t.timeScale(1)), 120);
    },
  });
}

/* ------------------------------------------------------------
   PARALLAX
------------------------------------------------------------ */
function initParallax() {
  if (reduced) return;
  qsa("[data-parallax]").forEach((el) => {
    const v = parseFloat(el.dataset.parallax) || 0;
    gsap.fromTo(
      el,
      { yPercent: v * 50 },
      {
        yPercent: -v * 50,
        ease: "none",
        scrollTrigger: {
          trigger: el.closest("section") || el,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      }
    );
  });
}

/* ------------------------------------------------------------
   ROTATING BLOCK FOCUS
------------------------------------------------------------ */
function initRotateFocus() {
  const items = qsa(".rotate__item");
  if (items.length < 2) return;
  let current = null;

  gsap.ticker.add(() => {
    const center = window.innerWidth / 2;
    let closest = items[0];
    let min = Infinity;
    items.forEach((el) => {
      const r = el.getBoundingClientRect();
      const dist = Math.abs(r.left + r.width / 2 - center);
      if (dist < min) {
        min = dist;
        closest = el;
      }
    });
    if (closest !== current) {
      if (current) current.classList.remove("is-current");
      closest.classList.add("is-current");
      current = closest;
    }
  });
}

/* ------------------------------------------------------------
   SCROLL REVEALS
------------------------------------------------------------ */
function initReveals() {
  if (reduced) return;

  qsa("[data-title-reveal]").forEach((el) => {
    const words = splitWords(el);
    gsap.set(words, { yPercent: 115, rotate: 3 });
    gsap.to(words, {
      yPercent: 0,
      rotate: 0,
      duration: 1.1,
      ease: "power4.out",
      stagger: 0.06,
      scrollTrigger: { trigger: el, start: "top 85%" },
    });
  });

  qsa("[data-statement]").forEach((el) => {
    const words = splitWords(el);
    gsap.set(words, { yPercent: 115 });
    gsap.to(words, {
      yPercent: 0,
      duration: 1,
      ease: "power4.out",
      stagger: 0.045,
      scrollTrigger: { trigger: el, start: "top 82%" },
    });
  });

  qsa("[data-reveal-text]").forEach((el) => {
    const words = splitWords(el);
    gsap.set(words, { yPercent: 120, opacity: 0 });
    gsap.to(words, {
      yPercent: 0,
      opacity: 1,
      duration: 0.9,
      ease: "power3.out",
      stagger: 0.02,
      scrollTrigger: { trigger: el, start: "top 88%" },
    });
  });

  qsa(".project:not(.is-extra) .project__media").forEach((m) => {
    const img = m.querySelector("img");
    gsap.fromTo(
      m,
      { clipPath: "inset(100% 0% 0% 0%)" },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 1.2,
        ease: "power4.inOut",
        scrollTrigger: { trigger: m, start: "top 92%" },
      }
    );
    if (img && !reduced) {
      gsap.fromTo(
        img,
        { scale: 1.4 },
        { scale: 1, duration: 1.6, ease: "power3.out", scrollTrigger: { trigger: m, start: "top 92%" } }
      );
    }
  });

  qsa("[data-count]").forEach((el) => {
    const target = parseFloat(el.dataset.count) || 0;
      const suffix = el.dataset.suffix || "";
      const prefix = el.dataset.prefix || "";
      const obj = { v: 0 };
      ScrollTrigger.create({
        trigger: el,
        start: "top 88%",
        once: true,
        onEnter: () => {
          gsap.to(obj, {
            v: target,
            duration: 1.8,
            ease: "power2.out",
            onUpdate: () => (el.textContent = prefix + Math.round(obj.v) + suffix),
          });
        },
      });
  });
}

/* ------------------------------------------------------------
   PROJECTS — EXPAND ADDITIONAL CARDS
------------------------------------------------------------ */
function initProjects() {
  const btn = qs("[data-show-all]");
  if (!btn) return;
  const label = qs("[data-toggle-label]", btn);
  const extras = qsa(".project.is-extra");
  let expanded = false;

  btn.addEventListener("click", () => {
    expanded = !expanded;
    btn.classList.toggle("is-expanded", expanded);
    if (label) label.textContent = expanded ? "Ver menos" : "Ver todos los trabajos";
    if (!reduced) {
      gsap.fromTo(btn, { scale: 0.92, y: 8 }, { scale: 1, y: 0, duration: 0.6, ease: "back.out(2.4)" });
    }
    if (expanded) {
      extras.forEach((card) => {
        card.hidden = false;
        const media = card.querySelector(".project__media");
        if (media) gsap.set(media, { clearProps: "clipPath" });
      });
      if (!reduced) {
        gsap.from(extras, {
          y: 32,
          autoAlpha: 0,
          duration: 0.75,
          stagger: 0.08,
          ease: "power3.out",
        });
      }
    } else {
      gsap.killTweensOf(extras);
      extras.forEach((card) => (card.hidden = true));
    }
    ScrollTrigger.refresh();
  });
}

/* ------------------------------------------------------------
   BACKGROUND IMAGE FROM PROJECTS ONWARD
------------------------------------------------------------ */
function initBackdrop() {
  const projects = qs(".projects");
  if (!projects) return;
  ScrollTrigger.create({
    trigger: projects,
    start: "top 70%",
    onEnter: () => document.body.classList.add("bg-on"),
    onLeaveBack: () => document.body.classList.remove("bg-on"),
  });
}

/* ------------------------------------------------------------
   HEADER — COLOR OVER DARK SECTIONS
------------------------------------------------------------ */
function initDarkTracking() {
  const darkSel = ".hero, .rotate, .projects, .showcase, .cta, .footer";
  const probeTop = 78;
  const probeH = 26;
  const update = () => {
    let dark = false;
    qsa(darkSel).forEach((sec) => {
      const r = sec.getBoundingClientRect();
      if (r.bottom > probeTop && r.top < probeTop + probeH) dark = true;
    });
    document.body.classList.toggle("on-dark", dark);
  };
  window.addEventListener("scroll", update, { passive: true });
  if (lenis) lenis.on("scroll", update);
  ScrollTrigger.create({ start: 0, end: "max", onUpdate: update });
  update();
}

/* ------------------------------------------------------------
   MOBILE MENU
------------------------------------------------------------ */
function openMenu() {
  document.body.classList.add("menu-open");
  const menu = qs("#menu");
  menu.style.pointerEvents = "auto";
  gsap.to(menu, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "power4.inOut" });
  gsap.fromTo(
    ".menu__nav a span",
    { yPercent: 120 },
    { yPercent: 0, duration: 0.7, stagger: 0.06, ease: "power3.out", delay: 0.15 }
  );
  gsap.fromTo(".menu__foot", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, delay: 0.4 });
  qs("#burger").setAttribute("aria-expanded", "true");
  if (lenis) lenis.stop();
}
function closeMenu() {
  document.body.classList.remove("menu-open");
  const menu = qs("#menu");
  gsap.to(menu, {
    clipPath: "inset(0% 0% 100% 0%)",
    duration: 0.6,
    ease: "power4.inOut",
    onComplete: () => (menu.style.pointerEvents = "none"),
  });
  qs("#burger").setAttribute("aria-expanded", "false");
  if (lenis) lenis.start();
}
function initMenu() {
  qs("#burger").addEventListener("click", () => {
    document.body.classList.contains("menu-open") ? closeMenu() : openMenu();
  });
}

/* ------------------------------------------------------------
   PROGRESS BAR
------------------------------------------------------------ */
function initProgress() {
  gsap.to("#progressBar", {
    scaleX: 1,
    ease: "none",
    scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
  });
}

/* ------------------------------------------------------------
   HERO INTRO
------------------------------------------------------------ */
function heroIntro() {
  const lines = qsa(".hero__title .line");
  const tl = gsap.timeline({ defaults: { ease: "power4.out" } });

  lines.forEach((line, i) => {
    const words = qsa(".word-inner", line);
    tl.from(
      words,
      {
        yPercent: 125,
        x: -22,
        rotation: -3,
        scale: 0.9,
        autoAlpha: 0,
        filter: "blur(6px)",
        duration: 1.15,
        stagger: 0.09,
      },
      i * 0.25
    );
  });

  tl.from("[data-hero-fade]", { y: 22, autoAlpha: 0, duration: 1, stagger: 0.12 }, 0.45)
    .fromTo(
      ".hero__media",
      { clipPath: "inset(100% 0% 0% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "power4.inOut" },
      0.15
    )
    .from(".hero__media img", { scale: 1.32, duration: 1.7, ease: "power3.out" }, 0.15);

  if (reduced) tl.progress(1);
  return tl;
}

/* ------------------------------------------------------------
   BOOT
------------------------------------------------------------ */
function boot() {
  wrapHeroLines();
  initMagnetic();
  initMarquees();
  initRotateFocus();
  initParallax();
  initReveals();
  initProjects();
  initBackdrop();
  initDarkTracking();
  initMenu();
  initProgress();
  qs("#year").textContent = new Date().getFullYear();
}

boot();
heroIntro();
ScrollTrigger.refresh();
window.addEventListener("load", () => ScrollTrigger.refresh());
