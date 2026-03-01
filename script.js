/**
 * ITZFIZZ — script.js
 * GSAP-powered scroll & entrance animations
 */

(function () {
  "use strict";

  /* ─────────────────────────────────────────
     1. GSAP + ScrollTrigger Registration
  ───────────────────────────────────────── */
  gsap.registerPlugin(ScrollTrigger);

  /* ─────────────────────────────────────────
     2. UTILITIES
  ───────────────────────────────────────── */

  /**
   * Linear interpolation — used for smooth car movement
   */
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  /* ─────────────────────────────────────────
     3. NAV SCROLL EFFECT
  ───────────────────────────────────────── */
  const nav = document.getElementById("nav");

  ScrollTrigger.create({
    start: "100px top",
    onEnter: () => nav.classList.add("scrolled"),
    onLeaveBack: () => nav.classList.remove("scrolled"),
  });

  /* ─────────────────────────────────────────
     4. HERO ENTRANCE ANIMATION (page load)
  ───────────────────────────────────────── */
  const chars = document.querySelectorAll(".char:not(.space)");
  const stats = document.querySelectorAll(".stat");
  const scene = document.getElementById("scene");
  const scrollHint = document.getElementById("scrollHint");

  // Master timeline
  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

  // --- Characters stagger in ---
  tl.to(chars, {
    opacity: 1,
    y: 0,
    duration: 1.1,
    stagger: {
      each: 0.045,
      ease: "power3.out",
    },
  });

  // --- Car scene drops in ---
  tl.fromTo(
    scene,
    { y: 80, opacity: 0, scale: 0.92 },
    { y: 0, opacity: 1, scale: 1, duration: 1.2, ease: "expo.out" },
    "-=0.7"
  );

  // --- Stats rise in one by one ---
  tl.to(
    stats,
    {
      opacity: 1,
      y: 0,
      duration: 0.7,
      stagger: 0.12,
      ease: "back.out(1.4)",
    },
    "-=0.5"
  );

  // --- Scroll hint fades in ---
  tl.to(
    scrollHint,
    { opacity: 1, duration: 0.6 },
    "-=0.2"
  );

  /* ─────────────────────────────────────────
     5. SCROLL-BASED CAR ANIMATION (core)
     Car moves forward (translateX) and slightly
     up as user scrolls, tied to scroll progress.
  ───────────────────────────────────────── */
  const carEl = scene;

  // Current and target interpolated values
  let currentX = 0, targetX = 0;
  let currentY = 0, targetY = 0;
  let currentRotate = 0, targetRotate = 0;
  let currentScale = 1, targetScale = 1;
  let rafId = null;
  let animRunning = false;

  function getScrollProgress() {
    const scrollY = window.scrollY;
    const maxScroll = document.body.scrollHeight - window.innerHeight;
    return Math.min(scrollY / Math.max(maxScroll * 0.35, 1), 1); // saturate at 35% scroll
  }

  function updateCarTarget() {
    const p = getScrollProgress(); // 0 → 1

    // Ease the progress value for more dramatic feel at start
    const ep = 1 - Math.pow(1 - p, 2.5);

    targetX = ep * 55;          // move right 55% of container
    targetY = ep * -80;         // lift up 80px
    targetRotate = ep * -3;     // subtle tilt
    targetScale = 1 + ep * 0.08; // slight zoom
  }

  function tick() {
    const lerpFactor = 0.065; // smoothing (lower = more fluid/laggy)

    currentX = lerp(currentX, targetX, lerpFactor);
    currentY = lerp(currentY, targetY, lerpFactor);
    currentRotate = lerp(currentRotate, targetRotate, lerpFactor);
    currentScale = lerp(currentScale, targetScale, lerpFactor);

    gsap.set(carEl, {
      x: `${currentX}%`,
      y: currentY,
      rotation: currentRotate,
      scale: currentScale,
    });

    // Stop RAF if values have converged
    const threshold = 0.001;
    if (
      Math.abs(currentX - targetX) > threshold ||
      Math.abs(currentY - targetY) > threshold ||
      Math.abs(currentRotate - targetRotate) > threshold ||
      Math.abs(currentScale - targetScale) > threshold
    ) {
      rafId = requestAnimationFrame(tick);
    } else {
      animRunning = false;
      rafId = null;
    }
  }

  function startTick() {
    if (!animRunning) {
      animRunning = true;
      rafId = requestAnimationFrame(tick);
    }
  }

  window.addEventListener("scroll", () => {
    updateCarTarget();
    startTick();
  }, { passive: true });

  /* ─────────────────────────────────────────
     6. SCROLL PARALLAX — Headline chars
     Each character drifts at a slightly
     different speed creating a depth effect
  ───────────────────────────────────────── */
  chars.forEach((char, i) => {
    const speed = 0.04 + (i % 5) * 0.012;
    gsap.to(char, {
      y: () => -(window.scrollY * speed),
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: 1.5,
      },
    });
  });

  /* ─────────────────────────────────────────
     7. STATS PARALLAX — stats lift slightly
  ───────────────────────────────────────── */
  gsap.to(".hero__stats", {
    y: -60,
    opacity: 0,
    ease: "none",
    scrollTrigger: {
      trigger: ".hero",
      start: "30% top",
      end: "bottom top",
      scrub: true,
    },
  });

  /* ─────────────────────────────────────────
     8. AMBIENT BLOBS — subtle drift
  ───────────────────────────────────────── */
  gsap.to(".hero__blob--1", {
    x: 80,
    y: 60,
    duration: 8,
    ease: "sine.inOut",
    yoyo: true,
    repeat: -1,
  });

  gsap.to(".hero__blob--2", {
    x: -60,
    y: -40,
    duration: 10,
    ease: "sine.inOut",
    yoyo: true,
    repeat: -1,
  });

  gsap.to(".hero__blob--3", {
    scale: 1.2,
    duration: 6,
    ease: "sine.inOut",
    yoyo: true,
    repeat: -1,
  });

  /* ─────────────────────────────────────────
     9. FEATURES SECTION — scroll reveal
  ───────────────────────────────────────── */
  gsap.to(".features__heading", {
    opacity: 1,
    y: 0,
    duration: 0.9,
    ease: "expo.out",
    scrollTrigger: {
      trigger: ".features",
      start: "top 80%",
    },
  });

  // Set initial state for heading
  gsap.set(".features__heading", { opacity: 0, y: 40 });
  gsap.set(".features__tag", { opacity: 0, y: 20 });

  gsap.to(".features__tag", {
    opacity: 1,
    y: 0,
    duration: 0.7,
    ease: "expo.out",
    scrollTrigger: {
      trigger: ".features",
      start: "top 80%",
    },
  });

  // Feature cards stagger in
  gsap.to(".feature-card", {
    opacity: 1,
    y: 0,
    duration: 0.75,
    stagger: 0.12,
    ease: "back.out(1.2)",
    scrollTrigger: {
      trigger: ".features__grid",
      start: "top 85%",
    },
  });

  /* ─────────────────────────────────────────
     10. SCROLL HINT — hide after first scroll
  ───────────────────────────────────────── */
  window.addEventListener("scroll", () => {
    if (window.scrollY > 80) {
      gsap.to(scrollHint, { opacity: 0, y: 10, duration: 0.4 });
    }
  }, { passive: true, once: true });

  /* ─────────────────────────────────────────
     11. CURSOR GLOW (desktop only)
  ───────────────────────────────────────── */
  if (window.matchMedia("(pointer: fine)").matches) {
    const glow = document.createElement("div");
    glow.style.cssText = `
      position: fixed;
      width: 300px;
      height: 300px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(232,201,106,0.06) 0%, transparent 70%);
      pointer-events: none;
      z-index: 9999;
      transform: translate(-50%, -50%);
      transition: opacity 0.3s;
      will-change: transform;
    `;
    document.body.appendChild(glow);

    let mx = 0, my = 0;
    let gx = 0, gy = 0;

    window.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
    }, { passive: true });

    function moveCursor() {
      gx = lerp(gx, mx, 0.08);
      gy = lerp(gy, my, 0.08);
      glow.style.left = gx + "px";
      glow.style.top = gy + "px";
      requestAnimationFrame(moveCursor);
    }
    moveCursor();
  }

  /* ─────────────────────────────────────────
     12. RESIZE HANDLER
  ───────────────────────────────────────── */
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      ScrollTrigger.refresh();
      updateCarTarget();
    }, 200);
  });

})();
