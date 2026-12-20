/* Seaside Villa La Tejita — site behaviour */
(function () {
  "use strict";

  const CFG = window.VILLA_CONFIG || {};
  const I18N = window.I18N;
  const t = I18N.t;
  const nights = I18N.nights;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------ */
  /* Photos                                                              */
  /* ------------------------------------------------------------------ */
  /* Hero slider photos, in order. Captions and alt texts live in i18n.js ("photo.<file name>"). */
  const PHOTOS = [
    "living-room",                                                                     // first photo, also the link preview (og-image.jpg)
    "balcony-table",                                                                   // the terrace
    "living-balcony", "living-stairs",                                                 // main floor
    "dining", "kitchen", "kitchen-terrace",
    "bedroom-double", "bedroom-detail", "bedroom-twin",                                // upper floor
    "bathroom", "shower-room",
    "patio", "stairs", "garage", "utility",                                            // ground floor & garden
    "beach-sunset", "beach-boats", "beach-footprints"                                  // La Tejita beach, 250 m down the road
  ].map((name) => ({
    src: name + ".jpg",
    get label() { return t("photo." + name)[0]; },
    get alt() { return t("photo." + name)[1]; }
  }));
  const img = (name) => "images/" + name;
  /* small copies for the thumbnail strips, so a 19-photo gallery stays light */
  const thumb = (name) => "images/thumbs/" + name;

  /* ------------------------------------------------------------------ */
  /* Contact details from config                                         */
  /* ------------------------------------------------------------------ */
  function applyContact() {
    if (CFG.phone) {
      const tel = "tel:" + CFG.phone.replace(/[^\d+]/g, "");
      $$("[data-config-phone]").forEach((a) => {
        a.href = tel;
        a.hidden = false;
        const span = a.querySelector("span");
        (span || a).textContent = CFG.phone;
      });
    }
    if (CFG.email) {
      $$("[data-config-email]").forEach((a) => {
        a.href = "mailto:" + CFG.email;
        a.hidden = false;
        const span = a.querySelector("span");
        (span || a).textContent = CFG.email;
      });
    }
    if (CFG.whatsapp) {
      $$("[data-config-whatsapp]").forEach((a) => (a.href = "https://wa.me/" + CFG.whatsapp));
    }
    /* Link to our other villa's site.

       index.html already carries a working href, so the button shows with
       JavaScript off. This only improves it, and is deliberately unable to make
       it disappear by accident:
         - a non-empty CFG.sisterUrl replaces the href;
         - an empty or missing one leaves the href from index.html alone, so a
           stale cached config.js can never delete the button;
         - the only removal is a local .html path on a genuinely public site
           (http/https), where that file would not exist. Any other protocol —
           file://, and anything unexpected — keeps the button.
       To drop the button for good, delete the <a class="sister-link"> element. */
    const sisterLinks = $$("[data-sister-link]");
    if (sisterLinks.length) {
      const configured = typeof CFG.sisterUrl === "string" ? CFG.sisterUrl.trim() : "";
      const target = configured || sisterLinks[0].getAttribute("href") || "";
      const isLocalCopy = /\.html?(?:[?#].*)?$/i.test(target);
      // localhost / 127.0.0.1 / home-network IPs (VS Code Live Server, OTEVRIT WEBY.bat) are still a local copy
      const onDevServer = /^(localhost|127\.\d+\.\d+\.\d+|\[::1\]|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/i.test(location.hostname);
      const onPublicSite = (location.protocol === "http:" || location.protocol === "https:") && !onDevServer;

      if (isLocalCopy && onPublicSite) {
        sisterLinks.forEach((a) => a.remove());
        console.warn("[villa] sisterUrl still points at a local copy (" + target +
                     "); the link is hidden. Put the real address in js/config.js.");
      } else if (target) {
        const setSisterHref = () => sisterLinks.forEach((a) => {
          let href = target;
          try {
            const u = new URL(target, location.href);
            u.searchParams.set("lang", I18N.lang);
            href = u.toString();
          } catch (e) { /* odd URL in config: use it exactly as typed */ }
          a.href = href;
          a.hidden = false;
        });
        setSisterHref();
        I18N.onChange(setSisterHref);
      }
    }
    $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
  }

  /* ------------------------------------------------------------------ */
  /* Navigation                                                          */
  /* ------------------------------------------------------------------ */
  function initNav() {
    const toggle = $(".nav-toggle");
    const list = $("#nav-list");
    const setOpen = (open) => {
      list.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", t(open ? "a11y.closeMenu" : "a11y.openMenu"));
    };
    toggle.addEventListener("click", () => setOpen(!list.classList.contains("is-open")));
    setOpen(false);
    I18N.onChange(() => setOpen(list.classList.contains("is-open")));
    list.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });

    // where the site itself starts, just below the full-screen cover photo
    const pageTop = () => {
      const page = $(".page");
      return page ? page.getBoundingClientRect().top + window.scrollY : 0;
    };

    // "Home" and the logo go back to the top of the site (the menu bar, below the cover)
    $$('a[href="#top"]').forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      history.replaceState(null, "", location.pathname + location.search);
    }));

    // slow, soft glide; any scroll, touch or key from the visitor takes over at once
    const glideTo = (y) => {
      if (reduceMotion) { window.scrollTo({ top: y, behavior: "instant" }); return; }
      const from = window.scrollY, t0 = performance.now(), duration = 1500;
      const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
      const stops = ["wheel", "touchstart", "pointerdown", "keydown"];
      let on = true;
      const stop = () => { on = false; stops.forEach((n) => window.removeEventListener(n, stop)); };
      stops.forEach((n) => window.addEventListener(n, stop, { passive: true }));
      const step = (now) => {
        if (!on) return;
        const p = Math.min(1, Math.max(0, (now - t0) / duration));
        window.scrollTo({ top: from + (y - from) * ease(p), behavior: "instant" });
        if (p < 1) requestAnimationFrame(step); else stop();
      };
      requestAnimationFrame(step);
    };

    // "Discover the Villa" and the line at the bottom of the cover glide down to the site itself
    $$("[data-cover-scroll]").forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault();
      const first = $(".hero") || $(".page");
      const y = first.getBoundingClientRect().top + window.scrollY - 64 - 24;   // slim bar + breathing room
      glideTo(y);
    }));

    // the top bar stays pinned and turns into a slim frosted bar once the page moves
    const topBar = $(".cover-bar");
    if (topBar) {
      const setScrolled = () => topBar.classList.toggle("is-scrolled", window.scrollY > 40);
      window.addEventListener("scroll", setScrolled, { passive: true });
      setScrolled();
    }

    // compact menu bar once the page is scrolled (gap between the two thresholds avoids flicker)
    const header = $(".site-header");
    const updateStuck = () => {
      const y = window.scrollY - pageTop();          // measured from below the cover
      if (y > 160) header.classList.add("is-stuck");
      else if (y < 40) header.classList.remove("is-stuck");
    };

    // only in-page anchors: the sister-site link lives in this list too, and its
    // href is a URL, which querySelector below would choke on
    const links = $$('a[href^="#"]', list);
    const targets = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
    const setActive = (id) => links.forEach((a) => {
      const on = a.getAttribute("href") === "#" + id;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    // section positions are measured once (and on resize), not on every scroll event
    let tops = [];
    const measure = () => { tops = targets.map((t) => [t.id, t.getBoundingClientRect().top + window.scrollY]); };
    let ticking = false;
    const onScroll = () => {
      ticking = false;
      const y = window.scrollY + window.innerHeight * 0.35;
      let current = "top";
      tops.forEach(([id, top]) => { if (id !== "top" && top <= y) current = id; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = "contact";
      setActive(current);
      updateStuck();
    };
    window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    window.addEventListener("resize", () => { measure(); onScroll(); });
    window.addEventListener("load", () => { measure(); onScroll(); });
    if ("ResizeObserver" in window) new ResizeObserver(measure).observe(document.body);
    measure();
    onScroll();
  }

  /* ------------------------------------------------------------------ */
  /* Hero slider                                                         */
  /* ------------------------------------------------------------------ */
  function initSlider() {
    const root = $(".slider");
    const viewport = $(".slider-viewport", root);
    const thumbs = $(".slider-thumbs", root);
    const caption = $(".slider-caption", root);
    const photos = PHOTOS;
    let index = 0;
    let timer = null;
    let lastSwipe = 0;
    let hovering = false;

    photos.forEach((p, i) => {
      const fig = document.createElement("figure");
      fig.className = "slide" + (i === 0 ? " is-active" : "");
      fig.setAttribute("role", "group");
      fig.setAttribute("aria-roledescription", "slide");
      fig.innerHTML = `<img src="${img(p.src)}" alt="" ${i > 1 ? 'loading="lazy"' : ""} width="1024" height="768">`;
      fig.addEventListener("click", () => { if (Date.now() - lastSwipe > 400) viewer.open(index); });
      viewport.appendChild(fig);

      const b = document.createElement("button");
      b.className = "thumb";
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", i === 0 ? "true" : "false");
      b.innerHTML = `<img src="${thumb(p.src)}" alt="" loading="lazy">`;
      b.addEventListener("click", () => { go(i); restart(); });
      thumbs.appendChild(b);
    });

    const slides = $$(".slide", viewport);
    const thumbBtns = $$(".thumb", thumbs);

    function applyLabels() {
      photos.forEach((p, i) => {
        slides[i].setAttribute("aria-label", t("slider.slide", { i: i + 1, n: photos.length, label: p.label || p.alt }));
        slides[i].querySelector("img").alt = p.alt;
        thumbBtns[i].setAttribute("aria-label", p.label || p.alt);
      });
      caption.textContent = [photos[index].label, `${index + 1}/${photos.length}`].filter(Boolean).join(" · ");
    }
    I18N.onChange(applyLabels);

    function go(i) {
      index = (i + photos.length) % photos.length;
      slides.forEach((s, n) => s.classList.toggle("is-active", n === index));
      thumbBtns.forEach((t, n) => t.setAttribute("aria-selected", n === index ? "true" : "false"));
      caption.textContent = [photos[index].label, `${index + 1}/${photos.length}`].filter(Boolean).join(" · ");
      root.dispatchEvent(new CustomEvent("slidechange", { detail: index }));
      const t = thumbBtns[index];
      thumbs.scrollTo({ left: t.offsetLeft - thumbs.clientWidth / 2 + t.clientWidth / 2, behavior: reduceMotion ? "auto" : "smooth" });
    }
    function start() {
      if (reduceMotion || timer) return;
      timer = setInterval(() => go(index + 1), 6000);
      root.classList.remove("is-paused");
      root.dispatchEvent(new CustomEvent("slidechange", { detail: index }));
    }
    function stop() { clearInterval(timer); timer = null; root.classList.add("is-paused"); }
    function restart() { stop(); start(); }

    $(".prev", root).addEventListener("click", () => { go(index - 1); restart(); });
    $(".next", root).addEventListener("click", () => { go(index + 1); restart(); });
    root.addEventListener("mouseenter", () => { hovering = true; stop(); });
    root.addEventListener("mouseleave", () => { hovering = false; if (!viewer.isOpen()) start(); });
    root.addEventListener("focusin", stop);
    root.addEventListener("focusout", () => { if (!viewer.isOpen()) start(); });
    root.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { go(index - 1); }
      if (e.key === "ArrowRight") { go(index + 1); }
    });

    // swipe
    let x0 = null;
    root.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; stop(); }, { passive: true });
    root.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) { go(index + (dx < 0 ? 1 : -1)); lastSwipe = Date.now(); }
      x0 = null; start();
    });

    /* The thumbnail strip can be tucked away so the photo shows in full.
       The choice is remembered for the visitor's next page view. */
    const thumbsToggle = $(".thumbs-toggle", root);
    const THUMBS_KEY = "seaside.thumbsHidden";
    function setThumbs(hidden, remember) {
      root.classList.toggle("thumbs-hidden", hidden);
      thumbsToggle.setAttribute("aria-expanded", String(!hidden));
      thumbsToggle.setAttribute("aria-label", t(hidden ? "slider.showThumbs" : "slider.hideThumbs"));
      thumbsToggle.title = thumbsToggle.getAttribute("aria-label");
      thumbs.inert = hidden;
      if (remember) { try { localStorage.setItem(THUMBS_KEY, hidden ? "1" : "0"); } catch (e) { /* storage off: fine */ } }
    }
    if (thumbsToggle) {
      let startHidden = false;
      try { startHidden = localStorage.getItem(THUMBS_KEY) === "1"; } catch (e) { /* storage off: fine */ }
      setThumbs(startHidden, false);
      I18N.onChange(() => setThumbs(root.classList.contains("thumbs-hidden"), false));
      thumbsToggle.addEventListener("click", () => setThumbs(!root.classList.contains("thumbs-hidden"), true));
      // on touch screens: drag the strip down to tuck it away, drag the tab up to bring it back
      let ty = null;
      const onStart = (e) => { ty = e.touches[0].clientY; };
      const onEnd = (e) => {
        if (ty === null) return;
        const dy = e.changedTouches[0].clientY - ty;
        ty = null;
        if (dy > 30) setThumbs(true, true);
        else if (dy < -30) setThumbs(false, true);
      };
      [thumbs, thumbsToggle].forEach((el) => {
        el.addEventListener("touchstart", onStart, { passive: true });
        el.addEventListener("touchend", onEnd);
      });
    }

    // full-screen viewer showing the whole photo; the slider picks up where the viewer left off
    const viewer = initViewer(photos, (last) => {
      go(last);
      if (!hovering) start();
    });
    $(".slider-expand", root).addEventListener("click", () => viewer.open(index));
    root.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.closest(".slide")) viewer.open(index);
    });
    const openViewer = viewer.open;
    viewer.open = (i) => { stop(); openViewer(i); };

    applyLabels();
    go(0);
    start();
  }

  /* ------------------------------------------------------------------ */
  /* Full-screen photo viewer                                            */
  /* ------------------------------------------------------------------ */
  function initViewer(photos, onClose) {
    const box = document.createElement("div");
    box.className = "viewer";
    box.hidden = true;
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.innerHTML = `
      <div class="viewer-top">
        <p class="viewer-caption" aria-live="polite"><span class="viewer-count"></span><span class="viewer-label"></span></p>
        <button class="viewer-close" type="button"><svg class="icon" aria-hidden="true"><use href="#i-close"/></svg></button>
      </div>
      <div class="viewer-stage">
        <button class="viewer-nav prev" type="button"><svg class="icon" aria-hidden="true"><use href="#i-left"/></svg></button>
        <figure class="viewer-figure"><img alt=""></figure>
        <button class="viewer-nav next" type="button"><svg class="icon" aria-hidden="true"><use href="#i-right"/></svg></button>
      </div>
      <div class="viewer-thumbs"></div>`;
    document.body.appendChild(box);

    const imgEl = $(".viewer-figure img", box);
    const figure = $(".viewer-figure", box);
    const countEl = $(".viewer-count", box);
    const labelEl = $(".viewer-label", box);
    const closeBtn = $(".viewer-close", box);
    const prevBtn = $(".viewer-nav.prev", box);
    const nextBtn = $(".viewer-nav.next", box);
    const strip = $(".viewer-thumbs", box);
    const thumbs = photos.map((p, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "viewer-thumb";
      b.innerHTML = `<img src="${thumb(p.src)}" alt="" loading="lazy">`;
      b.addEventListener("click", () => show(i));
      strip.appendChild(b);
      return b;
    });

    let current = 0;
    let returnFocus = null;
    let scrollbarGap = 0;

    function applyLabels() {
      box.setAttribute("aria-label", t("viewer.label"));
      closeBtn.setAttribute("aria-label", t("viewer.close"));
      prevBtn.setAttribute("aria-label", t("slider.prev"));
      nextBtn.setAttribute("aria-label", t("slider.next"));
      thumbs.forEach((b, i) => b.setAttribute("aria-label", photos[i].label || photos[i].alt));
      countEl.textContent = `${current + 1} / ${photos.length}`;
      labelEl.textContent = photos[current].label;
      imgEl.alt = photos[current].alt;
    }
    I18N.onChange(() => { if (!box.hidden) applyLabels(); });

    function show(i, direction = 0) {
      current = (i + photos.length) % photos.length;
      const p = photos[current];
      figure.classList.remove("is-in", "from-left", "from-right");
      void figure.offsetWidth; // restart the entrance animation
      if (direction) figure.classList.add(direction > 0 ? "from-right" : "from-left");
      figure.classList.add("is-in");
      imgEl.src = img(p.src);
      applyLabels();
      thumbs.forEach((b, n) => b.setAttribute("aria-current", String(n === current)));
      const tb = thumbs[current];
      strip.scrollTo({ left: tb.offsetLeft - strip.clientWidth / 2 + tb.clientWidth / 2, behavior: reduceMotion ? "auto" : "smooth" });
      // warm up the neighbours so arrowing feels instant
      [current - 1, current + 1].forEach((n) => { new Image().src = img(photos[(n + photos.length) % photos.length].src); });
    }

    function open(i) {
      returnFocus = document.activeElement;
      scrollbarGap = window.innerWidth - document.documentElement.clientWidth;
      document.documentElement.style.overflow = "hidden";
      if (scrollbarGap) document.body.style.paddingRight = scrollbarGap + "px";
      box.hidden = false;
      requestAnimationFrame(() => box.classList.add("is-open"));
      show(i);
      closeBtn.focus();
    }

    function close() {
      if (box.hidden) return;
      box.classList.remove("is-open");
      box.hidden = true;
      document.documentElement.style.overflow = "";
      document.body.style.paddingRight = "";
      if (returnFocus && returnFocus.focus) returnFocus.focus({ preventScroll: true });
      onClose(current);
    }

    closeBtn.addEventListener("click", close);
    prevBtn.addEventListener("click", () => show(current - 1, -1));
    nextBtn.addEventListener("click", () => show(current + 1, 1));
    $(".viewer-stage", box).addEventListener("click", (e) => { if (e.target === e.currentTarget) close(); });
    box.addEventListener("click", (e) => { if (e.target === box) close(); });

    box.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); show(current - 1, -1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); show(current + 1, 1); }
      else if (e.key === "Tab") {                       // keep focus inside the viewer
        const focusables = $$("button", box);
        const first = focusables[0], last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    // swipe between photos on touch screens
    let sx = null, sy = null;
    box.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    box.addEventListener("touchend", (e) => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(current + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
      else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) close();          // swipe down to close
      sx = sy = null;
    });

    return { open, close, isOpen: () => !box.hidden };
  }

  /* ------------------------------------------------------------------ */
  /* Dates helpers (local time, keys as YYYY-MM-DD)                      */
  /* ------------------------------------------------------------------ */
  const pad = (n) => String(n).padStart(2, "0");
  const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseKey = (k) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const nightsBetween = (a, b) => Math.round((b - a) / 86400000);
  const today = (() => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); })();
  // formatters are cached per language (the calendar formats hundreds of dates)
  const formatCache = {};
  const fmt = () => {
    const loc = I18N.locale;
    if (!formatCache[loc]) {
      const df = (o) => new Intl.DateTimeFormat(loc, o);
      formatCache[loc] = {
        long: df({ weekday: "short", day: "numeric", month: "short", year: "numeric" }),
        aria: df({ weekday: "long", day: "numeric", month: "long", year: "numeric" }),
        month: df({ month: "long" }),
        monthYear: df({ month: "short", year: "numeric" }),
        short: df({ day: "numeric", month: "short" }),
        czk: new Intl.NumberFormat(loc, { style: "currency", currency: "CZK", maximumFractionDigits: 0 }),
        num: new Intl.NumberFormat(loc, { maximumFractionDigits: 0 })
      };
    }
    return formatCache[loc];
  };
  const cap = (str) => str.charAt(0).toUpperCase() + str.slice(1);
  /* Prices are set in euros (config.js). Czech shows Czech crowns, converted at CFG.czkRate
     and rounded to tens; every other language shows euros with the sign after the number.
     local() converts a euro amount into the shown currency, money() formats a shown amount. */
  const inCzk = () => I18N.lang === "cs" && CFG.czkRate > 0;
  const local = (eur) => (inCzk() ? Math.round((eur * CFG.czkRate) / 10) * 10 : eur);
  const money = (v) => (inCzk() ? fmt().czk.format(v) : `${fmt().num.format(v)}\u00a0€`);
  // a season name may be plain text or { en, cs, es }
  const seasonName = (s) => (s.name && typeof s.name === "object" ? s.name[I18N.lang] || s.name.en : s.name);

  function seasonFor(date) {
    const md = `${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    const list = CFG.seasons || [];
    for (const s of list) {
      const inside = s.from <= s.to ? md >= s.from && md <= s.to : md >= s.from || md <= s.to;
      if (inside) return s;
    }
    return list[list.length - 1] || { name: "", nightly: 0 };
  }

  /* ------------------------------------------------------------------ */
  /* "Request dates": the buttons marked data-inquiry open the form. */
  /* Their mailto link is the fallback when scripts or dialogs fail.     */
  /* ------------------------------------------------------------------ */
  const inquiryHref = () => {
    const villa = (CFG.legal && CFG.legal.villaName) || "";
    return `mailto:${CFG.email || ""}?subject=${encodeURIComponent(t("inquiry.subject", { villa }))}&body=${encodeURIComponent(t("inquiry.body", { villa }))}`;
  };
  function initInquiry() {
    const set = () => $$("[data-inquiry]").forEach((a) => { a.href = inquiryHref(); });
    set();
    I18N.onChange(set);
    if (typeof HTMLDialogElement !== "function") return;   // old browsers keep the plain mailto link

    /* The click opens the enquiry form. "Send" posts it to poptavka.php on our own
       hosting, which e-mails it to the owner. If that fails (or the page runs where
       there is no PHP, e.g. a local preview), the guest gets the finished message
       to send by e-mail instead, so no enquiry is lost. */
    const dlg = document.createElement("dialog");
    dlg.className = "ask";
    document.body.appendChild(dlg);
    let shownLang = null;                                  // a half-written request survives closing the window
    const maxGuests = CFG.maxGuests || 10;
    const minNights = CFG.minNights || 1;
    const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const plusDays = (value, n) => { const [y, m, d] = value.split("-").map(Number); return iso(new Date(y, m - 1, d + n)); };
    const showDate = (value) => new Intl.DateTimeFormat(I18N.locale, { dateStyle: "long" }).format(new Date(value + "T12:00:00"));

    function render() {
      shownLang = I18N.lang;
      const opt = `<span class="opt">${t("ask.optional")}</span>`;
      dlg.setAttribute("aria-label", t("cover.book"));
      dlg.innerHTML = `
        <button class="trip-close" type="button" aria-label="${t("trip.close")}"><svg class="icon" aria-hidden="true"><use href="#i-close"/></svg></button>
        <h3 class="ask-title">${t("cover.book")}</h3>
        <form class="ask-form" novalidate>
          <div class="field"><label for="ask-name">${t("ask.name")}</label>
            <input id="ask-name" name="name" type="text" autocomplete="name" maxlength="100" required></div>
          <div class="field"><label for="ask-email">${t("ask.email")}</label>
            <input id="ask-email" name="email" type="email" autocomplete="email" maxlength="150" required></div>
          <div class="field-row">
            <div class="field"><label for="ask-arrival">${t("ask.arrival")}</label>
              <input id="ask-arrival" name="arrival" type="date" min="${iso(new Date())}" required></div>
            <div class="field"><label for="ask-departure">${t("ask.departure")}</label>
              <input id="ask-departure" name="departure" type="date" min="${plusDays(iso(new Date()), minNights)}" required></div>
          </div>
          <div class="field-row">
            <div class="field"><label for="ask-guests">${t("ask.guests")}</label>
              <input id="ask-guests" name="guests" type="number" inputmode="numeric" min="1" max="${maxGuests}" step="1" required></div>
            <div class="field"><label for="ask-phone">${t("ask.phone")} ${opt}</label>
              <input id="ask-phone" name="phone" type="tel" autocomplete="tel" maxlength="40"></div>
          </div>
          <div class="field"><label for="ask-message">${t("ask.message")} ${opt}</label>
            <textarea id="ask-message" name="message" rows="4" maxlength="1000" placeholder="${t("ask.placeholder")}"></textarea></div>
          <div class="ask-trap" aria-hidden="true"><label>Website <input name="website" type="text" tabindex="-1" autocomplete="off"></label></div>
          <p class="form-error" role="alert"></p>
          <button class="btn btn-primary btn-block" type="submit">${t("ask.send")}</button>
          <div class="ask-after" role="status"></div>
        </form>`;
      const { arrival, departure } = $("form", dlg).elements;
      arrival.addEventListener("change", () => {           // departure follows the arrival and the minimum stay
        if (!arrival.value) return;
        departure.min = plusDays(arrival.value, minNights);
        if (departure.value && departure.value < departure.min) departure.value = "";
      });
    }

    async function post(form) {
      const data = new URLSearchParams(new FormData(form));
      data.set("villa", CFG.formVilla || "");
      data.set("lang", I18N.lang);
      const stop = new AbortController();
      const timer = setTimeout(() => stop.abort(), 20000);
      try {
        const res = await fetch(CFG.formEndpoint, { method: "POST", body: data, signal: stop.signal });
        return res.ok && (await res.json()).ok === true;
      } catch (err) {
        return false;
      } finally {
        clearTimeout(timer);
      }
    }

    /* Sending failed: offer the same request as a ready-made e-mail. */
    function offerEmail(form) {
      const f = form.elements;
      const villa = (CFG.legal && CFG.legal.villaName) || "";
      const subject = t("inquiry.subject", { villa });
      const text = [
        `${t("ask.villa")}: ${villa}`,
        `${t("ask.arrival")}: ${showDate(f.arrival.value)}`,
        `${t("ask.departure")}: ${showDate(f.departure.value)}`,
        `${t("ask.guests")}: ${f.guests.value}`,
        "",
        `${t("ask.name")}: ${f.name.value.trim()}`,
        `${t("ask.email")}: ${f.email.value.trim()}`,
        ...(f.phone.value.trim() ? [`${t("ask.phone")}: ${f.phone.value.trim()}`] : []),
        ...(f.message.value.trim() ? ["", `${t("ask.message")}:`, f.message.value.trim()] : [])
      ].join("\n");
      const enc = (s) => encodeURIComponent(s.replace(/\r?\n/g, "\r\n"));
      const after = $(".ask-after", form);
      after.innerHTML = `
        <p>${t("ask.failed")}</p>
        <div class="ask-options">
          <a class="btn btn-ghost" data-ask-mail>${t("ask.mail")}</a>
          <a class="btn btn-ghost" data-ask-gmail target="_blank" rel="noopener noreferrer">${t("ask.gmail")}</a>
          <button class="btn btn-ghost" type="button">${t("ask.copy")}</button>
        </div>`;
      $("[data-ask-mail]", after).href = `mailto:${CFG.email || ""}?subject=${enc(subject)}&body=${enc(text)}`;
      $("[data-ask-gmail]", after).href = `https://mail.google.com/mail/?view=cm&fs=1&to=${enc(CFG.email || "")}&su=${enc(subject)}&body=${enc(text)}`;
      const copyBtn = $("button", after);
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(`${CFG.email || ""}\n${subject}\n\n${text}`);
          copyBtn.textContent = t("ask.copied");
        } catch (err) { copyBtn.textContent = CFG.email || ""; }   // copying blocked: at least show where to write
      });
      after.scrollIntoView({ block: "nearest" });
    }

    async function send(form) {
      const button = $("button[type=submit]", form);
      if (button.disabled) return;                         // already on its way
      const f = form.elements;
      const error = $(".form-error", form);
      const checks = [
        [f.name, t("ask.nameError")], [f.email, t("ask.emailError")], [f.arrival, t("ask.arrivalError")],
        [f.departure, t("ask.departureError", { n: minNights })], [f.guests, t("ask.guestsError", { n: maxGuests })]
      ];
      const bad = checks.find(([x]) => !x.checkValidity() || !x.value.trim());
      checks.forEach(([x]) => x.setAttribute("aria-invalid", String(!!bad && x === bad[0])));
      error.textContent = bad ? bad[1] : "";
      $(".ask-after", form).innerHTML = "";
      if (bad) { bad[0].focus(); return; }

      button.disabled = true;
      button.textContent = t("ask.sending");
      const sent = await post(form);
      if (!form.isConnected) return;                       // the window was redrawn in another language meanwhile
      button.disabled = false;
      button.textContent = t("ask.send");
      if (!sent) { offerEmail(form); return; }

      const done = document.createElement("div");
      done.className = "form-success";
      done.tabIndex = -1;
      done.setAttribute("role", "status");
      const title = document.createElement("h4");
      const note = document.createElement("p");
      title.textContent = t("ask.sentTitle");
      note.textContent = t("ask.sentText", { email: f.email.value.trim() });
      done.append(title, note);
      form.replaceWith(done);
      $(".ask-title", dlg).remove();
      done.focus();
      shownLang = null;                                    // next time a fresh form
    }

    document.addEventListener("click", (e) => {
      const link = e.target.closest("[data-inquiry]");
      if (!link || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      if (shownLang !== I18N.lang) render();
      if (!dlg.open) dlg.showModal();
      ($("#ask-name", dlg) || dlg).focus();
    });
    dlg.addEventListener("click", (e) => { if (e.target.closest(".trip-close")) dlg.close(); });
    dlg.addEventListener("submit", (e) => { e.preventDefault(); send(e.target); });
  }

  /* ------------------------------------------------------------------ */
  /* No calendar on the page (bookings are made by email): the floating  */
  /* button still shows the lowest nightly price.                        */
  /* ------------------------------------------------------------------ */
  function initBooking() {
    const seasons = CFG.seasons || [];
    const floatPrice = $("[data-float-price]");
    if (!floatPrice || !seasons.length) return;
    const show = () => { floatPrice.textContent = t("float.from", { price: money(local(Math.min(...seasons.map((x) => x.nightly)))) }); };
    show();
    I18N.onChange(show);
  }

  /* ------------------------------------------------------------------ */
  /* Architecture of the house: the floor you are reading lights up in   */
  /* the drawing; room names are squeezed to fit their room if a         */
  /* language runs long.                                                 */
  /* ------------------------------------------------------------------ */
  function initArch() {
    const sec = $(".arch");
    if (!sec) return;
    const marks = $$(".arch-hl, .arch-lv", sec);
    const show = (n) => marks.forEach((m) => m.classList.toggle("is-active", m.dataset.floor === n));
    show("1");
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) show(en.target.dataset.floor); });
      }, { rootMargin: "-40% 0px -55% 0px" });
      $$(".arch-floor", sec).forEach((f) => io.observe(f));
    }
    const fit = () => $$("text[data-fit]", sec).forEach((t) => {
      t.removeAttribute("textLength");
      t.removeAttribute("lengthAdjust");
      const max = Number(t.dataset.fit);
      if (t.getComputedTextLength() > max) {
        t.setAttribute("textLength", max);
        t.setAttribute("lengthAdjust", "spacingAndGlyphs");
      }
    });
    fit();
    I18N.onChange(fit);
    if (document.fonts) document.fonts.ready.then(fit);
  }

  /* ------------------------------------------------------------------ */
  /* House rules: the bullets drift a little with the pointer, each at   */
  /* its own depth, so the field feels alive (pointer devices only).     */
  /* ------------------------------------------------------------------ */
  function initRulesOrbit() {
    const field = $(".rules-orbit");
    if (!field || reduceMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const items = $$(".orbit-item", field);
    const depths = [14, 26, 18, 32, 22, 12, 28, 20];
    let frame = 0;
    field.addEventListener("pointermove", (e) => {
      const r = field.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => items.forEach((el, i) => {
        const d = depths[i % depths.length];
        el.style.setProperty("--mx", `${(-x * d).toFixed(1)}px`);
        el.style.setProperty("--my", `${(-y * d).toFixed(1)}px`);
      }));
    });
    field.addEventListener("pointerleave", () => items.forEach((el) => { el.style.setProperty("--mx", "0px"); el.style.setProperty("--my", "0px"); }));
  }

  /* ------------------------------------------------------------------ */
  /* House rules entrance, timed like phosvillas.gr: while the whole     */
  /* section (title and list) fits on screen the bullets glide in from   */
  /* both sides (1.9 s, easing out) and the text fades in; as soon as    */
  /* the next scroll moves it off, up or down, they glide out again.     */
  /* ------------------------------------------------------------------ */
  function initRulesScroll() {
    const field = $(".rules-orbit"), head = $("#rules .section-head");
    const list = window.matchMedia("(hover: none), (max-width: 760px)");   // phones: a plain list, always shown
    if (!field || !head || reduceMotion) return;
    let frame = 0;
    function update() {
      frame = 0;
      const on = !list.matches;
      field.classList.toggle("is-anim", on);
      if (!on) return;
      const vh = window.innerHeight;
      const top = head.getBoundingClientRect().top, bottom = field.getBoundingClientRect().bottom;
      const fits = bottom - top <= vh - 60;
      // in view: the whole section on screen (with a little slack); on a short screen, its middle in view
      const inView = fits ? top >= 40 && bottom <= vh + 40 : top < vh * 0.5 && bottom > vh * 0.5;
      field.classList.toggle("is-on", inView);
    }
    const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    list.addEventListener("change", queue);
    update();
  }

  /* ------------------------------------------------------------------ */
  /* House rules order: longest title first, shortest last, dealt in     */
  /* turn to the left and right column so both taper the same way.       */
  /* Lengths differ per language, so it is redone on a language change.  */
  /* ------------------------------------------------------------------ */
  function initRulesOrder() {
    const field = $(".rules-orbit");
    if (!field) return;
    const widthOf = (li) => { const r = document.createRange(); r.selectNodeContents($("h3", li)); return r.getBoundingClientRect().width; };
    function sort() {
      field.classList.add("is-measuring");   // measure at natural size, not mid-animation
      const ranked = $$(".orbit-item", field).map((li) => [li, widthOf(li)]).sort((a, b) => b[1] - a[1]).map(([li]) => li);
      field.classList.remove("is-measuring");
      // the list fills the left column first: ranks 1, 3, 5, 7 there, then 2, 4, 6, 8 on the right
      ranked.filter((_, i) => i % 2 === 0).concat(ranked.filter((_, i) => i % 2 === 1)).forEach((li) => field.appendChild(li));
    }
    sort();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(sort);
    I18N.onChange(() => requestAnimationFrame(sort));
  }

  /* ------------------------------------------------------------------ */
  /* Scroll reveal                                                       */
  /* ------------------------------------------------------------------ */
  function initReveal() {
    if (reduceMotion || !("IntersectionObserver" in window)) return;
    const els = $$(".villa-head, .bento .b-card, .arch-head, .arch-floor, .island-grid li, .booking-layout, .seasons, .location-grid, .footer-cta");
    els.forEach((el) => el.classList.add("reveal"));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach((el) => io.observe(el));
  }

  /* ------------------------------------------------------------------ */
  /* Map loads only when asked (keeps scrolling smooth)                  */
  /* ------------------------------------------------------------------ */
  function initMap() {
    const card = $(".map-card");
    if (!card) return;
    const coords = (CFG.coords || "").trim();
    const zoom = CFG.mapZoom || 18;

    /* A "lat,lng" query pins the map on the house itself rather than the area.
       Without coordinates we fall back to the area search kept in the markup. */
    const embedSrc = () => coords
      ? "https://www.google.com/maps?q=" + encodeURIComponent(coords) +
        "&z=" + zoom + "&hl=" + I18N.lang + "&output=embed"
      : card.dataset.mapSrc;

    if (coords) {
      $$("[data-map-open]").forEach((a) => {
        a.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(coords);
      });
    }

    $("[data-map-load]", card).addEventListener("click", () => {
      const frame = document.createElement("iframe");
      frame.title = t("loc.mapTitle");
      frame.loading = "lazy";
      frame.referrerPolicy = "no-referrer-when-downgrade";
      frame.src = embedSrc();
      card.replaceChildren(frame);
    });
  }


  /* ------------------------------------------------------------------ */
  /* Day trips: a card opens the full story (content in js/trips.js)     */
  /* ------------------------------------------------------------------ */
  function initTrips() {
    const TRIPS = window.VILLA_TRIPS;
    const buttons = $$("[data-trip]");
    if (!TRIPS || !buttons.length || typeof HTMLDialogElement !== "function") {
      buttons.forEach((b) => b.remove());
      return;
    }

    const dlg = document.createElement("dialog");
    dlg.className = "trip";
    dlg.innerHTML = `
      <figure class="trip-hero">
        <img alt="">
        <figcaption><h3 class="trip-title"></h3><p class="trip-tagline"></p></figcaption>
        <button class="trip-close" type="button"><svg class="icon" aria-hidden="true"><use href="#i-close"/></svg></button>
      </figure>
      <div class="trip-body"></div>`;
    document.body.appendChild(dlg);

    const imgEl = $(".trip-hero img", dlg);
    const closeBtn = $(".trip-close", dlg);
    const body = $(".trip-body", dlg);
    let current = null;
    let returnFocus = null;

    function render() {
      const trip = TRIPS[current];
      const c = trip[I18N.lang] || trip.en;
      const list = (items) => `<ul>${items.map((x) => `<li>${x}</li>`).join("")}</ul>`;
      imgEl.src = img(trip.image);
      imgEl.alt = "";
      $(".trip-title", dlg).textContent = trip.title;
      $(".trip-tagline", dlg).textContent = c.tagline;
      closeBtn.setAttribute("aria-label", t("trip.close"));
      body.innerHTML = `
        <dl class="trip-facts">${c.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
        <div class="trip-story">${c.story.map((p, i) => `<p>${p}</p>` + (i === 0 && trip.photo ? `<figure class="trip-photo"><img src="${img(trip.photo)}" alt="" loading="lazy"></figure>` : "")).join("")}</div>
        <section class="trip-block trip-know"><h4>${t("trip.didYouKnow")}</h4>${list(c.didYouKnow)}</section>
        <section class="trip-block trip-tips"><h4>${t("trip.tips")}</h4>${list(c.tips)}</section>
        <a class="btn btn-primary trip-cta" href="${inquiryHref()}" data-inquiry><span>${t("trip.book")}</span><svg class="icon btn-arrow" aria-hidden="true"><use href="#i-arrow"/></svg></a>`;
      dlg.setAttribute("aria-label", trip.title);
    }

    function open(key) {
      if (!TRIPS[key]) return;
      current = key;
      returnFocus = document.activeElement;
      render();
      document.documentElement.style.overflow = "hidden";
      dlg.showModal();
      dlg.scrollTop = 0;
      closeBtn.focus();
    }
    const close = () => dlg.open && dlg.close();

    dlg.addEventListener("close", () => {
      document.documentElement.style.overflow = "";
      if (returnFocus && returnFocus.focus) returnFocus.focus({ preventScroll: true });
    });
    closeBtn.addEventListener("click", close);
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) close();                     // click on the dimmed backdrop
      if (e.target.closest(".trip-cta")) close();        // the enquiry window opens instead
    });
    I18N.onChange(() => { if (dlg.open) render(); });

    // the whole card opens the story, the button keeps it reachable by keyboard
    buttons.forEach((b) => {
      b.addEventListener("click", (e) => { e.stopPropagation(); open(b.dataset.trip); });
      const card = b.closest("[data-trip-card]");
      if (card) card.addEventListener("click", () => open(b.dataset.trip));
    });
  }

  applyContact();
  initMap();
  initTrips();
  initNav();
  initSlider();
  initBooking();
  initInquiry();
  initArch();
  initRulesOrder();
  initRulesOrbit();
  initRulesScroll();
  initReveal();
})();
