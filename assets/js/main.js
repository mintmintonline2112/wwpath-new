/* Worldwide Path – Homepage interactions (vanilla JS) */
(function () {
  "use strict";
  document.documentElement.classList.remove("no-js");

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const mqMobile = window.matchMedia("(max-width: 1024px)");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Sticky header shadow + back-to-top ---------- */
  const header = $("#header");
  const toTop = $("#toTop");
  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", y > 10);
    if (toTop) toTop.classList.toggle("is-visible", y > 600);
    ticking = false;
  }
  window.addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

  /* ---------- Mega menu / dropdowns ---------- */
  const navItems = $$(".nav__item.has-mega, .nav__item.has-drop");
  let closeTimer = null;

  function openItem(item) {
    navItems.forEach((other) => { if (other !== item) closeItem(other); });
    item.classList.add("is-open");
    $(".nav__link", item).setAttribute("aria-expanded", "true");
  }
  function closeItem(item) {
    item.classList.remove("is-open");
    $(".nav__link", item).setAttribute("aria-expanded", "false");
  }
  function closeAll() { navItems.forEach(closeItem); }

  navItems.forEach((item) => {
    const btn = $(".nav__link", item);

    // Click / tap toggles (desktop + mobile accordion)
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      // On desktop, a click right after hover-open should not immediately close the panel
      const justHovered = !mqMobile.matches && Date.now() - (item._hoverOpenedAt || 0) < 500;
      if (item.classList.contains("is-open") && !justHovered) closeItem(item);
      else openItem(item);
    });

    // Hover with intent delay (desktop only)
    item.addEventListener("mouseenter", () => {
      if (mqMobile.matches) return;
      clearTimeout(closeTimer);
      if (!item.classList.contains("is-open")) item._hoverOpenedAt = Date.now();
      openItem(item);
    });
    item.addEventListener("mouseleave", () => {
      if (mqMobile.matches) return;
      closeTimer = setTimeout(() => closeItem(item), 160);
    });

    // Close panel when focus leaves it (keyboard users)
    item.addEventListener("focusout", (e) => {
      if (mqMobile.matches) return;
      if (!item.contains(e.relatedTarget)) closeItem(item);
    });
  });

  document.addEventListener("click", (e) => {
    if (!mqMobile.matches && !e.target.closest(".nav")) closeAll();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const open = navItems.find((i) => i.classList.contains("is-open"));
    if (open) { closeItem(open); $(".nav__link", open).focus(); }
    if (nav && nav.classList.contains("is-open")) closeDrawer();
  });

  /* ---------- Mobile drawer ---------- */
  const nav = $("#nav");
  const burger = $("#burger");
  const overlay = $("#navOverlay");
  const burgerIcon = burger && $("use", burger);

  function openDrawer() {
    if (!nav || !burger) return;
    nav.classList.add("is-open");
    if (overlay) overlay.hidden = false;
    burger.setAttribute("aria-expanded", "true");
    burger.setAttribute("aria-label", "Đóng menu");
    burgerIcon.setAttribute("href", "#i-close");
    burger.style.position = "relative";
    burger.style.zIndex = "120";
    document.body.style.overflow = "hidden";
  }
  function closeDrawer() {
    if (!nav || !burger) { closeAll(); return; }
    nav.classList.remove("is-open");
    if (overlay) overlay.hidden = true;
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Mở menu");
    burgerIcon.setAttribute("href", "#i-menu");
    document.body.style.overflow = "";
    closeAll();
  }
  if (burger) burger.addEventListener("click", () => (nav.classList.contains("is-open") ? closeDrawer() : openDrawer()));
  if (overlay) overlay.addEventListener("click", closeDrawer);
  mqMobile.addEventListener("change", () => { closeDrawer(); closeAll(); });

  // Any link inside the menu closes menus after navigation
  $$(".nav a").forEach((a) => a.addEventListener("click", () => {
    closeAll();
    if (nav && nav.classList.contains("is-open")) closeDrawer();
  }));

  /* ---------- Tabs (ARIA, keyboard arrows) ---------- */
  function activateTab(tab, focus) {
    const list = tab.closest('[role="tablist"]');
    const tabs = $$('[role="tab"]', list);
    tabs.forEach((t) => {
      const selected = t === tab;
      t.setAttribute("aria-selected", String(selected));
      t.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !selected;
    });
    if (focus) tab.focus();
    tab.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  $$('[role="tablist"]').forEach((list) => {
    const tabs = $$('[role="tab"]', list);
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => activateTab(tab));
      tab.addEventListener("keydown", (e) => {
        let next = null;
        if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === "Home") next = tabs[0];
        if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); activateTab(next, true); }
      });
    });
  });

  // Links from menu/footer that open a specific tab (e.g. "Visa Bulletin")
  $$("[data-tab-link]").forEach((link) => {
    link.addEventListener("click", () => {
      const tab = $(`[role="tab"][data-tab="${link.dataset.tabLink}"]`);
      if (tab) activateTab(tab);
    });
  });

  /* ---------- Carousels (đội ngũ, đối tác) ---------- */
  // Cấu trúc: [data-carousel] > [data-track] (các slide là con trực tiếp) + [data-car="prev|next"] + [data-dots]
  const reduceCar = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  $$("[data-carousel]").forEach((root) => {
    const track = $("[data-track]", root);
    const dotsBox = $("[data-dots]", root);
    if (!track) return;
    const cards = [...track.children];
    if (!cards.length) return;
    const gap = () => parseFloat(getComputedStyle(track).columnGap) || 0;
    const step = () => cards[0].offsetWidth + gap(); // offsetWidth: không bị ảnh hưởng bởi transform scale
    const centered = root.hasAttribute("data-center"); // chế độ slide giữa nổi bật
    const perView = () => (centered ? 1 : Math.max(1, Math.round((track.clientWidth + gap()) / step())));
    const pages = () => Math.max(1, cards.length - perView() + 1);
    const current = () => Math.round(track.scrollLeft / step());
    const goTo = (i) => {
      const n = pages();
      track.scrollTo({ left: (((i % n) + n) % n) * step() });
    };
    const syncDots = () => {
      const c = Math.min(current(), pages() - 1);
      if (centered) cards.forEach((card, i) => card.classList.toggle("is-active", i === c));
      if (!dotsBox) return;
      $$("button", dotsBox).forEach((d, i) => d.setAttribute("aria-selected", String(i === c)));
    };
    const buildDots = () => {
      if (!dotsBox) return;
      dotsBox.innerHTML = "";
      for (let i = 0; i < pages(); i++) {
        const d = document.createElement("button");
        d.type = "button";
        d.setAttribute("role", "tab");
        d.setAttribute("aria-label", `Trang ${i + 1}`);
        d.addEventListener("click", () => goTo(i));
        dotsBox.appendChild(d);
      }
      syncDots();
    };
    $$("[data-car]", root).forEach((btn) =>
      btn.addEventListener("click", () => goTo(current() + (btn.dataset.car === "next" ? 1 : -1)))
    );
    let raf;
    track.addEventListener("scroll", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(syncDots); }, { passive: true });
    let rt;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(buildDots, 150); });
    const start = Number(root.dataset.start) || 0;
    if (start) {
      track.style.scrollBehavior = "auto";
      track.scrollLeft = start * step();
      track.style.scrollBehavior = "";
    }
    buildDots();

    // Tự chạy, dừng khi rê chuột / focus / tab ẩn / giảm chuyển động
    const delay = Number(root.dataset.autoplay) || 0;
    if (!delay || reduceCar) return;
    let timer;
    const play = () => { clearInterval(timer); timer = setInterval(() => goTo(current() + 1), delay); };
    const stop = () => clearInterval(timer);
    root.addEventListener("mouseenter", stop);
    root.addEventListener("mouseleave", play);
    root.addEventListener("focusin", stop);
    root.addEventListener("focusout", play);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : play()));
    play();
  });

  /* ---------- Hero background slider ---------- */
  const slides = $$(".hero__slide");
  const dots = $$(".hero__dots button");
  let heroIdx = 0, heroTimer = null;
  function showSlide(i) {
    heroIdx = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle("is-active", k === heroIdx));
    dots.forEach((d, k) => { d.classList.toggle("is-active", k === heroIdx); d.setAttribute("aria-pressed", String(k === heroIdx)); });
  }
  function startHero() {
    if (reduceMotion || slides.length < 2) return;
    clearInterval(heroTimer);
    heroTimer = setInterval(() => showSlide(heroIdx + 1), 6000);
  }
  dots.forEach((d, k) => d.addEventListener("click", () => { showSlide(k); startHero(); }));
  document.addEventListener("visibilitychange", () => (document.hidden ? clearInterval(heroTimer) : startHero()));
  startHero();

  /* ---------- Count-up stats ---------- */
  const fmt = new Intl.NumberFormat("vi-VN");
  function countUp(el) {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    if (reduceMotion) { el.textContent = fmt.format(target) + suffix; return; }
    const dur = 1400;
    const start = performance.now();
    (function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt.format(Math.round(target * eased)) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  }

  /* ---------- Reveal on scroll ---------- */
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        // Stagger siblings slightly
        const siblings = el.parentElement ? $$(":scope > .reveal", el.parentElement) : [];
        const idx = Math.max(0, siblings.indexOf(el));
        el.style.transitionDelay = `${Math.min(idx, 5) * 50}ms`;
        el.classList.add("is-in");
        $$("[data-count]", el).forEach(countUp);
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    $$(".reveal").forEach((el) => io.observe(el));
  } else {
    $$(".reveal").forEach((el) => el.classList.add("is-in"));
    $$("[data-count]").forEach(countUp);
  }

  /* ---------- Booking form validation (bản HTML tĩnh; trên WordPress form do Contact Form 7 xử lý) ---------- */
  const form = $("#bookingForm");
  if (form) {
  const status = $(".form__status", form);
  function setError(input, msg) {
    const field = input.closest(".field");
    field.classList.toggle("has-error", !!msg);
    $(".field__error", field).textContent = msg || "";
    input.setAttribute("aria-invalid", msg ? "true" : "false");
  }
  function validate(input) {
    const v = input.value.trim();
    if (input.name === "name") return v.length < 2 ? "Vui lòng nhập họ và tên." : "";
    if (input.name === "phone") return /^(\+?\d[\d\s.-]{7,14})$/.test(v) ? "" : "Số điện thoại chưa hợp lệ.";
    if (input.name === "email") return v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "Email chưa hợp lệ." : "";
    return "";
  }
  $$("input", form).forEach((input) => {
    input.addEventListener("blur", () => setError(input, validate(input)));
    input.addEventListener("input", () => { if (input.closest(".has-error")) setError(input, validate(input)); });
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let firstInvalid = null;
    $$("input", form).forEach((input) => {
      const msg = validate(input);
      setError(input, msg);
      if (msg && !firstInvalid) firstInvalid = input;
    });
    if (firstInvalid) { firstInvalid.focus(); status.textContent = ""; return; }

    const btn = $('button[type="submit"]', form);
    btn.disabled = true;
    btn.textContent = "Đang gửi…";
    // TODO: thay bằng API / CRM thật (fetch POST)
    setTimeout(() => {
      btn.disabled = false;
      btn.textContent = "Nhận tư vấn nhanh";
      form.reset();
      status.textContent = "Cảm ơn bạn! Chuyên gia Worldwide Path sẽ liên hệ trong 24 giờ làm việc.";
    }, 900);
  });
  }

  /* ---------- Language toggle (UI only) ---------- */
  $$(".lang button").forEach((b) => b.addEventListener("click", () => {
    $$(".lang button").forEach((x) => { x.classList.toggle("is-active", x === b); x.setAttribute("aria-pressed", String(x === b)); });
  }));

  /* ---------- Footer year ---------- */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
  // YouTube: chỉ tải iframe khi bấm phát
  document.querySelectorAll("[data-yt]").forEach(btn => {
    btn.addEventListener("click", () => {
      const f = document.createElement("iframe");
      f.src = `https://www.youtube-nocookie.com/embed/${btn.dataset.yt}?autoplay=1&rel=0`;
      f.title = btn.getAttribute("aria-label") || "Video";
      f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      f.allowFullscreen = true;
      btn.replaceWith(f);
    });
  });
})();
