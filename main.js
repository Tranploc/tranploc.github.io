/* =====================================================================
   LOC MADE — site script (no libraries)
   ===================================================================== */
"use strict";

/* ---------------------------------------------------------------------
   CONFIGURATION — review these six values before launch.
   Keep the quotes and commas. Values that still start with "[" are
   treated as "not set up yet": booking buttons fall back to email,
   the form offers an email fallback, and an unset hours line is hidden.
   --------------------------------------------------------------------- */
const config = {
  booking: "[YOUR CALENDLY LINK]",          // full https:// link to your free 20-minute call
  email: "lucastran200305@gmail.com",
  phone: "513 888 4353",
  form: "[YOUR FORMSPREE ENDPOINT]",         // https://formspree.io/f/yourFormID
  area: "Working online with clients anywhere",
  hours: "[replies within 24 hours, or my real hours]"   // use \n for separate lines
};

/* ---------- Helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const isSet = v => typeof v === "string" && v.trim() !== "" && !v.trim().startsWith("[");
const bookingReady = () => isSet(config.booking) && config.booking.startsWith("https://");
const mailto = (subject, body) =>
  "mailto:" + config.email + "?subject=" + encodeURIComponent(subject) + (body ? "&body=" + encodeURIComponent(body) : "");
const scrollHooks = [];
const saveData = () => Boolean(navigator.connection && navigator.connection.saveData);
const smooth = () => (reduceMotion.matches ? "auto" : "smooth");

/* ---------- Booking links and contact details ---------- */
function applyBooking(link) {
  if (bookingReady()) {
    link.href = config.booking;
    link.target = "_blank";
    link.rel = "noopener";
    link.removeAttribute("title");
  } else {
    link.href = mailto("Free 20-minute call request");
    link.title = "Request a call by email";
  }
}

function initDetails() {
  $$(".book").forEach(applyBooking);
  for (const key of ["email", "phone", "area", "hours"]) {
    const value = config[key];
    for (const el of $$("#" + key + ", [data-detail=" + key + "]")) {
      const row = el.closest("[data-row]");
      if (!isSet(value)) {
        if (row) row.hidden = true; else el.hidden = true;
        continue;
      }
      if (row) row.hidden = false;
      el.hidden = false;
      el.textContent = value;
      if (el.tagName === "A") {
        el.href = key === "email" ? "mailto:" + value : "tel:" + value.replace(/[^+0-9]/g, "");
      }
    }
  }
  $$("[data-year]").forEach(el => { el.textContent = String(new Date().getFullYear()); });
}

/* ---------- Scroll: header state, progress bar, shared hooks ---------- */
function initScroll() {
  const head = $(".site-head");
  const bar = $("#progress");
  let queued = false;
  const update = () => {
    queued = false;
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (head) head.classList.toggle("scrolled", y > 12);
    if (bar) bar.style.transform = "scaleX(" + (max > 0 ? clamp(y / max, 0, 1) : 0) + ")";
    for (const hook of scrollHooks) hook(y);
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  queue();
  return queue;
}

/* ---------- Navigation underline that follows the pointer ---------- */
function initNavInk() {
  const nav = $("#menu");
  const ink = nav && $(".ink", nav);
  if (!ink) return;
  const links = $$(":scope > a", nav);
  const current = links.find(a => a.hasAttribute("aria-current"));
  const moveTo = a => {
    if (!a || getComputedStyle(ink).display === "none") { ink.style.opacity = "0"; return; }
    ink.style.opacity = "1";
    ink.style.width = Math.max(0, a.offsetWidth - 28) + "px";
    ink.style.transform = "translateX(" + (a.offsetLeft + 14) + "px)";
  };
  links.forEach(a => {
    a.addEventListener("pointerenter", () => moveTo(a));
    a.addEventListener("focus", () => moveTo(a));
  });
  nav.addEventListener("pointerleave", () => moveTo(current));
  nav.addEventListener("focusout", () => moveTo(current));
  addEventListener("resize", () => moveTo(current));
  moveTo(current);
  requestAnimationFrame(() => { moveTo(current); ink.classList.add("ready"); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => moveTo(current));
}

/* ---------- Mobile menu ---------- */
function initMenu() {
  const toggle = $("#toggle");
  const menu = $("#menu");
  const head = $(".site-head");
  if (!toggle || !menu) return;
  const isOpen = () => menu.classList.contains("open");
  const set = open => {
    if (open) menu.style.setProperty("--menu-top", Math.round(head.getBoundingClientRect().bottom) + "px");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.classList.toggle("open", open);
    document.documentElement.classList.toggle("menu-open", open);
  };
  toggle.addEventListener("click", event => { event.stopPropagation(); set(!isOpen()); });
  menu.addEventListener("click", event => { if (event.target.closest("a")) set(false); });
  document.addEventListener("click", event => { if (isOpen() && !menu.contains(event.target)) set(false); });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && isOpen()) { set(false); toggle.focus(); }
  });
  matchMedia("(min-width: 1021px)").addEventListener("change", () => set(false));
  addEventListener("pageshow", () => set(false));
}

/* ---------- Reveal on scroll, word-by-word headlines ---------- */
function splitWords(root) {
  let i = 0;
  const walk = node => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        for (const part of child.textContent.split(/(\s+)/)) {
          if (!part) continue;
          if (/^\s+$/.test(part)) { frag.append(" "); continue; }
          const outer = document.createElement("span");
          outer.className = "w";
          const inner = document.createElement("span");
          inner.textContent = part;
          inner.style.setProperty("--i", String(i++));
          outer.append(inner);
          frag.append(outer);
        }
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && child.tagName !== "BR") {
        walk(child);
      }
    }
  };
  walk(root);
}

function initReveal() {
  $$("[data-stagger]").forEach(parent => {
    Array.from(parent.children).forEach((child, i) => {
      if (!child.style.getPropertyValue("--d")) child.style.setProperty("--d", i * 90 + "ms");
    });
  });
  $$(".split").forEach(splitWords);
  const targets = $$("[data-reveal], .split, [data-inview]");
  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    targets.forEach(el => { el.classList.add("in"); el.removeAttribute("data-reveal"); });
    return;
  }
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      el.classList.add("in");
      revealObserver.unobserve(el);
      if (el.hasAttribute("data-reveal")) {
        const delay = parseFloat(el.style.getPropertyValue("--d") || getComputedStyle(el).getPropertyValue("--d")) || 0;
        setTimeout(() => el.removeAttribute("data-reveal"), delay + 1300);
      }
    }
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.1 });
  targets.forEach(el => revealObserver.observe(el));
}

