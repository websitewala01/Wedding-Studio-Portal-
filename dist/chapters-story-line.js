/* ==========================================================================
   Six Chapters, One Story — 60fps Hand-Drawn "Journey" S-Curve
   Pre-sampled path lookup table, IntersectionObserver gating, zero SVG filter lag
   ========================================================================== */
(() => {
  const VIEWBOX = { w: 1000, h: 1000 };

  // Hand-drawn organic S-curve path (baked subtle sketch feel directly in curve — 0 CPU filter cost)
  const JOURNEY_PATH_D =
    "M 342 26 " +
    "C 248 24, 132 58, 115 112 " +
    "C 100 158, 150 185, 232 197 " +
    "C 332 212, 422 248, 518 274 " +
    "C 644 310, 856 340, 888 432 " +
    "C 914 510, 742 544, 522 598 " +
    "C 344 642, 134 684, 124 756 " +
    "C 114 824, 344 866, 614 906 " +
    "C 754 926, 846 954, 896 984";

  // Subtle hand-sketched secondary pencil echo offset slightly for authentic ink feel
  const JOURNEY_ECHO_D =
    "M 340 29 " +
    "C 245 28, 136 62, 118 115 " +
    "C 104 161, 154 188, 235 200 " +
    "C 336 215, 425 251, 521 277 " +
    "C 646 313, 859 344, 891 435 " +
    "C 917 513, 745 547, 525 601 " +
    "C 347 645, 137 687, 127 759 " +
    "C 117 827, 347 869, 617 909 " +
    "C 756 929, 848 957, 898 986";

  const CHAPTER_SLOTS = [
    { xPct: 21, yPct: 15.0, t: 0.08, tilt: -1.4, caption: "The Promise" },
    { xPct: 53, yPct: 27.5, t: 0.25, tilt: 1.2,  caption: "Before Forever" },
    { xPct: 80, yPct: 43.0, t: 0.43, tilt: -1.2, caption: "Golden Glow" },
    { xPct: 51, yPct: 58.0, t: 0.60, tilt: 1.3,  caption: "Henna Art" },
    { xPct: 20, yPct: 74.0, t: 0.77, tilt: -1.4, caption: "Rhythm & Lights" },
    { xPct: 63, yPct: 88.5, t: 0.90, tilt: 1.1,  caption: "Sacred Vows" }
  ];

  const STEP_LABELS = ["01", "02", "03", "04", "05", "06"];
  const SAMPLES = 160;
  const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const easeOutCubic = x => {
    const t = 1 - clamp01(x);
    return 1 - t * t * t;
  };

  function initChaptersJourney() {
    const track = document.querySelector(".story-track");
    const gallery = track && track.querySelector(".story-gallery");
    const deck = document.getElementById("bento-portfolio-grid");
    if (!track || !gallery || !deck) return;

    const cards = Array.from(deck.querySelectorAll(".ritual-card"));
    if (cards.length < 6) return;
    if (deck.dataset.journeyReady === "1") return;
    deck.dataset.journeyReady = "1";
    deck.classList.add("chapters-journey-stage");

    gallery.querySelectorAll(".chapters-controls-bar, .chapters-sub-kicker").forEach(el => el.remove());

    if (!deck.querySelector(".chapters-journey-label")) {
      const label = document.createElement("span");
      label.className = "chapters-journey-label";
      label.textContent = "Journey";
      deck.insertBefore(label, deck.firstChild);
    }

    cards.forEach((card, i) => {
      const slot = CHAPTER_SLOTS[i] || CHAPTER_SLOTS[CHAPTER_SLOTS.length - 1];
      card.style.setProperty("--cx", `${slot.xPct}%`);
      card.style.setProperty("--cy", `${slot.yPct}%`);

      if (!card.querySelector(".chapter-step-tag")) {
        const tag = document.createElement("span");
        tag.className = "chapter-step-tag";
        tag.textContent = STEP_LABELS[i] || String(i + 1).padStart(2, "0");
        card.appendChild(tag);
      }

      const sub = card.querySelector(".card-ink small");
      if (sub && slot.caption) sub.textContent = slot.caption;
      card.inert = false;
    });

    // Build pure GPU-friendly SVG (NO feTurbulence / feDisplacementMap CPU filters)
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "chapters-journey-svg");
    svg.setAttribute("viewBox", `0 0 ${VIEWBOX.w} ${VIEWBOX.h}`);
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");

    const defs = document.createElementNS(ns, "defs");
    const grad = document.createElementNS(ns, "linearGradient");
    grad.setAttribute("id", "chaptersJourneyGrad");
    grad.setAttribute("x1", "0%");
    grad.setAttribute("y1", "0%");
    grad.setAttribute("x2", "100%");
    grad.setAttribute("y2", "100%");

    const s1 = document.createElementNS(ns, "stop");
    s1.setAttribute("offset", "0%");
    s1.setAttribute("stop-color", "var(--line-stroke)");
    const s2 = document.createElementNS(ns, "stop");
    s2.setAttribute("offset", "52%");
    s2.setAttribute("stop-color", "var(--line-stroke-mid, var(--line-stroke))");
    const s3 = document.createElementNS(ns, "stop");
    s3.setAttribute("offset", "100%");
    s3.setAttribute("stop-color", "var(--line-stroke-end)");
    grad.append(s1, s2, s3);
    defs.appendChild(grad);
    svg.appendChild(defs);

    const ghost = document.createElementNS(ns, "path");
    ghost.setAttribute("class", "chapters-line-ghost");
    ghost.setAttribute("d", JOURNEY_PATH_D);
    svg.appendChild(ghost);

    const echo = document.createElementNS(ns, "path");
    echo.setAttribute("class", "chapters-line-echo");
    echo.setAttribute("d", JOURNEY_ECHO_D);
    svg.appendChild(echo);

    const active = document.createElementNS(ns, "path");
    active.setAttribute("class", "chapters-line-active");
    active.setAttribute("d", JOURNEY_PATH_D);
    svg.appendChild(active);

    const halo = document.createElementNS(ns, "circle");
    halo.setAttribute("class", "chapters-pen-halo");
    halo.setAttribute("r", "11");
    svg.appendChild(halo);

    const tip = document.createElementNS(ns, "circle");
    tip.setAttribute("class", "chapters-pen-tip");
    tip.setAttribute("r", "4");
    svg.appendChild(tip);

    deck.insertBefore(svg, deck.firstChild);

    // Seamless curved wave transition into #albums
    const albumsSec = document.getElementById("albums");
    if (albumsSec && !document.querySelector(".chapters-bottom-wave")) {
      const waveWrap = document.createElement("div");
      waveWrap.className = "chapters-bottom-wave";
      waveWrap.setAttribute("aria-hidden", "true");
      const wSvg = document.createElementNS(ns, "svg");
      wSvg.setAttribute("viewBox", "0 0 1440 120");
      wSvg.setAttribute("preserveAspectRatio", "none");
      wSvg.setAttribute("focusable", "false");
      const pBack = document.createElementNS(ns, "path");
      pBack.setAttribute("class", "wave-fill-back");
      pBack.setAttribute("d", "M0,74 C280,18 520,112 860,54 C1120,10 1310,66 1440,42 L1440,120 L0,120 Z");
      const pFront = document.createElementNS(ns, "path");
      pFront.setAttribute("class", "wave-fill-front");
      pFront.setAttribute("d", "M0,56 C320,116 640,8 980,68 C1190,104 1340,74 1440,56 L1440,120 L0,120 Z");
      wSvg.append(pBack, pFront);
      waveWrap.appendChild(wSvg);

      const prevEl = albumsSec.previousElementSibling;
      if (prevEl && prevEl.classList.contains("flow-edge")) prevEl.style.display = "none";
      albumsSec.parentNode.insertBefore(waveWrap, albumsSec);
    }

    // Pre-sample path length & lookup table ONCE on init (eliminates getPointAtLength during scroll!)
    const totalLen = active.getTotalLength();
    const echoLen = echo.getTotalLength();
    active.style.strokeDasharray = `${totalLen.toFixed(1)}`;
    active.style.strokeDashoffset = `${totalLen.toFixed(1)}`;
    echo.style.strokeDasharray = `${echoLen.toFixed(1)}`;
    echo.style.strokeDashoffset = `${echoLen.toFixed(1)}`;

    const ptsX = new Float32Array(SAMPLES + 1);
    const ptsY = new Float32Array(SAMPLES + 1);
    for (let k = 0; k <= SAMPLES; k++) {
      const pt = active.getPointAtLength((totalLen * k) / SAMPLES);
      ptsX[k] = pt.x;
      ptsY[k] = pt.y;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let currentProgress = -1;
    let targetProgress = 0;
    let rafId = 0;
    let isNearViewport = true;
    let cachedVh = window.innerHeight || 800;
    let cachedDeckH = deck.offsetHeight || 800;
    const lastCardEased = new Float32Array(cards.length).fill(-1);

    function sampleTip(p) {
      const idx = p * SAMPLES;
      const i0 = idx | 0;
      const i1 = i0 < SAMPLES ? i0 + 1 : SAMPLES;
      const frac = idx - i0;
      return {
        x: ptsX[i0] + (ptsX[i1] - ptsX[i0]) * frac,
        y: ptsY[i0] + (ptsY[i1] - ptsY[i0]) * frac
      };
    }

    function computeScrollProgress() {
      if (reduced.matches) return 1;
      const top = deck.getBoundingClientRect().top;
      const startY = cachedVh * 0.84;
      const endY = cachedVh * 0.72 - cachedDeckH;
      return clamp01((startY - top) / Math.max(1, startY - endY));
    }

    function applyVisualState(p) {
      const clampedP = reduced.matches ? 1 : clamp01(p);

      // 1. Update stroke-dashoffset directly (zero SVG filter rasterization)
      const inv = 1 - clampedP;
      active.style.strokeDashoffset = (totalLen * inv).toFixed(1);
      echo.style.strokeDashoffset = (echoLen * inv).toFixed(1);

      const showTip = clampedP > 0.01 && clampedP < 0.995;
      tip.classList.toggle("is-active", showTip);
      halo.classList.toggle("is-active", showTip);
      if (showTip) {
        const pt = sampleTip(clampedP);
        const cx = pt.x.toFixed(1);
        const cy = pt.y.toFixed(1);
        tip.setAttribute("cx", cx);
        tip.setAttribute("cy", cy);
        halo.setAttribute("cx", cx);
        halo.setAttribute("cy", cy);
      }

      // 2. Only mutate cards whose eased progress actually changed
      const revealSpan = 0.14;
      for (let i = 0; i < cards.length; i++) {
        const slot = CHAPTER_SLOTS[i] || CHAPTER_SLOTS[CHAPTER_SLOTS.length - 1];
        const local = reduced.matches ? 1 : clamp01((clampedP - (slot.t - 0.04)) / revealSpan);
        const eased = easeOutCubic(local);
        if (Math.abs(eased - lastCardEased[i]) < 0.002) continue;
        lastCardEased[i] = eased;

        const card = cards[i];
        const slideY = (1 - eased) * 50;
        const scale = 0.93 + 0.07 * eased;
        const tilt = slot.tilt * eased;
        const tx = `translate3d(-50%, calc(-50% + ${slideY.toFixed(1)}px), 0) scale(${scale.toFixed(3)}) rotate(${tilt.toFixed(2)}deg)`;

        card.style.opacity = eased.toFixed(3);
        card.style.setProperty("--card-tx", tx);
        card.style.transform = tx;
        card.classList.toggle("is-revealed", eased > 0.3);
      }
    }

    function tick() {
      rafId = 0;
      if (!isNearViewport && !reduced.matches) return;
      targetProgress = computeScrollProgress();
      const diff = targetProgress - currentProgress;
      if (Math.abs(diff) < 0.002 || reduced.matches) {
        currentProgress = targetProgress;
        applyVisualState(currentProgress);
      } else {
        currentProgress += diff * 0.22;
        applyVisualState(currentProgress);
        rafId = requestAnimationFrame(tick);
      }
    }

    function requestTick() {
      if (!isNearViewport && !reduced.matches) return;
      if (!rafId) rafId = requestAnimationFrame(tick);
    }

    // Only animate while Six Chapters section is within 250px of viewport
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        entries => {
          isNearViewport = entries[0]?.isIntersecting ?? true;
          if (isNearViewport) requestTick();
        },
        { rootMargin: "250px 0px" }
      );
      io.observe(track);
    }

    window.addEventListener("scroll", requestTick, { passive: true });
    window.addEventListener(
      "resize",
      () => {
        cachedVh = window.innerHeight || 800;
        cachedDeckH = deck.offsetHeight || 800;
        requestTick();
      },
      { passive: true }
    );
    reduced.addEventListener("change", requestTick);

    currentProgress = computeScrollProgress();
    applyVisualState(currentProgress);

    window.__RWS_CHAPTERS_STORY_LINE__ = {
      setProgress: p => {
        currentProgress = clamp01(p);
        targetProgress = currentProgress;
        applyVisualState(currentProgress);
      }
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initChaptersJourney, { once: true });
  } else {
    initChaptersJourney();
  }
})();
