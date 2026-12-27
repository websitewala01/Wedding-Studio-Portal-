/* ==========================================================================
   Template 07: Royal Mint Floral Doors & Udaipur Swing
   Interactive Engine + Hybrid 3D Video Opening
   ========================================================================== */
(function () {
  "use strict";

  const cfg = typeof INVITATION_CONFIG !== "undefined" ? INVITATION_CONFIG : null;
  if (!cfg) return;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // ------------------------------------------------------------------------
  // 1. Hydrate Content from INVITATION_CONFIG
  // ------------------------------------------------------------------------
  function hydrate() {
    const coupleLine = `${cfg.couple.brideFirst} <span class="mfs-amp">&amp;</span> ${cfg.couple.groomFirst}`;
    const heroNames = `${cfg.couple.brideFirst} <span class="mfs-hero-amp">&amp;</span><br>${cfg.couple.groomFirst}`;

    $("#mfsCoverBlessing").textContent = cfg.blessingHindi;
    $("#mfsCoverNames").innerHTML = coupleLine;
    $("#mfsCoverMeta").textContent = `${cfg.weddingDateDisplay} • ${cfg.city}`;

    $("#mfsHeroMantra").textContent = cfg.ganeshMantra;
    $("#mfsHeroNames").innerHTML = heroNames;
    $("#mfsHeroDate").textContent = `${cfg.weddingDateDisplay} • ${cfg.city}`;

    // Background artworks
    const coverUrl = `url('${cfg.assets.coverDoors}')`;
    const heroUrl = `url('${cfg.assets.heroSwing}')`;
    $("#mfsDoorLeft").style.backgroundImage = coverUrl;
    $("#mfsDoorRight").style.backgroundImage = coverUrl;
    $("#mfsGarlandBackdrop").style.backgroundImage = heroUrl;
    $("#mfsHero").style.backgroundImage = heroUrl;

    // Invitation Scroll
    $("#mfsLetterBody").textContent = cfg.invitationLetter.body;
    $("#mfsBrideName").textContent = cfg.couple.brideFirst;
    $("#mfsBrideLast").textContent = cfg.couple.brideLast;
    $("#mfsBrideParents").textContent = cfg.couple.brideParents;
    $("#mfsGroomName").textContent = cfg.couple.groomFirst;
    $("#mfsGroomLast").textContent = cfg.couple.groomLast;
    $("#mfsGroomParents").textContent = cfg.couple.groomParents;
    $("#mfsLetterSign").textContent = `${cfg.invitationLetter.signOff} ${cfg.invitationLetter.signOffSub}`;

    // Calendar
    $("#mfsCalBanner").style.backgroundImage = `url('${cfg.venue.image}')`;
    $("#mfsCalBadge").textContent = cfg.calendar.badgeShort;
    $("#mfsCalMonth").textContent = `${cfg.calendar.monthName} ${cfg.calendar.year}`;
    $("#mfsCalDayLabel").textContent = cfg.weddingDayLabel;
    buildCalendarGrid();

    // Celebrations Pavilions
    const pavList = $("#mfsPavilionList");
    pavList.innerHTML = cfg.celebrations
      .map(
        (ev, idx) => `
      <article class="mfs-pavilion mfs-reveal" data-theme="${ev.theme}" data-idx="${idx}">
        <div class="mfs-pavilion-dome">✦ ${ev.title} ✦</div>
        <div class="mfs-pavilion-body">
          <div class="mfs-pavilion-curtains" aria-hidden="true">
            <div class="mfs-curtain-half mfs-curtain-half--left"></div>
            <div class="mfs-curtain-half mfs-curtain-half--right"></div>
          </div>
          <div class="mfs-curtain-medallion">Tap to open ${ev.title}</div>
          <h3 class="mfs-pavilion-title">${ev.title}</h3>
          <div class="mfs-pavilion-time">${ev.dateTime}</div>
          <div class="mfs-pavilion-venue">${ev.venue}</div>
          <p class="mfs-pavilion-note">${ev.note}</p>
          <button type="button" class="mfs-btn-outline mfs-ev-ics" data-ev="${ev.id}">+ Add to calendar</button>
        </div>
      </article>`
      )
      .join("");

    // Little Moments
    $("#mfsMomentsList").innerHTML = cfg.littleMoments
      .map(
        (m) => `
      <figure class="mfs-moment-item mfs-reveal">
        <div class="mfs-medallion"><img src="${m.image}" alt="${m.caption}" loading="lazy"></div>
        <figcaption class="mfs-moment-caption">${m.caption}</figcaption>
      </figure>`
      )
      .join("");

    // Dress Code
    $("#mfsWearGrid").innerHTML = cfg.dressCode
      .map(
        (d) => `
      <div class="mfs-wear-card mfs-reveal">
        <h3>${d.heading}</h3>
        <p>${d.description}</p>
      </div>`
      )
      .join("");

    // Venue
    $("#mfsVenueImg").src = cfg.venue.image;
    $("#mfsVenueName").textContent = cfg.venue.name;
    $("#mfsVenueAddr").textContent = cfg.venue.address;
    $("#mfsVenueNote").textContent = cfg.venue.note;
    $("#mfsVenueMapBtn").href = cfg.venue.mapUrl;

    // RSVP
    $("#mfsRsvpDeadline").textContent = cfg.rsvp.deadline;
    $("#mfsPostcardDear").textContent = `Dear ${cfg.couple.brideFirst} & ${cfg.couple.groomFirst}`;
    $("#mfsEventChecks").innerHTML = cfg.celebrations
      .map(
        (ev) => `
      <label class="mfs-check-item">
        <input type="checkbox" name="events" value="${ev.title}" checked>
        <span>${ev.title}</span>
      </label>`
      )
      .join("");

    // Finale & Blended Royal Wedding Studio Footer
    $("#mfsFinaleNames").innerHTML = `${cfg.couple.brideFirst} <span>&amp;</span> ${cfg.couple.groomFirst}`;
    $("#mfsRwsBrand").textContent = cfg.promoFooter.brandName;
    $("#mfsRwsTagline").textContent = cfg.promoFooter.tagline;
    $("#mfsRwsWebsite").href = cfg.promoFooter.websiteUrl;
    $("#mfsRwsWebsite").textContent = cfg.promoFooter.ctaText;
    const waMsg = encodeURIComponent(
      `Hello ${cfg.promoFooter.brandName}! I loved the "${cfg.couple.brideFirst} & ${cfg.couple.groomFirst}" Royal Mint Floral Udaipur invitation template and would like one for my wedding.`
    );
    $("#mfsRwsWa").href = `https://wa.me/${cfg.promoFooter.whatsappNumber}?text=${waMsg}`;
  }

  function buildCalendarGrid() {
    const grid = $("#mfsCalGrid");
    const dows = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
    let html = dows.map((d) => `<div class="mfs-cal-dow">${d}</div>`).join("");

    const firstDay = new Date(cfg.calendar.year, cfg.calendar.monthIndex, 1).getDay();
    const totalDays = new Date(cfg.calendar.year, cfg.calendar.monthIndex + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
      html += `<div class="mfs-cal-day"></div>`;
    }
    for (let d = 1; d <= totalDays; d++) {
      if (d === cfg.calendar.highlightDay) {
        html += `
        <div class="mfs-cal-day is-target">
          <span>${d}</span>
          <svg class="mfs-heart-svg" viewBox="0 0 40 40" aria-hidden="true">
            <path class="mfs-heart-path" d="M20 34 C10 26 4 20 5 13 C6 7 12 5 17 8 C19 9.5 20 11.5 20 11.5 C20 11.5 21 9.5 23 8 C28 5 34 7 35 13 C36 20 30 26 20 34 Z" />
          </svg>
        </div>`;
      } else {
        html += `<div class="mfs-cal-day">${d}</div>`;
      }
    }
    grid.innerHTML = html;
  }

  // ------------------------------------------------------------------------
  // 2. Hybrid 3D Video Opening Engine (Lazy-Load MP4 + CSS 3D Fallback)
  // ------------------------------------------------------------------------
  const openingEl = $("#mfsOpening");
  const videoEl = $("#mfsOpeningVideo");
  let openingStarted = false;

  function dismissOpening() {
    openingEl.classList.add("is-dismissed");
    document.body.classList.remove("mfs-locked");
  }

  function runCss3DFallback() {
    openingEl.classList.add("is-turning");
    setTimeout(() => {
      openingEl.classList.add("is-opening", "is-doors-open");
    }, 360);
    setTimeout(() => {
      openingEl.classList.add("is-garland-open");
    }, 1050);
    setTimeout(dismissOpening, 2050);
  }

  function startOpening() {
    if (openingStarted) return;
    openingStarted = true;
    startMusicIfNeeded();

    const vidUrl = (cfg.openingVideoUrl || "").trim();
    if (vidUrl && videoEl) {
      openingEl.classList.add("is-turning", "is-opening");
      if (!videoEl.src) {
        videoEl.src = vidUrl;
      }
      videoEl.currentTime = 0;
      videoEl.classList.add("is-active");
      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise.catch(() => {
          videoEl.classList.remove("is-active");
          runCss3DFallback();
        });
      }
      videoEl.onended = () => dismissOpening();
      videoEl.onerror = () => {
        videoEl.classList.remove("is-active");
        runCss3DFallback();
      };
    } else {
      runCss3DFallback();
    }
  }

  function replayOpening() {
    openingStarted = false;
    window.scrollTo({ top: 0, behavior: "instant" });
    openingEl.classList.remove("is-dismissed", "is-turning", "is-opening", "is-doors-open", "is-garland-open");
    if (videoEl) {
      videoEl.pause();
      videoEl.classList.remove("is-active");
    }
    document.body.classList.add("mfs-locked");
  }

  // ------------------------------------------------------------------------
  // 3. Ambient Web Audio Melody (Zero External MP3 Dependencies)
  // ------------------------------------------------------------------------
  let audioCtx = null;
  let musicTimer = null;
  let isPlaying = false;
  const musicBtn = $("#mfsMusicBtn");

  function playNote(freq, startOffset, duration) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime + startOffset);
    gain.gain.setValueAtTime(0.0001, audioCtx.currentTime + startOffset);
    gain.gain.exponentialRampToValueAtTime(0.045, audioCtx.currentTime + startOffset + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + startOffset + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(audioCtx.currentTime + startOffset);
    osc.stop(audioCtx.currentTime + startOffset + duration + 0.05);
  }

  function startMusic() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      if (isPlaying) return;
      isPlaying = true;
      musicBtn.classList.add("is-playing");
      musicBtn.setAttribute("aria-pressed", "true");
      const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0];
      let step = 0;
      const tick = () => {
        if (!isPlaying) return;
        playNote(scale[step % scale.length], 0, 1.4);
        step++;
      };
      tick();
      musicTimer = setInterval(tick, 950);
    } catch (e) {
      // Audio blocked by browser policy
    }
  }

  function stopMusic() {
    isPlaying = false;
    if (musicTimer) clearInterval(musicTimer);
    musicTimer = null;
    musicBtn.classList.remove("is-playing");
    musicBtn.setAttribute("aria-pressed", "false");
  }

  function startMusicIfNeeded() {
    if (!isPlaying) startMusic();
  }

  // ------------------------------------------------------------------------
  // 4. Canvas Falling Rose Petals on Hero
  // ------------------------------------------------------------------------
  function initPetals() {
    const canvas = $("#mfsPetalsCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = (canvas.width = canvas.offsetWidth);
    let h = (canvas.height = canvas.offsetHeight);

    window.addEventListener("resize", () => {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    });

    const colors = ["rgba(219,88,125,0.65)", "rgba(244,165,187,0.72)", "rgba(255,244,232,0.75)"];
    const petals = Array.from({ length: 22 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 3 + Math.random() * 4.5,
      vy: 0.45 + Math.random() * 0.75,
      vx: -0.35 + Math.random() * 0.7,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.03,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const p of petals) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.y * 0.02) * 0.35;
        p.rot += p.vrot;
        if (p.y > h + 12) {
          p.y = -10;
          p.x = Math.random() * w;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 1.35, p.r * 0.75, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      requestAnimationFrame(draw);
    }
    draw();
  }

  // ------------------------------------------------------------------------
  // 5. Countdown Timer & ICS Calendar Download
  // ------------------------------------------------------------------------
  function startCountdown() {
    const target = new Date(cfg.dateISO).getTime();
    function update() {
      const diff = Math.max(0, target - Date.now());
      const days = Math.floor(diff / 86400000);
      const hrs = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      $("#cdDays").textContent = String(days).padStart(2, "0");
      $("#cdHours").textContent = String(hrs).padStart(2, "0");
      $("#cdMins").textContent = String(mins).padStart(2, "0");
      $("#cdSecs").textContent = String(secs).padStart(2, "0");
    }
    update();
    setInterval(update, 1000);
  }

  function downloadICS(title, dtStart, dtEnd, location, desc) {
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Royal Wedding Studio//Invitation//EN",
      "BEGIN:VEVENT",
      `SUMMARY:${title}`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      `LOCATION:${location}`,
      `DESCRIPTION:${desc}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // ------------------------------------------------------------------------
  // 6. Wire Interactions & Scroll Observers
  // ------------------------------------------------------------------------
  function bindEvents() {
    $("#mfsClaspBtn").addEventListener("click", startOpening);
    $("#mfsSkipBtn").addEventListener("click", dismissOpening);
    $("#mfsReplayBtn").addEventListener("click", replayOpening);
    $("#mfsBackTop").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

    musicBtn.addEventListener("click", () => {
      if (isPlaying) stopMusic();
      else startMusic();
    });

    // Unrolling Golden Scroll
    const scrollCard = $("#mfsScrollCard");
    scrollCard.addEventListener("click", () => scrollCard.classList.toggle("is-unrolled"));

    // Main Wedding ICS
    $("#mfsSaveDateIcs").addEventListener("click", () => {
      downloadICS(
        `${cfg.couple.brideFirst} & ${cfg.couple.groomFirst} Wedding`,
        "20301122T170000",
        "20301122T230000",
        `${cfg.venue.name}, ${cfg.city}`,
        cfg.invitationLetter.body
      );
    });

    // Interactive Pavilion Curtains + Per-event ICS
    $$(".mfs-pavilion").forEach((card) => {
      card.addEventListener("click", (e) => {
        if (e.target.closest(".mfs-ev-ics")) return;
        card.classList.toggle("is-open");
      });
    });

    $$(".mfs-ev-ics").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const ev = cfg.celebrations.find((c) => c.id === btn.dataset.ev);
        if (!ev) return;
        downloadICS(
          `${cfg.couple.brideFirst} & ${cfg.couple.groomFirst} — ${ev.title}`,
          ev.icsStart,
          ev.icsEnd,
          `${ev.venue}, ${cfg.city}`,
          ev.note
        );
      });
    });

    // Interactive Emerald Envelope RSVP
    const envClosed = $("#mfsEnvClosed");
    const rsvpForm = $("#mfsRsvpForm");
    envClosed.addEventListener("click", () => {
      envClosed.style.display = "none";
      rsvpForm.classList.add("is-open");
    });

    let attendance = "Yes, gladly";
    $$(".mfs-radio-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        $$(".mfs-radio-chip").forEach((c) => c.classList.remove("is-selected"));
        chip.classList.add("is-selected");
        attendance = chip.dataset.val;
      });
    });

    let guests = 1;
    const guestVal = $("#mfsGuestCount");
    $("#mfsGuestMinus").addEventListener("click", () => {
      guests = Math.max(1, guests - 1);
      guestVal.textContent = guests;
    });
    $("#mfsGuestPlus").addEventListener("click", () => {
      guests = Math.min(10, guests + 1);
      guestVal.textContent = guests;
    });

    rsvpForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = ($("#mfsGuestName").value || "").trim();
      const feedback = $("#mfsRsvpFeedback");
      if (!name) {
        feedback.textContent = "Please enter your name to send your reply.";
        return;
      }
      const selectedEvents = $$("input[name='events']:checked", rsvpForm).map((i) => i.value);
      const wish = ($("#mfsGuestWish").value || "").trim();
      const msg = [
        `Wedding RSVP for ${cfg.couple.brideFirst} & ${cfg.couple.groomFirst}`,
        `Name: ${name}`,
        `Attending: ${attendance}`,
        `Guests: ${guests}`,
        `Celebrations: ${selectedEvents.join(", ") || "None"}`,
        wish ? `Blessings: ${wish}` : ""
      ]
        .filter(Boolean)
        .join("\n");
      feedback.textContent = `Thank you, ${name}! Opening WhatsApp to send your reply...`;
      window.open(`https://wa.me/${cfg.rsvp.whatsappNumber}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    });

    // Intersection Observer for Reveal + Auto-Unroll Scroll + Auto-Draw Heart
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            if (entry.target.id === "mfsScrollCard") {
              setTimeout(() => entry.target.classList.add("is-unrolled"), 350);
            }
          }
        });
      },
      { threshold: 0.22 }
    );

    $$(".mfs-reveal, #mfsScrollCard, #mfsCalCard").forEach((el) => io.observe(el));
  }

  hydrate();
  initPetals();
  startCountdown();
  bindEvents();
})();