/* ---------- Cursor spotlight and magnetic buttons ---------- */
function initPointerEffects() {
  if (!finePointer.matches) return;
  document.addEventListener("pointermove", event => {
    const el = event.target instanceof Element && event.target.closest(".spot");
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", event.clientX - r.left + "px");
    el.style.setProperty("--my", event.clientY - r.top + "px");
  }, { passive: true });
  if (reduceMotion.matches) return;
  $$(".magnetic").forEach(el => {
    el.addEventListener("pointermove", event => {
      const r = el.getBoundingClientRect();
      const x = (event.clientX - r.left - r.width / 2) * 0.22;
      const y = (event.clientY - r.top - r.height / 2) * 0.35;
      el.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });
}

/* ---------- Floating booking button ---------- */
function initDock() {
  const dock = $("#dock");
  if (!dock) return;
  const blockers = new Set();
  const update = y => dock.classList.toggle("show", y > Math.min(560, innerHeight * 0.6) && blockers.size === 0);
  const dockObserver = new IntersectionObserver(entries => {
    entries.forEach(e => (e.isIntersecting ? blockers.add(e.target) : blockers.delete(e.target)));
    update(scrollY);
  });
  $$("[data-hide-dock]").forEach(el => dockObserver.observe(el));
  scrollHooks.push(update);
}

/* ---------- Copy buttons (email, phone, palette colours) ---------- */
function flashLabel(button, text) {
  const label = button.querySelector(".lbl") || button;
  const before = label.dataset.orig || label.textContent;
  label.dataset.orig = before;
  label.textContent = text;
  clearTimeout(button._t);
  button._t = setTimeout(() => { label.textContent = before; }, 1600);
}
function initCopy() {
  $$("[data-copy]").forEach(button => {
    button.addEventListener("click", async () => {
      const key = button.dataset.copy;
      const value = key in config ? config[key] : key;
      try {
        await navigator.clipboard.writeText(value);
        flashLabel(button, "Copied");
      } catch {
        flashLabel(button, "Press and hold to copy");
      }
    });
  });
}

/* ---------- Native horizontal scrollers with buttons ---------- */
function initStrips() {
  $$("[data-strip]").forEach(wrapper => {
    const strip = $(".strip", wrapper);
    const prev = $("[data-prev]", wrapper);
    const next = $("[data-next]", wrapper);
    if (!strip) return;
    const step = () => (strip.firstElementChild ? strip.firstElementChild.getBoundingClientRect().width + 20 : 300);
    const sync = () => {
      if (prev) prev.disabled = strip.scrollLeft < 8;
      if (next) next.disabled = strip.scrollLeft + strip.clientWidth > strip.scrollWidth - 8;
    };
    if (prev) prev.addEventListener("click", () => strip.scrollBy({ left: -step(), behavior: smooth() }));
    if (next) next.addEventListener("click", () => strip.scrollBy({ left: step(), behavior: smooth() }));
    strip.addEventListener("keydown", event => {
      if (event.key === "ArrowRight") { event.preventDefault(); strip.scrollBy({ left: step(), behavior: smooth() }); }
      if (event.key === "ArrowLeft") { event.preventDefault(); strip.scrollBy({ left: -step(), behavior: smooth() }); }
    });
    strip.addEventListener("scroll", sync, { passive: true });
    addEventListener("resize", sync);
    sync();
  });
}

/* ---------- Scroll-scrubbed text (words light up as you scroll) ---------- */
function initScrub() {
  $$(".scrub").forEach(el => {
    splitWords(el);
    const words = $$(".w", el);
    if (reduceMotion.matches) { words.forEach(w => w.classList.add("lit")); return; }
    let lastCount = -1;
    const update = () => {
      const r = el.getBoundingClientRect();
      const p = clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3), 0, 1);
      const count = Math.round(p * words.length);
      if (count === lastCount) return;
      lastCount = count;
      words.forEach((w, i) => w.classList.toggle("lit", i < count));
    };
    scrollHooks.push(update);
    update();
  });
}

/* =====================================================================
   HOME — hero scene, service showcase, story, planner
   ===================================================================== */

/* ---------- Hero: parallax and looping demo ---------- */
function initHero() {
  const hero = $(".hero");
  if (!hero) return;
  const scene = $("#scene");
  const bg = $(".hero-bg", hero);
  let visible = true;
  let loop = null;

  if (scene) loop = runScene(scene);
  const heroObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (loop) (visible ? loop.start() : loop.stop());
  });
  heroObserver.observe(hero);
  document.addEventListener("visibilitychange", () => {
    if (!loop) return;
    if (document.hidden) loop.stop(); else if (visible) loop.start();
  });

  if (reduceMotion.matches) return;
  scrollHooks.push(y => { if (visible && bg) bg.style.setProperty("--sy", (y * 0.35).toFixed(1) + "px"); });
  if (finePointer.matches && scene) {
    hero.addEventListener("pointermove", event => {
      const r = hero.getBoundingClientRect();
      scene.style.setProperty("--px", (((event.clientX - r.left) / r.width - 0.5) * 2).toFixed(3));
      scene.style.setProperty("--py", (((event.clientY - r.top) / r.height - 0.5) * 2).toFixed(3));
    });
    hero.addEventListener("pointerleave", () => {
      scene.style.setProperty("--px", "0");
      scene.style.setProperty("--py", "0");
    });
  }
}

function runScene(scene) {
  const parts = $$("[data-s]", scene);
  const nodes = $$(".nodes li", scene);
  const typing = $(".typing", scene);
  const typer = $(".type", scene);
  const fullText = typer ? typer.dataset.text : "";
  const setStep = n => {
    scene.dataset.step = String(n);
    parts.forEach(el => el.classList.toggle("on", Number(el.dataset.s) <= n));
    if (typing) typing.classList.toggle("gone", n >= 2);
    nodes.forEach((li, i) => li.classList.toggle("lit", n >= i + 2));
  };
  if (reduceMotion.matches) {
    setStep(6);
    if (typer) typer.textContent = fullText;
    return null;
  }
  // [time in ms, step]; the reply types itself between 4.3s and 6.7s
  const timeline = [[0, 0], [450, 1], [1700, 2], [2800, 3], [3900, 4], [7100, 5], [8200, 6], [12500, -1]];
  let t = 0, index = 0, last = 0, raf = 0;
  const frame = now => {
    t += Math.min(now - last, 80);
    last = now;
    while (index < timeline.length && t >= timeline[index][0]) {
      const step = timeline[index][1];
      index++;
      if (step === -1) { t = 0; index = 0; setStep(0); break; }
      setStep(step);
    }
    if (typer) {
      const p = clamp((t - 4300) / 2400, 0, 1);
      const next = fullText.slice(0, Math.round(fullText.length * p));
      if (typer.textContent !== next) typer.textContent = next;
    }
    raf = requestAnimationFrame(frame);
  };
  setStep(0);
  return {
    start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } },
    stop() { cancelAnimationFrame(raf); raf = 0; }
  };
}

