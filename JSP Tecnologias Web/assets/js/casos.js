gsap.registerPlugin(ScrollTrigger);

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const header = document.querySelector("#header");
let lastY = 0;

const darkBand = document.querySelector(".case-marquee");
window.addEventListener("scroll", () => {
  const y = window.scrollY;
  if (header) header.classList.toggle("is-hidden", y > lastY && y > 140);
  if (darkBand) {
    const r = darkBand.getBoundingClientRect();
    document.body.classList.toggle("on-dark", r.bottom > 78 && r.top < 104);
  }
  lastY = y;
}, { passive: true });

gsap.to("#progressBar", {
  scaleX: 1,
  ease: "none",
  scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
});

const track = document.querySelector("[data-case-marquee]");
if (track) {
  track.innerHTML += track.innerHTML;
  if (!reduced) {
    gsap.to(track, { xPercent: -50, duration: 24, ease: "none", repeat: -1 });
  }
}

if (!reduced) {
  document.querySelectorAll(".case-hero").forEach((section) => {
    const logo = section.querySelector(".case-hero__logo");
    const card = section.querySelector(".case-hero__card");
    const content = section.querySelector(".case-hero__content");
    if (logo) {
      gsap.to(logo, { y: -14, rotate: -2, duration: 3, ease: "sine.inOut", yoyo: true, repeat: -1 });
    }
    if (card) {
      gsap.to(card, {
        yPercent: -8,
        ease: "none",
        scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: true },
      });
    }
    if (content) {
      gsap.from(content.querySelectorAll("[data-case-reveal]"), {
        y: 36,
        autoAlpha: 0,
        duration: 0.9,
        stagger: 0.09,
        ease: "power3.out",
        scrollTrigger: { trigger: content, start: "top 85%" },
      });
    }
  });
  document.querySelectorAll(".case-gallery").forEach((gallery) => {
    gsap.from(gallery.children, {
      y: 36,
      autoAlpha: 0,
      duration: 0.9,
      stagger: 0.14,
      ease: "power3.out",
      scrollTrigger: { trigger: gallery, start: "top 88%" },
    });
  });
  gsap.from(".case-dev", {
    y: 32,
    autoAlpha: 0,
    duration: 0.8,
    stagger: 0.1,
    ease: "power3.out",
    scrollTrigger: { trigger: ".case-devs__list", start: "top 85%" },
  });
}

const lightbox = document.querySelector("[data-lightbox]");
const lightboxImg = document.querySelector("[data-lightbox-img]");
const lightboxClose = document.querySelector("[data-lightbox-close]");

function openLightbox(img) {
  if (!lightbox || !lightboxImg) return;
  lightboxImg.src = img.currentSrc || img.src;
  lightboxImg.alt = img.alt || "";
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  if (reduced) {
    lightbox.style.opacity = "1";
    lightbox.style.visibility = "visible";
  } else {
    gsap.to(lightbox, { autoAlpha: 1, duration: 0.35, ease: "power2.out" });
    gsap.fromTo(lightboxImg, { scale: 0.9, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.45, ease: "power3.out" });
  }
}

function closeLightbox() {
  if (!lightbox) return;
  const finish = () => {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    if (lightboxImg) lightboxImg.removeAttribute("src");
  };
  if (reduced) {
    lightbox.style.opacity = "0";
    lightbox.style.visibility = "hidden";
    finish();
  } else {
    gsap.to(lightbox, { autoAlpha: 0, duration: 0.3, ease: "power2.in", onComplete: finish });
  }
}

document.querySelectorAll(".case-gallery__item img, .case-hero__logo").forEach((img) => {
  img.addEventListener("click", () => openLightbox(img));
});
if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
if (lightbox) lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();
