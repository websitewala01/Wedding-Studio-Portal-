/* ==========================================================================
   Template 06: Royal Ruby Ribbon & Udaipur Parrots — Interactive Logic
   ========================================================================== */
(function () {
  "use strict";
  const cfg = window.RUBY_RIBBON_CONFIG;
  if (!cfg) return;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // ---------- 1. Populate Static Content ----------
  function populateContent() {
    document.title = `${cfg.brideFirst} & ${cfg.groomFirst} — ${cfg.name}`;
    $("#rr-cover-hindi").textContent = cfg.coverTagline;
    $("#rr-cover-bride").textContent = cfg.brideFirst;
    $("#rr-cover-groom").textContent = cfg.groomFirst;
    $("#rr-cover-date").textContent = cfg.dateLine;

    $("#rr-hero-blessing").textContent = cfg.blessingHindi;
    $("#rr-hero-sub").textContent = cfg.heroSubtitle;
    $("#rr-hero-bride").textContent = cfg.brideFirst;
    $("#rr-hero-groom").textContent = cfg.groomFirst;
    $("#rr-hero-date").textContent = cfg.dateLine;

    // Family letter
    const fl = cfg.familyLetter;
    $("#rr-letter-greeting").textContent = fl.greeting;
    $("#rr-letter-body").textContent = fl.body;
    $("#rr-fl-bride-first").textContent = cfg.brideFirst;
    $("#rr-fl-bride-last").textContent = fl.brideLast;
    $("#rr-fl-bride-of").textContent = fl.brideParentsLabel;
    $("#rr-fl-bride-parents").textContent = fl.brideParents;
    $("#rr-fl-groom-first").textContent = cfg.groomFirst;
    $("#rr-fl-groom-last").textContent = fl.groomLast;
    $("#rr-fl-groom-of").textContent = fl.groomParentsLabel;
    $("#rr-fl-groom-parents").textContent = fl.groomParents;
    $("#rr-letter-sign").textContent = fl.signoff;
    $("#rr-letter-sign-script").textContent = fl.signoffScript;

    // Wax seal & Calendar
    $("#rr-wax-seal").textContent = cfg.monogram;
    $("#rr-cal-month").innerHTML = `${cfg.calendarMonth} <span>${cfg.calendarYear}</span>`;
    buildCalendar();

    // Celebrations
    buildCelebrations();

    // Keepsakes
    buildKeepsakes();

    // Wedding Colours Fan
    buildColourFan();

    // Venue
    $("#rr-venue-name").textContent = cfg.venue.name;
    $("#rr-venue-addr").textContent = cfg.venue.address;
    $("#rr-venue-note").textContent = cfg.venue.note;
    $("#rr-dir-btn").href = cfg.venue.directionsUrl;

    // RSVP
    $("#rr-rsvp-deadline").textContent = cfg.rsvpDeadline;
    buildRsvpEvents();

    // Promotional Footer
    $("#rr-promo-title").textContent = cfg.promo.brand;
    $("#rr-promo-sub").textContent = cfg.promo.tagline;
    const promoCta = $("#rr-promo-cta");
    promoCta.textContent = cfg.promo.ctaText;
    promoCta.href = cfg.promo.url;
  }

  function buildCalendar() {
    const grid = $("#rr-cal-grid");
    const dows = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
    grid.innerHTML = dows.map((d) => `<div class="rr-cal-dow">${d}</div>`).join("");
    for (let i = 0; i < cfg.calendarStartDay; i++) {
      grid.insertAdjacentHTML("beforeend", `<div class="rr-cal-day"></div>`);
    }
    for (let day = 1; day <= cfg.calendarDaysInMonth; day++) {
      const isWed = day === cfg.weddingDayNumber;
      const heart = isWed
        ? `<svg class="rr-heart-svg" viewBox="0 0 40 36" aria-hidden="true">
             <path class="rr-heart-path" d="M20 31 C8 22 4 15 6 9 C8 4 15 4 20 10 C25 4 32 4 34 9 C36 15 32 22 20 31 Z"/>
           </svg>`
        : "";
      grid.insertAdjacentHTML(
        "beforeend",
        `<div class="rr-cal-day ${isWed ? "is-wedding-day" : ""}">${heart}<span>${day}</span></div>`
      );
    }
  }

  function getEventIconSvg(type) {
    if (type === "dholak") {
      return `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6"><ellipse cx="14" cy="24" rx="5" ry="11"/><ellipse cx="34" cy="24" rx="5" ry="11"/><path d="M14 13 L34 13 M14 35 L34 35 M18 14 L24 34 M24 14 L30 34"/></svg>`;
    }
    if (type === "haldi") {
      return `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M10 26 C10 34 17 38 24 38 C31 38 38 34 38 26 Z"/><path d="M16 26 C18 20 30 20 32 26"/><path d="M24 14 L24 18 M18 16 L20 19 M30 16 L28 19"/></svg>`;
    }
    if (type === "fire") {
      return `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M24 10 C28 18 32 21 30 28 C28 32 20 32 18 28 C16 21 20 18 24 10 Z"/><path d="M12 34 L36 34 L33 40 L15 40 Z"/></svg>`;
    }
    return `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M24 10 C30 16 32 24 24 36 C16 24 18 16 24 10 Z"/><circle cx="24" cy="22" r="3"/></svg>`;
  }

  function buildCelebrations() {
    const stack = $("#rr-event-stack");
    stack.innerHTML = cfg.celebrations
      .map(
        (ev) => `
      <article class="rr-curtain-card rr-theme-${ev.theme}" data-event-id="${ev.id}">
        <div class="rr-curtain-panel rr-curtain-left">
          <div class="rr-curtain-tie"><span class="rr-curtain-tassel"></span></div>
        </div>
        <div class="rr-curtain-panel rr-curtain-right">
          <div class="rr-curtain-tie"><span class="rr-curtain-tassel"></span></div>
        </div>
        <div class="rr-event-body">
          <div class="rr-event-icon">${getEventIconSvg(ev.icon)}</div>
          <h3 class="rr-event-name">${ev.name}</h3>
          <p class="rr-event-meta">${ev.date} • ${ev.time}</p>
          <p class="rr-event-venue">${ev.venue}</p>
          <p class="rr-event-note">${ev.note}</p>
          <button type="button" class="rr-event-cal" data-ics="${ev.id}">Add to calendar</button>
        </div>
        <span class="rr-curtain-hint">Tap to part curtains</span>
      </article>`
      )
      .join("");

    $$(".rr-curtain-card", stack).forEach((card) => {
      card.addEventListener("click", (e) => {
        if (e.target.closest(".rr-event-cal")) return;
        card.classList.toggle("is-parted");
      });
    });

    $$(".rr-event-cal", stack).forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const ev = cfg.celebrations.find((c) => c.id === btn.dataset.ics);
        if (ev) downloadIcs(`${cfg.brideFirst} & ${cfg.groomFirst} — ${ev.name}`, ev.isoStart, ev.isoEnd, ev.venue, ev.note);
      });
    });
  }

  function buildKeepsakes() {
    const list = $("#rr-keepsake-list");
    list.innerHTML = cfg.keepsakes
      .map(
        (k) => `
      <figure class="rr-polaroid">
        <div class="rr-polaroid-frame ${k.type === "circle" ? "is-circle" : ""}">
          <img src="${k.src}" alt="${k.caption}" loading="lazy" />
        </div>
        <figcaption class="rr-polaroid-caption">${k.caption}</figcaption>
      </figure>`
      )
      .join("");
  }

  function buildColourFan() {
    const stage = $("#rr-fan-stage");
    const swatches = cfg.colours.swatches;
    const angles = [-42, -21, 0, 21, 42];
    stage.innerHTML =
      swatches
        .map(
          (sw, i) => `
        <div class="rr-fan-blade" data-angle="${angles[i]}" title="${sw.name}"
             style="background: linear-gradient(180deg, ${sw.hex}, ${sw.accent}); z-index: ${i + 1};">
        </div>`
        )
        .join("") + `<div class="rr-fan-pin"></div>`;

    const toggleFan = (open) => {
      stage.dataset.open = open ? "1" : "0";
      $$(".rr-fan-blade", stage).forEach((b) => {
        b.style.transform = open ? `rotate(${b.dataset.angle}deg)` : "rotate(0deg)";
      });
    };
    stage.addEventListener("click", () => toggleFan(stage.dataset.open !== "1"));
    $("#rr-sunshine-title").textContent = cfg.colours.sunshineTitle;
    $("#rr-sunshine-text").textContent = cfg.colours.sunshineText;
    $("#rr-sunset-title").textContent = cfg.colours.sunsetTitle;
    $("#rr-sunset-text").textContent = cfg.colours.sunsetText;
  }

  function buildRsvpEvents() {
    const grid = $("#rr-rsvp-events");
    grid.innerHTML = cfg.celebrations
      .map(
        (ev) => `
      <label class="rr-check-item">
        <input type="checkbox" value="${ev.name} (${ev.shortDate})" checked />
        <span>${ev.name}<small>${ev.shortDate}</small></span>
      </label>`
      )
      .join("");
  }

  // ---------- 2. ICS Calendar Download ----------
  function downloadIcs(title, dtStart, dtEnd, location, description) {
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Royal Wedding Studio//Invitation//EN",
      "BEGIN:VEVENT",
      `SUMMARY:${title}`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      `LOCATION:${location}`,
      `DESCRIPTION:${description}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  // ---------- 3. Hybrid 3D Video Opening Engine ----------
  function initOpeningEngine() {
    const overlay = $("#rr-opening");
    const stage = $("#rr-opening-stage");
    const video = $("#rr-opening-video");
    const skipBtn = $("#rr-skip-btn");
    let opened = false;

    const dismiss = () => {
      if (opened) return;
      opened = true;
      overlay.classList.add("is-dismissed");
      document.body.style.overflow = "";
    };

    document.body.style.overflow = "hidden";

    if (cfg.openingVideoUrl) {
      video.src = cfg.openingVideoUrl;
      video.poster = cfg.openingVideoPoster || "";
      video.load();
    }

    const triggerOpen = () => {
      if (opened) return;
      startAmbientMusic(true);

      if (cfg.openingVideoUrl && video.readyState >= 2) {
        overlay.classList.add("is-playing");
        video.classList.add("is-active");
        const p = video.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => runCssFallback());
        }
        video.onended = () => dismiss();
        setTimeout(() => dismiss(), 9000);
      } else {
        runCssFallback();
      }
    };

    const runCssFallback = () => {
      overlay.classList.add("is-lifting");
      setTimeout(() => dismiss(), 1050);
    };

    stage.addEventListener("click", (e) => {
      if (e.target.closest("#rr-skip-btn")) return;
      triggerOpen();
    });
    skipBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      dismiss();
    });
  }

  // ---------- 4. Scroll-Triggered Reveals (Doors, Calendar Heart, Curtains, Fan) ----------
  function initScrollReveals() {
    const doors = $("#rr-doors-stage");
    doors.addEventListener("click", () => doors.classList.toggle("is-open"));

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          if (el.id === "rr-doors-stage") {
            setTimeout(() => el.classList.add("is-open"), 450);
          } else if (el.id === "rr-scroll-cal") {
            el.classList.add("is-visible");
          } else if (el.classList.contains("rr-curtain-card")) {
            setTimeout(() => el.classList.add("is-parted"), 260);
          } else if (el.id === "rr-fan-stage") {
            el.dataset.open = "1";
            $$(".rr-fan-blade", el).forEach((b) => {
              b.style.transform = `rotate(${b.dataset.angle}deg)`;
            });
          }
          io.unobserve(el);
        });
      },
      { threshold: 0.42 }
    );

    io.observe(doors);
    io.observe($("#rr-scroll-cal"));
    io.observe($("#rr-fan-stage"));
    $$(".rr-curtain-card").forEach((c) => io.observe(c));
  }

  // ---------- 5. Falling Rose Petals Canvas ----------
  function initPetals() {
    const canvas = $("#rr-petal-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const resize = () => {
      canvas.width = canvas.offsetWidth || 400;
      canvas.height = canvas.offsetHeight || 720;
    };
    resize();
    window.addEventListener("resize", resize);

    const petals = Array.from({ length: 18 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 3 + Math.random() * 4.5,
      vy: 0.35 + Math.random() * 0.55,
      vx: -0.25 + Math.random() * 0.5,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.02,
      color: Math.random() > 0.4 ? "rgba(180, 42, 74, 0.52)" : "rgba(232, 165, 178, 0.62)"
    }));

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      petals.forEach((p) => {
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.y * 0.015) * 0.35;
        p.rot += p.vrot;
        if (p.y > canvas.height + 10) {
          p.y = -10;
          p.x = Math.random() * canvas.width;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 1.4, p.r * 0.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  // ---------- 6. Gentle Web Audio Wedding Melody ----------
  let audioCtx = null;
  let musicTimer = null;
  let musicPlaying = false;

  function startAmbientMusic(silentIfRunning) {
    if (musicPlaying && silentIfRunning) return;
    const btn = $("#rr-fab-music");
    if (musicPlaying) {
      clearInterval(musicTimer);
      musicPlaying = false;
      btn.classList.remove("is-playing");
      return;
    }
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66];
      let step = 0;
      const playNote = () => {
        if (!musicPlaying) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.value = notes[step % notes.length];
        gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.045, audioCtx.currentTime + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.0008, audioCtx.currentTime + 1.35);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 1.4);
        step++;
      };
      musicPlaying = true;
      btn.classList.add("is-playing");
      playNote();
      musicTimer = setInterval(playNote, 1300);
    } catch (err) {
      // Ignore Web Audio restrictions
    }
  }

  // ---------- 7. RSVP & Floating Controls ----------
  function initInteractions() {
    $("#rr-main-ics").addEventListener("click", () => {
      downloadIcs(
        `${cfg.brideFirst} & ${cfg.groomFirst} Wedding`,
        "20310216T173000",
        "20310216T223000",
        cfg.venue.name,
        `${cfg.brideFirst} & ${cfg.groomFirst} Wedding Ceremony at ${cfg.venue.name}`
      );
    });

    let attending = "Count me in";
    let guests = 1;
    $$(".rr-toggle-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        $$(".rr-toggle-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        attending = btn.dataset.val;
      });
    });

    $("#rr-guest-minus").addEventListener("click", () => {
      guests = Math.max(1, guests - 1);
      $("#rr-guest-count").textContent = guests;
    });
    $("#rr-guest-plus").addEventListener("click", () => {
      guests = Math.min(10, guests + 1);
      $("#rr-guest-count").textContent = guests;
    });

    $("#rr-rsvp-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = ($("#rr-guest-name").value || "Guest").trim();
      const selectedEvents = $$("#rr-rsvp-events input:checked").map((i) => i.value);
      const blessing = ($("#rr-guest-blessing").value || "").trim();
      const msg = `Namaste! RSVP for ${cfg.brideFirst} & ${cfg.groomFirst} Wedding:\nName: ${name}\nStatus: ${attending}\nGuests: ${guests}\nEvents: ${selectedEvents.join(", ") || "None"}${blessing ? `\nBlessing: ${blessing}` : ""}`;
      $("#rr-rsvp-toast").textContent = `Thank you, ${name}! Your reply has been recorded.`;
      window.open(`https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    });

    $("#rr-fab-music").addEventListener("click", () => startAmbientMusic(false));
    const drawer = $("#rr-nav-drawer");
    $("#rr-fab-menu").addEventListener("click", () => drawer.classList.toggle("is-open"));
    $$("#rr-nav-drawer a").forEach((a) => a.addEventListener("click", () => drawer.classList.remove("is-open")));
  }

  document.addEventListener("DOMContentLoaded", () => {
    populateContent();
    initOpeningEngine();
    initScrollReveals();
    initPetals();
    initInteractions();
  });
})();