/* ---------- Service showcase slider ----------
   Six slides, five seconds each, wraparound, pause/play, dots, arrows,
   swipe and keyboard. Pauses on hover, keyboard focus, hidden tab,
   when scrolled out of view, and never auto-advances with reduced motion. */
function initSlider(slider) {
  const slides = $$(".slide", slider);
  const dots = $$(".dots button", slider);
  const [prev, next] = $$(".arrow", slider);
  const play = $("#play", slider);
  const counter = $(".count", slider);
  const live = $(".slider-live", slider);
  const DURATION = 5000;
  let current = 0, elapsed = 0, paused = false, hovered = false, focused = false, inView = false;
  let raf = 0, last = 0, touch = null;

  const canRun = () => !reduceMotion.matches && !paused && !hovered && !focused && inView && !document.hidden;

  function tick(now) {
    raf = 0;
    if (!canRun()) return;
    elapsed += Math.min(now - last, 100);
    last = now;
    dots[current].style.setProperty("--fill", String(clamp(elapsed / DURATION, 0, 1)));
    if (elapsed >= DURATION) { show(current + 1, false); return; }
    raf = requestAnimationFrame(tick);
  }

  function schedule() {
    slider.classList.toggle("no-auto", reduceMotion.matches);
    if (play) {
      play.hidden = reduceMotion.matches;
      play.textContent = paused ? "▶" : "Ⅱ";
      play.setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow");
    }
    if (canRun() && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    if (!canRun() && raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  function show(index, announce) {
    const hadFocus = slider.contains(document.activeElement) && document.activeElement.closest(".slide");
    current = (index + slides.length) % slides.length;
    elapsed = 0;
    slides.forEach((slide, i) => {
      const on = i === current;
      slide.classList.toggle("active", on);
      slide.inert = !on;
      slide.setAttribute("aria-hidden", String(!on));
    });
    dots.forEach((dot, i) => {
      dot.setAttribute("aria-pressed", String(i === current));
      dot.style.setProperty("--fill", "0");
    });
    const label = String(current + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0");
    if (counter) counter.textContent = label;
    if (live && announce) live.textContent = "Slide " + (current + 1) + " of " + slides.length + ": " + slides[current].dataset.name;
    if (hadFocus) { const link = $("a", slides[current]); if (link) link.focus({ preventScroll: true }); }
    schedule();
  }

  if (prev) prev.addEventListener("click", () => show(current - 1, true));
  if (next) next.addEventListener("click", () => show(current + 1, true));
  dots.forEach((dot, i) => dot.addEventListener("click", () => show(i, true)));
  if (play) play.addEventListener("click", () => { paused = !paused; schedule(); });
  slider.addEventListener("pointerenter", event => { if (event.pointerType === "mouse") { hovered = true; schedule(); } });
  slider.addEventListener("pointerleave", () => { hovered = false; schedule(); });
  slider.addEventListener("focusin", () => { focused = slider.matches(":focus-within"); schedule(); });
  slider.addEventListener("focusout", () => queueMicrotask(() => { focused = slider.matches(":focus-within"); schedule(); }));
  slider.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowLeft") { event.preventDefault(); show(current - 1, true); }
    if (event.key === "ArrowRight") { event.preventDefault(); show(current + 1, true); }
  });
  slider.addEventListener("touchstart", event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  slider.addEventListener("touchend", event => {
    if (!touch) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - touch.clientX;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(end.clientY - touch.clientY)) show(current + (dx < 0 ? 1 : -1), true);
    touch = null;
  }, { passive: true });
  document.addEventListener("visibilitychange", schedule);
  reduceMotion.addEventListener("change", schedule);
  const sliderObserver = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; schedule(); }, { threshold: 0.35 });
  sliderObserver.observe(slider);
  show(0, false);
}

/* ---------- Story: one inquiry, step by step ---------- */
function initStory() {
  const story = $(".story");
  if (!story) return;
  const board = $(".board", story);
  const chapters = $$(".chapter", story);
  const cards = $$(".bcard", story);
  const set = n => {
    board.dataset.step = String(n);
    chapters.forEach(c => c.classList.toggle("active", Number(c.dataset.step) === n));
    cards.forEach((card, i) => {
      card.classList.toggle("now", i + 1 === n);
      card.classList.toggle("done", i + 1 < n);
    });
  };
  set(1);
  const storyObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (entry.isIntersecting) set(Number(entry.target.dataset.step)); });
  }, { rootMargin: "-42% 0px -42% 0px" });
  chapters.forEach(c => storyObserver.observe(c));
}

/* ---------- Planner: What could your business do smarter? ---------- */
const ICONS = {
  automation: '<svg class="i" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="4"/><path d="M12 3v4M8 12v2M16 12v2M10 17h4"/><circle cx="12" cy="3" r="1"/></svg>',
  booking: '<svg class="i" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M8 15l3 2 5-5"/></svg>',
  marketing: '<svg class="i" viewBox="0 0 24 24"><path d="M3 20v-5h4v5zM10 20V10h4v10zM17 20V6h4v14zM3 10l6-5 4 2 8-5"/></svg>',
  writing: '<svg class="i" viewBox="0 0 24 24"><path d="M4 16 16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1zM14 6l3 3M13 20h8"/></svg>',
  branding: '<svg class="i" viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 0 18c3.4 0 0-5 3.4-5H18c5 0 3-13-6-13Z"/><circle cx="7.5" cy="11" r="1"/><circle cx="11" cy="7.5" r="1"/><circle cx="15.5" cy="9" r="1"/></svg>',
  maintenance: '<svg class="i" viewBox="0 0 24 24"><path d="M12 3 4 6.5V12c0 4.5 3.4 7.9 8 9 4.6-1.1 8-4.5 8-9V6.5Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>'
};

const SERVICES = {
  automation: { name: "AI Automation", href: "services.html#automation", gets: "An inquiry form, lead tracker, draft replies and a handoff guide." },
  booking: { name: "Websites & Booking", href: "services.html#booking", gets: "A mobile website, service menu, booking calendar and automatic confirmations." },
  writing: { name: "Writing & Content Creation", href: "services.html#writing", gets: "Service descriptions, a frequently asked questions page and a welcome email." },
  marketing: { name: "Marketing & Content", href: "services.html#marketing", gets: "A campaign calendar, social graphics, email copy and a quote request form." },
  branding: { name: "Branding & Graphic Design", href: "services.html#branding", gets: "A custom logo, color and type guide, business cards, flyers and social graphics." },
  maintenance: { name: "Website Maintenance", href: "services.html#maintenance", gets: "Software updates, backups, security and uptime monitoring, speed checks and content edits." }
};

const PROBLEMS = {
  messages: {
    text: "I spend too much time answering messages.",
    recs: {
      automation: "AI drafts a reply for each new request. You review and send instead of typing from scratch.",
      writing: "A clear FAQ page answers the questions customers ask most, before they message you."
    }
  },
  missed: {
    text: "Customer inquiries get missed.",
    recs: {
      automation: "Every inquiry lands in one tracker with its status, so nothing waits in your inbox until evening.",
      booking: "Customers who book online get an automatic confirmation, even while you’re on a job."
    }
  },
  website: {
    text: "My website feels outdated.",
    recs: {
      booking: "A mobile-friendly website with a clear service menu and an easy way to book.",
      maintenance: "Regular updates, backups and speed checks keep the new site current.",
      branding: "A consistent logo, colors and type make the refresh look finished."
    }
  },
  customers: {
    text: "I’m struggling to attract customers.",
    recs: {
      marketing: "A posting calendar, social graphics and email offers keep local customers hearing from you.",
      writing: "Clear service descriptions help visitors understand your offer and request a quote."
    }
  },
  appointments: {
    text: "I manage appointments by hand.",
    recs: {
      booking: "Customers choose a service, pick a time and get a confirmation without a string of emails.",
      automation: "Follow-ups are scheduled for you instead of tracked on paper or in your head."
    }
  },
  branding: {
    text: "My branding looks inconsistent.",
    recs: {
      branding: "One visual style for your logo, business cards, flyers and social posts.",
      marketing: "Social posts and emails that use the same look, so customers recognize you."
    }
  }
};

const ORDER = ["automation", "booking", "writing", "marketing", "branding", "maintenance"];

function initPlanner() {
  const root = $("#smarter");
  if (!root) return;
  const buttons = $$(".prob", root);
  const empty = $(".plan-empty", root);
  const full = $(".plan-full", root);
  const title = $(".plan-title", root);
  const list = $(".recs", root);
  const book = $(".plan-book", root);
  const reset = $(".plan-reset", root);
  const count = $(".pick-count", root);
  const toPlan = $(".to-plan", root);

  const render = () => {
    const chosen = buttons.filter(b => b.getAttribute("aria-pressed") === "true").map(b => b.dataset.p);
    reset.hidden = chosen.length === 0;
    count.innerHTML = chosen.length ? "<b>" + chosen.length + "</b> selected" : "Choose as many as you like.";
    if (toPlan) toPlan.hidden = chosen.length === 0;
    if (!chosen.length) { empty.hidden = false; full.hidden = true; return; }

    const scores = {};
    const reasons = {};
    chosen.forEach(p => {
      Object.entries(PROBLEMS[p].recs).forEach(([service, why]) => {
        scores[service] = (scores[service] || 0) + 1;
        (reasons[service] = reasons[service] || []).push(why);
      });
    });
    const ranked = Object.keys(scores)
      .sort((a, b) => scores[b] - scores[a] || ORDER.indexOf(a) - ORDER.indexOf(b))
      .slice(0, 3);

    const names = ranked.map(s => SERVICES[s].name);
    title.textContent = ranked.length === 1
      ? "Start with " + names[0] + "."
      : "Start with " + names[0] + ", then add " + names.slice(1).join(" and ") + ".";

    list.innerHTML = ranked.map((s, i) => {
      const svc = SERVICES[s];
      const fit = scores[s] + " of your " + chosen.length + (chosen.length === 1 ? " choice" : " choices");
      return '<li class="rec' + (i === 0 ? " top" : "") + '" style="--n:' + i + '">' +
        '<span class="icon">' + ICONS[s] + '</span>' +
        '<div><h4>' + svc.name + '<small>' + (i === 0 ? "Best first step · " : "") + "Fits " + fit + '</small></h4>' +
        '<div class="meter"><i style="width:' + Math.round((scores[s] / chosen.length) * 100) + '%"></i></div>' +
        '<ul>' + reasons[s].map(r => "<li>" + r + "</li>").join("") + '</ul>' +
        '<a class="link" href="' + svc.href + '">Try the live demo <span class="arr" aria-hidden="true">→</span></a></div></li>';
    }).join("");

    if (bookingReady()) {
      applyBooking(book);
    } else {
      const body = "Hi Lucas,\n\nI’d like to book a free 20-minute call. Here’s what I’m working on:\n" +
        chosen.map(p => "- " + PROBLEMS[p].text).join("\n") +
        "\n\nSuggested starting plan: " + names.join(", ") +
        "\n\nName:\nBusiness:\nBest time to call:\n";
      book.href = mailto("Free 20-minute call request", body);
      book.title = "Request a call by email";
    }
    empty.hidden = true;
    full.hidden = false;
  };

  buttons.forEach(b => b.addEventListener("click", () => {
    b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
    render();
  }));
  reset.addEventListener("click", () => {
    buttons.forEach(b => b.setAttribute("aria-pressed", "false"));
    render();
    buttons[0].focus();
  });
  render();
}

/* =====================================================================
   SERVICES — scroll-spy tabs and six simulated demos
   ===================================================================== */
const wait = ms => new Promise(resolve => setTimeout(resolve, reduceMotion.matches ? Math.min(ms, 60) : ms));
const pressOne = (buttons, active) => buttons.forEach(b => b.setAttribute("aria-pressed", String(b === active)));

function initServices() {
  if (!$(".catalog")) return;
  initSpy();
  [demoAutomation, demoBooking, demoMarketing, demoWriting, demoBranding, demoHealth].forEach(fn => {
    try { fn(); } catch (error) { console.warn("LOC MADE demo:", fn.name, error); }
  });
}

/* ---------- Sticky tabs follow the section you're reading ---------- */
function initSpy() {
  const links = $$(".svc-tabs [data-spy]");
  if (!links.length) return;
  const track = $(".tabs-track");
  const setOn = id => links.forEach(a => {
    const on = a.dataset.spy === id;
    a.classList.toggle("on", on);
    if (on) {
      a.setAttribute("aria-current", "true");
      const left = a.offsetLeft - (track.clientWidth - a.offsetWidth) / 2;
      track.scrollTo({ left, behavior: smooth() });
    } else a.removeAttribute("aria-current");
  });
  const spyObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (entry.isIntersecting) setOn(entry.target.id); });
  }, { rootMargin: "-40% 0px -55% 0px" });
  links.forEach(a => { const s = document.getElementById(a.dataset.spy); if (s) spyObserver.observe(s); });
}

/* ---------- Demo 1: AI Automation ---------- */
const INQUIRIES = [
  {
    from: "Jordan P.", service: "Pressure washing",
    text: "Hi, can I get a quote to pressure wash my driveway and back patio this week?",
    tags: ["Quote request", "Pressure washing", "This week", "New lead"],
    draft: "Hi Jordan, thanks for reaching out! I can stop by Thursday morning to measure the driveway and patio and give you a quote on the spot. Does 9:00 AM work?"
  },
  {
    from: "Maria L.", service: "Reschedule",
    text: "Something came up. Can we move Saturday’s appointment to next week?",
    tags: ["Reschedule", "Existing customer", "Next week"],
    draft: "No problem, Maria! I’ve released your Saturday spot. Next week I have Tuesday at 2:00 PM or Thursday at 10:00 AM open. Which works better?"
  },
  {
    from: "Sam T.", service: "Interior detail",
    text: "How much do you charge for a full interior detail on an SUV?",
    tags: ["Pricing question", "Interior detail", "New lead"],
    draft: "Hi Sam, great question! The price depends on the SUV’s size and condition. Send a couple of photos and I’ll reply with an exact price today."
  }
];

function demoAutomation() {
  const root = $("#demo-auto");
  if (!root) return;
  const picks = $$(".a-pick button", root);
  const nodes = $$(".pnode", root);
  const wires = $$(".wire", root);
  const from = $(".a-from", root), text = $(".a-text", root), tags = $(".a-tags", root);
  const out = $(".a-out", root), draft = $(".a-draft", root), note = $(".a-note", root), noteSub = $(".a-note-sub", root);
  const run = $(".a-run", root), send = $(".a-send", root), rows = $(".a-rows", root), status = $(".demo-status", root);
  let current = 0, token = 0;

  const reset = () => {
    token++;
    const item = INQUIRIES[current];
    from.textContent = item.from;
    text.textContent = item.text;
    tags.replaceChildren();
    draft.textContent = "";
    out.classList.remove("on");
    note.classList.remove("on");
    nodes.forEach(n => n.classList.remove("on"));
    wires.forEach(w => w.classList.remove("on"));
    send.disabled = true;
    run.disabled = false;
    status.textContent = "";
  };

  const typeText = async (el, full, my) => {
    if (reduceMotion.matches) { el.textContent = full; return; }
    for (let i = 1; i <= full.length; i += 2) {
      if (my !== token) return;
      el.textContent = full.slice(0, i);
      await wait(18);
    }
    el.textContent = full;
  };

  run.addEventListener("click", async () => {
    reset();
    const my = token;
    const item = INQUIRIES[current];
    run.disabled = true;
    nodes[0].classList.add("on");
    await wait(600); if (my !== token) return;
    wires[0].classList.add("on");
    await wait(550); if (my !== token) return;
    nodes[1].classList.add("on");
    for (const label of item.tags) {
      const chip = document.createElement("span");
      chip.className = "chip";
      chip.textContent = label;
      tags.append(chip);
      await wait(260); if (my !== token) return;
    }
    wires[1].classList.add("on");
    await wait(500); if (my !== token) return;
    nodes[2].classList.add("on");
    out.classList.add("on");
    await typeText(draft, item.draft, my); if (my !== token) return;
    wires[2].classList.add("on");
    await wait(450); if (my !== token) return;
    nodes[3].classList.add("on");
    noteSub.textContent = item.from + " · " + item.tags[0];
    note.classList.add("on");
    send.disabled = false;
    run.disabled = false;
    run.firstChild.textContent = "Run it again ";
    status.textContent = "Reply drafted. Nothing has been sent. Approve it to send.";
  });

  send.addEventListener("click", () => {
    const item = INQUIRIES[current];
    const tr = document.createElement("tr");
    tr.className = "new";
    [item.from, item.service].forEach(v => { const td = document.createElement("td"); td.textContent = v; tr.append(td); });
    const td = document.createElement("td");
    td.innerHTML = '<span class="st ok">Replied</span>';
    tr.append(td);
    rows.prepend(tr);
    while (rows.children.length > 4) rows.lastElementChild.remove();
    send.disabled = true;
    status.textContent = "Sent in the demo and logged in the tracker as Replied.";
  });

  picks.forEach(b => b.addEventListener("click", () => {
    pressOne(picks, b);
    current = Number(b.dataset.i);
    reset();
    run.firstChild.textContent = "Run the automation ";
  }));
  reset();
}

/* ---------- Demo 2: Websites & Booking ---------- */
function demoBooking() {
  const root = $("#demo-book");
  if (!root) return;
  const views = $$(".view-switch button", root);
  const device = $(".device", root);
  const panels = $$(".bk-panel", root);
  const steps = $$(".bk-steps li", root);
  const back = $(".bk-back", root), next = $(".bk-next", root);
  const done = $(".bk-done", root), summary = $(".bk-summary", root);
  const dates = $(".bk-dates", root), times = $(".bk-times", root);
  let step = 1;

  views.forEach(b => b.addEventListener("click", () => {
    pressOne(views, b);
    device.dataset.view = b.dataset.view;
  }));

  // Next five open days from today, in the visitor's own calendar
  const fmt = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" });
  const day = new Date();
  const list = [];
  while (list.length < 5) {
    day.setDate(day.getDate() + 1);
    if (day.getDay() !== 0) list.push(new Date(day));
  }
  dates.innerHTML = list.map((d, i) =>
    '<label class="opt"><input type="radio" name="bk-date" id="bk-d' + i + '" value="' + fmt.format(d) + '"' + (i === 0 ? " checked" : "") + '><span><b>' + fmt.format(d) + "</b></span></label>"
  ).join("");
  const slots = ["9:00 AM", "11:00 AM", "1:30 PM", "3:30 PM"];
  const renderTimes = () => {
    const dateIndex = $$("input", dates).findIndex(i => i.checked);
    const taken = (dateIndex + 1) % slots.length;
    times.innerHTML = slots.map((t, i) =>
      '<label class="opt"><input type="radio" name="bk-time" id="bk-t' + i + '" value="' + t + '"' + (i === taken ? " disabled" : "") + (i === (taken + 1) % slots.length ? " checked" : "") + '><span><b>' + t + "</b>" + (i === taken ? "<small>Taken</small>" : "") + "</span></label>"
    ).join("");
  };
  dates.addEventListener("change", renderTimes);
  renderTimes();

  const value = name => { const el = $('input[name="' + name + '"]:checked', root); return el ? el.value : ""; };
  const show = n => {
    step = n;
    panels.forEach(p => { p.hidden = Number(p.dataset.panel) !== n; });
    steps.forEach((s, i) => { s.classList.toggle("on", i + 1 === n); s.classList.toggle("done", i + 1 < n || n === 4); });
    done.hidden = n !== 4;
    back.disabled = n === 1;
    next.textContent = n === 3 ? "Confirm booking" : n === 4 ? "Book another time" : "Next";
    if (n === 4) {
      summary.textContent = value("bk-service") + " · " + value("bk-date") + " at " + value("bk-time");
      done.focus({ preventScroll: true });
    }
  };
  next.addEventListener("click", () => show(step === 4 ? 1 : step + 1));
  back.addEventListener("click", () => show(Math.max(1, step - 1)));
  show(1);
}

/* ---------- Demo 3: Marketing dashboard ---------- */
const POSTS = [
  { meta: "Monday · Instagram", text: "Spring clean-up spots are open. Reserve your driveway and patio wash this month." },
  { meta: "Wednesday · Facebook", text: "Before and after: one afternoon, one very muddy driveway. Swipe to see the difference." },
  { meta: "Thursday · Email", text: "Subject: Your spring clean-up spot is waiting. Pick a date that suits you in two clicks." },
  { meta: "Saturday · Instagram", text: "Quick tip: rinse outdoor furniture before pollen season so it stays looking new." },
  { meta: "Sunday · Facebook", text: "Last call for this month’s open dates. Request a quote in under two minutes." }
];

function demoMarketing() {
  const root = $("#demo-mkt");
  if (!root) return;
  const posts = $$(".post", root);
  const preview = $(".post-preview", root);
  const meta = $(".pp-meta", root), text = $(".pp-text", root);
  const cols = $(".cols", root);
  const counters = $$("[data-count]", root);

  const showPost = i => {
    meta.textContent = POSTS[i].meta;
    text.textContent = POSTS[i].text;
    preview.classList.remove("swap");
    void preview.offsetWidth;
    preview.classList.add("swap");
  };
  posts.forEach(b => b.addEventListener("click", () => { pressOne(posts, b); showPost(Number(b.dataset.post)); }));
  showPost(0);

  const countUp = () => {
    counters.forEach(el => {
      const target = Number(el.dataset.count);
      if (reduceMotion.matches) { el.textContent = target.toLocaleString(); return; }
      const start = performance.now();
      const step = now => {
        const p = clamp((now - start) / 1400, 0, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString();
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    cols.classList.add("in");
  };
  const mktObserver = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) { countUp(); mktObserver.disconnect(); }
  }, { threshold: 0.35 });
  mktObserver.observe(root);
}

/* ---------- Demo 4: Writing before/after slider ---------- */
const COPY = [
  {
    before: '<p class="caps">Our services</p><p>We do AC, heating, installs and repair. We have many years experience and do quality work at good prices.</p><p>Call us for more info. Prices vary.</p>',
    after: '<h4>Heating and cooling repair, explained before we start.</h4><p>Is your AC blowing warm air, or is your furnace making a new noise? We find the problem, explain your options in plain language and give you a price before any work begins.</p><ul><li>AC and furnace repair</li><li>New system installation</li><li>Seasonal tune-ups</li></ul><span class="cta">Request a quote →</span>'
  },
  {
    before: '<p><b>Q:</b> How often should I service my system?</p><p><b>A:</b> It depends. Contact us.</p>',
    after: '<h4>How often should I service my system?</h4><p>For most homes, once a year: in spring for air conditioning and in fall for heating. A tune-up catches small problems early and helps the system run efficiently.</p><p>Not sure when yours was last checked? Send us a message and we’ll help you find out.</p>'
  },
  {
    before: '<p>Subject: Confirmation</p><p>your appointment is booked. thanks</p>',
    after: '<p class="subj">Subject: You’re all set for Tuesday at 9:00 AM</p><h4>Hi Dana, thanks for booking with us!</h4><p>Here’s what to expect: your technician will call about 30 minutes before arriving. Please make sure we can reach your thermostat and indoor unit.</p><p>Need a different time? Just reply to this email.</p>'
  }
];

function demoWriting() {
  const root = $("#demo-write");
  if (!root) return;
  const tabs = $$(".w-tabs button", root);
  const compare = $(".ba-compare", root);
  const before = $(".w-before", root), after = $(".w-after", root);
  const range = $(".cmp-range", root);
  const setPos = v => compare.style.setProperty("--pos", v + "%");
  const load = i => { before.innerHTML = COPY[i].before; after.innerHTML = COPY[i].after; };
  tabs.forEach(b => b.addEventListener("click", () => { pressOne(tabs, b); load(Number(b.dataset.w)); }));
  range.addEventListener("input", () => { compare.classList.remove("peek"); setPos(range.value); });
  load(0);
  setPos(50);
  if (reduceMotion.matches) return;
  // A gentle hint that the divider moves, the first time it comes into view
  const peekObserver = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting) return;
    peekObserver.disconnect();
    compare.classList.add("peek");
    for (const v of [72, 28, 50]) {
      if (!compare.classList.contains("peek")) return;
      setPos(v); range.value = String(v);
      await wait(1000);
    }
    compare.classList.remove("peek");
  }, { threshold: 0.6 });
  peekObserver.observe(compare);
}

/* ---------- Demo 5: Branding explorer ---------- */
function demoBranding() {
  const root = $("#demo-brand");
  if (!root) return;
  const stage = $(".brand-stage", root);
  const items = $$(".b-items button", root);
  const states = $$(".b-state button", root);
  items.forEach(b => b.addEventListener("click", () => { pressOne(items, b); stage.dataset.item = b.dataset.item; }));
  states.forEach(b => b.addEventListener("click", () => { pressOne(states, b); stage.dataset.state = b.dataset.state; }));
}

/* ---------- Demo 6: Website health check ---------- */
const CHECKS = [
  ["Checking the SSL certificate", "Valid", "ok"],
  ["Scanning for malware", "Nothing found", "ok"],
  ["Checking plugins and theme", "2 updates waiting", "warn"],
  ["Testing the quote form", "Submission received", "ok"],
  ["Measuring mobile page speed", "Images can be smaller", "warn"],
  ["Confirming the latest backup", "Completed today", "ok"]
];
const FIXES = [
  ["Backing up before changes", "Done", "ok"],
  ["Updating 2 plugins", "Up to date", "ok"],
  ["Compressing large images", "Done", "ok"],
  ["Re-testing the quote form", "Working", "ok"]
];

function demoHealth() {
  const root = $("#demo-health");
  if (!root) return;
  const log = $(".log", root);
  const runBtn = $(".h-run", root), fixBtn = $(".h-fix", root);
  const score = $(".score", root), scoreNum = $(".h-score", root), live = $(".h-score-live", root);
  const tile = k => $('[data-k="' + k + '"]', root);
  let busy = false;

  const setScore = (to, color) => {
    const from = Number(scoreNum.textContent);
    score.style.setProperty("--score", String(to));
    if (color) score.style.setProperty("--sc", color);
    live.textContent = "Health score " + to + " out of 100";
    if (reduceMotion.matches) { scoreNum.textContent = String(to); return; }
    const start = performance.now();
    const step = now => {
      const p = clamp((now - start) / 1200, 0, 1);
      scoreNum.textContent = String(Math.round(from + (to - from) * p));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const setTile = (k, value, label, kind) => {
    const t = tile(k);
    $("b", t).textContent = value;
    const st = $(".st", t);
    st.textContent = label;
    st.className = "st " + kind;
    t.classList.remove("flash"); void t.offsetWidth; t.classList.add("flash");
  };
  const runList = async list => {
    for (const [label, result, kind] of list) {
      const li = document.createElement("li");
      li.className = "busy";
      li.innerHTML = "<span></span><span class=\"res\"></span>";
      li.firstChild.textContent = label + "…";
      log.append(li);
      await wait(650);
      li.className = kind;
      li.lastChild.textContent = (kind === "ok" ? "✓ " : "! ") + result;
    }
  };

  runBtn.addEventListener("click", async () => {
    if (busy) return;
    busy = true; runBtn.disabled = true; fixBtn.disabled = true;
    log.replaceChildren();
    await runList(CHECKS);
    setTile("form", "Working", "Tested just now", "ok");
    const li = document.createElement("li");
    li.className = "warn";
    li.innerHTML = "<span>Check complete</span><span class=\"res\">2 things to fix</span>";
    log.append(li);
    fixBtn.disabled = false; runBtn.disabled = false; busy = false;
    runBtn.textContent = "Run check again";
  });

  fixBtn.addEventListener("click", async () => {
    if (busy) return;
    busy = true; runBtn.disabled = true; fixBtn.disabled = true;
    log.replaceChildren();
    await runList(FIXES);
    setTile("updates", "Up to date", "All current", "ok");
    setTile("speed", "1.3s", "Fast", "ok");
    setScore(98, "#86d8aa");
    const li = document.createElement("li");
    li.className = "ok";
    li.innerHTML = "<span>All fixes applied</span><span class=\"res\">✓ Healthy</span>";
    log.append(li);
    runBtn.disabled = false; busy = false;
  });
  score.style.setProperty("--score", "84");
}

/* ---------- Sample project viewer (existing before/after artwork) ---------- */
function initExampleViewer() {
  const dialog = $("#exampleViewer");
  if (!dialog) return;
  const content = $(".expanded", dialog);
  $$(".example").forEach(button => {
    button.addEventListener("click", () => {
      content.replaceChildren(...Array.from(button.children, item => item.cloneNode(true)));
      const img = $("img", content);
      if (img) img.loading = "eager";
      dialog.showModal();
      content.scrollLeft = 0;
    });
  });
  $(".viewer-head button", dialog).addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
}

/* =====================================================================
   GALLERY, ABOUT, CONTACT
   ===================================================================== */

/* ---------- Gallery: filters, hover previews, one viewer for all projects ----------
   Only a click requests a full MP4 (hover previews are desktop-only and
   skipped with reduced motion or data saver). */
function initGallery() {
  const dialog = $("#screen");
  if (!dialog) return;
  const filters = $$("[data-filter]");
  const cards = $$(".reel");
  const stage = $("#stage");
  const [close, prev, next] = $$("button", dialog);
  const count = $("#count");
  let visible = cards, current = 0, mode = "video";

  function applyFilter(value, animate) {
    const before = new Map(cards.map(card => [card, card.hidden ? null : card.getBoundingClientRect()]));
    filters.forEach(item => item.setAttribute("aria-pressed", String(item.dataset.filter === value)));
    cards.forEach(card => { card.hidden = value !== "all" && value !== card.dataset.service; });
    visible = cards.filter(card => !card.hidden);
    count.textContent = visible.length === 1 ? "One project" : visible.length + " projects";
    if (!animate || reduceMotion.matches || !Element.prototype.animate) return;
    visible.forEach((card, i) => {
      const was = before.get(card);
      const now = card.getBoundingClientRect();
      if (was) {
        const dx = was.left - now.left, dy = was.top - now.top;
        if (dx || dy) card.animate([{ transform: "translate(" + dx + "px," + dy + "px)" }, { transform: "none" }], { duration: 650, easing: "cubic-bezier(.2,.75,.2,1)" });
      } else {
        card.animate([{ opacity: 0, transform: "translateY(24px) scale(.96)" }, { opacity: 1, transform: "none" }], { duration: 650, delay: i * 70, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" });
      }
    });
  }
  filters.forEach(filter => filter.addEventListener("click", () => applyFilter(filter.dataset.filter, true)));

  function clearStage() {
    const video = $("video", stage);
    if (video) { video.pause(); video.removeAttribute("src"); video.load(); }
    stage.replaceChildren();
  }

  function display(position, type) {
    clearStage();
    current = (position + visible.length) % visible.length;
    mode = type;
    const card = visible[current];
    const title = mode === "video" ? $("h2", card).textContent : card.dataset.still;
    $("#screenTitle").textContent = title;
    const service = $("#serviceLink");
    service.href = $(".reelActions a", card).getAttribute("href");
    service.textContent = $(".details > small", card).textContent + " →";
    prev.hidden = next.hidden = visible.length < 2;
    if (!dialog.open) dialog.showModal();
    if (mode === "video") {
      const video = document.createElement("video");
      video.controls = true;
      video.playsInline = true;
      video.setAttribute("aria-label", title);
      video.poster = $("img", card).getAttribute("src");
      video.src = card.dataset.file;
      const fallback = document.createElement("a");
      fallback.href = card.dataset.file;
      fallback.textContent = "Having trouble? Open the MP4 directly.";
      fallback.hidden = true;
      video.onerror = () => { fallback.hidden = false; };
      stage.append(video, fallback);
      video.play().catch(() => {});
    } else {
      stage.append($("template", card).content.cloneNode(true));
      const img = $("img", stage);
      if (img) img.loading = "eager";
      stage.scrollLeft = 0;
    }
  }

  cards.forEach(card => {
    $(".watch", card).addEventListener("click", () => display(visible.indexOf(card), "video"));
    $(".compare", card).addEventListener("click", () => display(visible.indexOf(card), "image"));
  });
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", clearStage);
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  prev.addEventListener("click", () => display(current - 1, mode));
  next.addEventListener("click", () => display(current + 1, mode));
  dialog.addEventListener("keydown", event => {
    if (event.target.tagName === "VIDEO" || visible.length < 2) return;
    if (event.key === "ArrowLeft") prev.click();
    if (event.key === "ArrowRight") next.click();
  });

  // Featured film: reset the filter, then open the booking project
  const featured = $("#booking-demo");
  $$("[data-feature]").forEach(button => button.addEventListener("click", () => {
    if (featured.hidden) applyFilter("all", false);
    display(visible.indexOf(featured), "video");
  }));

  // Arriving from a link such as gallery.html#booking shows that service
  const fromHash = () => {
    const value = decodeURIComponent(location.hash.slice(1));
    if (filters.some(f => f.dataset.filter === value)) {
      applyFilter(value, false);
      const projects = $("#projects");
      if (projects) requestAnimationFrame(() => projects.scrollIntoView({ behavior: "auto", block: "start" }));
    }
  };
  addEventListener("hashchange", fromHash);
  fromHash();
  if (!count.textContent) count.textContent = visible.length + " projects";

  // Ambient previews (desktop, motion allowed, no data saver)
  if (!finePointer.matches || reduceMotion.matches || saveData()) return;
  cards.forEach(card => {
    const watch = $(".watch", card);
    let timer = 0, preview = null;
    watch.addEventListener("pointerenter", () => {
      timer = setTimeout(() => {
        preview = document.createElement("video");
        preview.className = "preview";
        preview.muted = true; preview.loop = true; preview.playsInline = true;
        preview.setAttribute("aria-hidden", "true");
        preview.src = card.dataset.file;
        watch.append(preview);
        preview.play().then(() => preview && preview.classList.add("on")).catch(() => {});
      }, 350);
    });
    watch.addEventListener("pointerleave", () => {
      clearTimeout(timer);
      if (preview) { preview.pause(); preview.removeAttribute("src"); preview.load(); preview.remove(); preview = null; }
    });
  });
  const featureVideo = $(".feature-video");
  if (featureVideo) {
    const featureObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (!featureVideo.src) featureVideo.src = "videos/booking.mp4";
        featureVideo.play().catch(() => {});
      } else featureVideo.pause();
    }, { threshold: 0.4 });
    featureObserver.observe(featureVideo);
    document.addEventListener("visibilitychange", () => { if (document.hidden) featureVideo.pause(); });
  }
}

/* ---------- About: timeline line grows as you scroll ---------- */
function initTimeline() {
  const line = $(".tl-line i");
  if (!line) return;
  const list = line.closest(".timeline");
  if (reduceMotion.matches) { line.style.setProperty("--p", "1"); return; }
  scrollHooks.push(() => {
    const r = list.getBoundingClientRect();
    const p = clamp((innerHeight * 0.7 - r.top) / r.height, 0, 1);
    line.style.setProperty("--p", p.toFixed(3));
  });
}

/* ---------- Contact form (Formspree) ----------
   Keeps the message if sending fails, and clears it only after Formspree
   accepts it. Until Formspree is set up, it offers to send by email. */
function initForm() {
  const form = $("form.c-form");
  if (!form) return;
  const status = $("#status");
  const message = form.elements.message;
  const button = $("button[type=submit]", form);
  const fallback = $(".fallback", form);
  const checkMessage = () => message.setCustomValidity(message.value.trim() ? "" : "Please enter a message.");
  message.addEventListener("input", checkMessage);

  const emailVersion = () => {
    const topic = form.elements.service.value;
    const body = message.value.trim() + "\n\nFrom: " + form.elements.name.value.trim() +
      "\nEmail: " + form.elements.email.value.trim() + (topic ? "\nInterested in: " + topic : "");
    return mailto("Message from the LOC MADE website", body);
  };
  const say = (text, kind) => { status.textContent = text; status.className = kind || ""; };

  form.addEventListener("submit", async event => {
    event.preventDefault();
    checkMessage();
    if (!form.reportValidity()) return;
    fallback.hidden = true;
    if (!isSet(config.form) || !config.form.startsWith("https://formspree.io/f/")) {
      say("Online form delivery isn’t set up yet, so this message was not sent. You can send it from your email app instead.", "warn");
      fallback.href = emailVersion();
      fallback.hidden = false;
      return;
    }
    button.disabled = true;
    say("Sending…");
    try {
      const options = { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } };
      if (AbortSignal.timeout) options.signal = AbortSignal.timeout(20000);
      const response = await fetch(config.form, options);
      if (!response.ok) throw new Error("Delivery failed");
      form.reset();
      say("Thanks! Your message was sent. I’ll reply by email.", "ok");
    } catch {
      say("I couldn’t confirm delivery. Your message is still here. Please try again, or email me directly.", "warn");
      fallback.href = emailVersion();
      fallback.hidden = false;
    } finally {
      button.disabled = false;
    }
  });
}

/* =====================================================================
   START-UP — each part runs only on pages that have it
   ===================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  window.LOCMADE_READY = true;
  const parts = [
    initDetails, initMenu, initNavInk, initReveal, initPointerEffects, initDock, initCopy, initStrips, initScrub,
    initHero, initStory, initPlanner,
    typeof initTimeline === "function" ? initTimeline : null,
    () => { const slider = $(".slider"); if (slider) initSlider(slider); },
    typeof initServices === "function" ? initServices : null,
    typeof initGallery === "function" ? initGallery : null,
    typeof initExampleViewer === "function" ? initExampleViewer : null,
    typeof initForm === "function" ? initForm : null
  ];
  for (const part of parts) {
    if (!part) continue;
    try { part(); } catch (error) { console.warn("LOC MADE:", part.name || "part", "could not start", error); }
  }
  initScroll();
});
