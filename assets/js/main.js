/* Worldwide Path – Homepage interactions (vanilla JS) */
(function () {
  "use strict";
  document.documentElement.classList.remove("no-js");

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const mqMobile = window.matchMedia("(max-width: 1024px)");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Sticky header shadow + nút lên đầu trang của Astra (#ast-scroll-top) ---------- */
  const header = $("#header");
  const toTop = $("#ast-scroll-top");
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
  if (toTop) {
    const goTop = () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    toTop.setAttribute("role", "button");
    toTop.setAttribute("aria-label", "Lên đầu trang");
    toTop.addEventListener("click", goTop);
    toTop.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); goTop(); } });
  }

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

  /* ---------- Khách hàng nói về Worldwide Path: chia trang 6 / 4 / 3 thẻ, chấm + vuốt ---------- */
  (function () {
    const slider = $(".wwprev-slider");
    if (!slider) return;
    const viewport = $(".wwprev-viewport", slider);
    const track = $(".wwprev-track", slider);
    const cards = $$(".wwprev-card", track);
    const dotsBox = $(".wwprev-dots", slider);
    let perPage = 0, current = 0, total = 0;
    const getPerPage = () => (window.innerWidth <= 768 ? 3 : window.innerWidth <= 1024 ? 4 : 6);

    function goTo(i, animate = true) {
      if (i < 0 || i >= total) return;
      current = i;
      track.style.transition = animate && !reduceMotion ? "" : "none";
      track.style.transform = `translateX(-${i * 100}%)`;
      $$(".wwprev-dot", dotsBox).forEach((d, k) => {
        d.classList.toggle("is-active", k === i);
        d.setAttribute("aria-current", k === i ? "true" : "false");
      });
      $$(".wwprev-page", track).forEach((pg, k) => { pg.inert = k !== i; });
    }
    function build() {
      perPage = getPerPage();
      total = Math.ceil(cards.length / perPage);
      track.innerHTML = "";
      for (let i = 0; i < total; i++) {
        const page = document.createElement("div");
        page.className = "wwprev-page";
        cards.slice(i * perPage, (i + 1) * perPage).forEach((c) => page.appendChild(c));
        track.appendChild(page);
      }
      dotsBox.innerHTML = "";
      dotsBox.hidden = total < 2;
      for (let i = 0; i < total; i++) {
        const d = document.createElement("button");
        d.type = "button";
        d.className = "wwprev-dot";
        d.setAttribute("aria-label", `Trang ${i + 1}`);
        d.addEventListener("click", () => goTo(i));
        dotsBox.appendChild(d);
      }
      goTo(Math.min(current, total - 1), false);
    }
    let startX = 0;
    viewport.addEventListener("touchstart", (e) => { startX = e.changedTouches[0].screenX; }, { passive: true });
    viewport.addEventListener("touchend", (e) => {
      const diff = startX - e.changedTouches[0].screenX;
      if (Math.abs(diff) >= 50) goTo(current + (diff > 0 ? 1 : -1));
    }, { passive: true });
    let rt;
    window.addEventListener("resize", () => {
      clearTimeout(rt);
      rt = setTimeout(() => { if (getPerPage() !== perPage) build(); }, 200);
    });
    build();
  })();

  /* ---------- Báo chí nói gì về chúng tôi: logo + trích dẫn, tự chuyển 10 giây ---------- */
  (function () {
    const card = $("#wwpQuoteCard");
    if (!card) return;
    const quotes = [
      { text: "Worldwide Path là một trong những đơn vị tiên phong, xây dựng hệ sinh thái dịch vụ đa dạng, hoạt động theo phương châm “chuyên sâu, đồng hành và thấu hiểu”.", source: "Diễn Đàn Doanh Nghiệp", meta: "Chuyên mục Kinh doanh · 03/2025", url: "https://diendandoanhnghiep.vn/worldwide-path-mo-rong-co-hoi-vung-tam-tai-chinh-cho-tuong-lai-10151468.html" },
      { text: "Sau một thập kỷ khẳng định vị thế trong lĩnh vực di trú và đầu tư định cư, Worldwide Path đã trở thành đối tác chiến lược của hàng ngàn doanh nhân Việt trên hành trình thực hiện mục tiêu định cư và phát triển quốc tế.", source: "Doanh Nhân & Pháp Luật", meta: "Chuyên mục Kinh tế · 03/2025", url: "https://doanhnhan.baophapluat.vn/worldwide-path-dinh-huong-moi-cho-doanh-nhan-viet-tren-hanh-trinh-dinh-cu-quoc-te-81482.html" },
      { text: "Đầu tư định cư Mỹ diện EB5 là lựa chọn được đông đảo nhà đầu tư Việt đặt niềm tin, đặc biệt trong bối cảnh có nhiều thông tin tích cực về tỷ lệ chấp thuận, thời gian xử lý, số lượng tồn đọng... Ngoài cơ hội nhận thẻ xanh Mỹ vĩnh viễn, EB5 còn là kênh đầu tư an toàn với khả năng hoàn vốn sau 5 năm.", source: "Báo 24h.com.vn", meta: "doanh-nghiep · 02/2025", url: "https://www.24h.com.vn/doanh-nghiep/cap-nhat-nhung-thong-tin-moi-nhat-cua-chuong-trinh-dau-tu-dinh-cu-my-eb5-c849a1644036.html" },
      { text: "Hệ sinh thái tư vấn di trú của Worldwide Path bao gồm cả khía cạnh tài chính, thuế quốc tế và kế hoạch định cư cho gia đình — một mô hình hiếm thấy ở thị trường Việt Nam.", source: "Tài Chính 24h", meta: " · 04/2025", url: "https://taichinh24h.com.vn/dau-tu-eb-5-thong-minh-lua-chon-cong-ty-tu-van-uy-tin-chia-khoa-thanh-cong/" },
      { text: "Worldwide Path nổi bật bởi triết lý đồng hành dài hạn với nhà đầu tư, từ khâu thẩm định hồ sơ đến giai đoạn ổn định cuộc sống sau khi định cư tại Mỹ.", source: "Vietstock", meta: "Chuyên mục Đầu tư · 05/2025", url: "https://vietstock.vn/2025/05/tang-muc-dau-tu-eb-5-nha-dau-tu-viet-truoc-nguong-cua-moi-4511-1310699.htm" },
      { text: "Đội ngũ chuyên gia của Worldwide Path mang đến góc nhìn chuyên sâu về chính sách di trú Mỹ, hỗ trợ nhà đầu tư Việt Nam ra quyết định một cách có dữ liệu.", source: "Afamily", meta: "Thông tấn xã VN · 03/2025", url: "https://afamily.vn/eb-5-nam-2025-kien-tao-chien-luoc-dinh-cu-ben-vung-va-dai-han-20250526103852806.chn" },
    ];
    const text = $("#wwpQuoteText"), source = $("#wwpQuoteSource"), meta = $("#wwpQuoteMeta"), link = $("#wwpQuoteLink");
    const logos = $$(".wwp-press-logo");
    const dotsBox = $("#wwpDots");
    let current = 0, timer;
    quotes.forEach((_, i) => {
      const d = document.createElement("button");
      d.type = "button";
      d.className = "wwp-dot" + (i === 0 ? " active" : "");
      d.setAttribute("aria-label", "Đi đến trích dẫn " + (i + 1));
      d.addEventListener("click", () => { restart(); goTo(i); });
      dotsBox.appendChild(d);
    });
    const dots = $$(".wwp-dot", dotsBox);
    function goTo(i) {
      i = (i + quotes.length) % quotes.length;
      if (i === current) return;
      current = i;
      card.style.opacity = "0";
      setTimeout(() => {
        const q = quotes[current];
        text.textContent = `"${q.text}"`;
        source.textContent = q.source;
        meta.textContent = q.meta;
        link.href = q.url;
        card.style.opacity = "1";
      }, reduceMotion ? 0 : 200);
      logos.forEach((l, k) => { l.classList.toggle("active", k === current); l.setAttribute("aria-pressed", String(k === current)); });
      dots.forEach((d, k) => d.classList.toggle("active", k === current));
    }
    logos.forEach((l, i) => l.addEventListener("click", () => { restart(); goTo(i); }));
    const start = () => { clearInterval(timer); if (!reduceMotion) timer = setInterval(() => goTo(current + 1), 10000); };
    const stop = () => clearInterval(timer);
    function restart() { start(); }
    card.addEventListener("mouseenter", stop);
    card.addEventListener("mouseleave", start);
    card.addEventListener("focusin", stop);
    card.addEventListener("focusout", start);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
    start();
  })();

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

  /* ---------- Trang Giới thiệu: hồ sơ thành viên / đối tác (dialog trượt từ phải) ---------- */
  (function () {
    const dlg = $("#teamSheet");
    if (!dlg || typeof dlg.showModal !== "function") return;
    const f = (k) => $(`[data-f="${k}"]`, dlg);
    let opener = null;
    $$(".tcard[data-skills]").forEach((card) => card.addEventListener("click", () => {
      const panel = card.closest('[role="tabpanel"]');
      const partner = panel.dataset.partner;
      opener = card;
      f("crumb").textContent = `${panel.dataset.group} · Hồ sơ ${panel.hasAttribute("data-org") ? "đối tác" : "chuyên gia"}`;
      const photo = $(".tcard__photo", card);
      f("photo").className = "tsheet__photo " + photo.className;
      f("photo").innerHTML = photo.innerHTML;
      f("badge").textContent = partner || "Worldwide Path";
      f("name").textContent = $(".tcard__name", card).textContent;
      f("role").textContent = $(".tcard__role", card).textContent;
      f("skills").innerHTML = "";
      card.dataset.skills.split("|").forEach((s) => {
        const li = document.createElement("li");
        li.textContent = s;
        f("skills").appendChild(li);
      });
      f("legal").hidden = !panel.hasAttribute("data-legal");
      f("disclose").textContent = panel.dataset.disclose || "";
      f("disclose").hidden = !panel.dataset.disclose;
      f("cta-text").textContent = panel.hasAttribute("data-legal")
        ? "Trao đổi riêng với đội ngũ WWP và luật sư đối tác."
        : "Trao đổi riêng với chuyên gia phù hợp với hồ sơ của bạn.";
      dlg.showModal();
      $(".tsheet__panel", dlg).scrollTop = 0;
    }));
    dlg.addEventListener("click", (e) => {
      const closer = e.target.closest("[data-close]");
      if (e.target === dlg || closer) {
        if (closer && closer.hasAttribute("data-cta")) opener = null; // đi tới form, không quay lại thẻ
        dlg.close();
      }
    });
    dlg.addEventListener("close", () => { if (opener) opener.focus({ preventScroll: true }); });
  })();

  /* ---------- Câu chuyện nhà sáng lập: đánh dấu chương đang đọc ---------- */
  (function () {
    const links = $$(".chapters-nav a");
    if (!links.length || !("IntersectionObserver" in window)) return;
    const byId = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => a.classList.remove("is-active"));
        const a = byId.get(en.target.id);
        if (a) a.classList.add("is-active");
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    byId.forEach((_, id) => { const el = document.getElementById(id); if (el) io.observe(el); });
  })();

  /* ---------- Giải thưởng & chứng nhận: slider vuốt/bấm, nút chọn năm ---------- */
  $$("[data-awslider]").forEach((root) => {
    const vp = $(".awslider__viewport", root);
    const slides = $$(".awslide", root);
    if (!vp || !slides.length) return;
    const cur = $("[data-aw-cur]", root), bar = $("[data-aw-progress]", root);
    const prev = $("[data-aw-prev]", root), next = $("[data-aw-next]", root);
    const yearBox = $(".awslider__years", root);
    const pad = (n) => String(n).padStart(2, "0");
    let idx = 0;
    const years = [];
    slides.forEach((s, i) => { const y = s.dataset.year; if (y && !years.some((o) => o.y === y)) years.push({ y, i }); });
    const yBtns = years.map(({ y, i }) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "awslider__year";
      b.textContent = y;
      b.addEventListener("click", () => go(i));
      yearBox.appendChild(b);
      return b;
    });
    function render() {
      cur.textContent = pad(idx + 1);
      bar.style.width = ((idx + 1) / slides.length) * 100 + "%";
      prev.disabled = idx === 0;
      next.disabled = idx === slides.length - 1;
      const y = slides[idx].dataset.year;
      yBtns.forEach((b) => { const on = b.textContent === y; b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", String(on)); });
      slides.forEach((s, k) => s.toggleAttribute("inert", k !== idx));
    }
    function go(i) {
      idx = Math.max(0, Math.min(slides.length - 1, i));
      vp.scrollTo({ left: slides[idx].offsetLeft - slides[0].offsetLeft, behavior: reduceMotion ? "auto" : "smooth" });
      render();
    }
    prev.addEventListener("click", () => go(idx - 1));
    next.addEventListener("click", () => go(idx + 1));
    root.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); go(idx - 1); }
      if (e.key === "ArrowRight") { e.preventDefault(); go(idx + 1); }
    });
    let st;
    vp.addEventListener("scroll", () => {
      clearTimeout(st);
      st = setTimeout(() => {
        const i = Math.round(vp.scrollLeft / vp.clientWidth);
        if (i !== idx) { idx = Math.max(0, Math.min(slides.length - 1, i)); render(); }
      }, 80);
    }, { passive: true });
    window.addEventListener("resize", () => { vp.scrollLeft = idx * vp.clientWidth; });
    render();
  });

  /* ---------- Chống dòng cụt: dính 2 chữ cuối của mỗi đoạn lại với nhau ----------
     Dòng cuối luôn có ít nhất vài chữ, không còn 1–2 chữ đứng trơ trọi; khối chữ vẫn chạy kín dòng.
     Quy tắc xuống hàng: design-system/worldwide-path/MASTER.md */
  function glueTail(root) {
    $$("p, li, dd, figcaption, blockquote, .awslide__title", root || document).forEach((el) => {
      if (el.dataset.glued || el.closest("nav, .header, button") || el.textContent.trim().length < 28) return;
      const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let last = null;
      while (tw.nextNode()) if (tw.currentNode.nodeValue.trim()) last = tw.currentNode;
      if (!last) return;
      const m = last.nodeValue.match(/^([\s\S]*?)(\s*)$/);
      const words = m[1].split(" ");
      let tail = words.pop(), n = 0;
      while (words.length > 1 && n < 1 && (words[words.length - 1] + " " + tail).length <= 14) { tail = words.pop() + " " + tail; n++; }
      if (!n) return;
      last.nodeValue = words.join(" ") + " " + tail + m[2];
      el.dataset.glued = "1";
    });
  }
  /* ---------- Không tách đôi từ ghép tiếng Việt ----------
     Tiếng Việt viết cách từng âm tiết nên trình duyệt có thể ngắt "hệ sinh / thái", "ban / lãnh đạo".
     Các từ ghép trong danh sách được nối bằng khoảng trắng không ngắt. Thêm từ mới vào VI_WORDS khi cần. */
  const VI_WORDS = ("Aristo Developers|ban lãnh đạo|hệ sinh thái|thiết kế|đóng gói|mạng lưới|thống nhất|liền mạch|cân nhắc|trụ cột|bắt đầu|tiếp theo|giống nhau|đứng sau|đúng người|trách nhiệm|cuối cùng|nhà ở|tín dụng|kinh tế|bất động sản|nhà đầu tư|chủ đầu tư|hậu định cư|đa quốc gia|trung tâm vùng|Hồ Chí Minh|Thổ Nhĩ Kỳ|" +
    "Worldwide Path|Visa Bulletin|Regional Center|EB5 Capital|Sean Truong|Jaclyn Do|thẻ xanh|tạo việc làm|" +
    "đầu tư|hồ sơ|định cư|tư vấn|đối tác|dự án|doanh nghiệp|doanh nhân|gia đình|di trú|rủi ro|đồng hành|thị trường|luật sư|quốc tế|" +
    "lộ trình|chương trình|đánh giá|chúng tôi|kinh doanh|chiến lược|chuyên gia|chuyên môn|chuyên sâu|chuyên viên|chuyên nghiệp|thẩm định|" +
    "tài chính|tài sản|tài liệu|toàn cầu|toàn diện|độc lập|quản lý|quản trị|châu Âu|chứng nhận|chứng minh|đội ngũ|pháp lý|xây dựng|" +
    "hành trình|thương mại|thương hiệu|quyết định|chuẩn bị|thế hệ|giá trị|góc nhìn|Hoa Kỳ|dịch vụ|đơn vị|tầm nhìn|sứ mệnh|an cư|" +
    "quốc gia|quốc tịch|Việt Nam|làm việc|việc làm|kế hoạch|câu chuyện|phát triển|mở rộng|cấu trúc|ghi nhận|điều kiện|phân tích|" +
    "chính sách|thành lập|vận hành|sự kiện|công ty|theo dõi|giới thiệu|dựa trên|hoạch định|kết nối|hỗ trợ|hội nghị|hội thảo|mục tiêu|" +
    "nền tảng|khả năng|năng lực|khách hàng|cuộc sống|bảo hiểm|tổ chức|văn phòng|kinh nghiệm|dữ liệu|đầu tiên|chi tiết|trực tiếp|" +
    "Đà Nẵng|Sài Gòn|Hy Lạp|nguồn tiền|thủ tục|ủy quyền|hoạt động|cốt lõi|báo chí|thành công|minh bạch|thời gian|tương lai|phù hợp|" +
    "lĩnh vực|đăng ký|trường học|lựa chọn|quy trình|danh mục|cơ hội|kiểm soát|bền vững|chi phí|điều hành|tiêu chuẩn|rà soát|cố vấn|" +
    "tư duy|kế toán|phối hợp|ổn định|thành viên|kiến tạo|giải thưởng|giải pháp|hệ thống|thực tế|ưu tiên|so sánh|lao động|chuẩn mực|" +
    "an toàn|chặt chẽ|cam kết|bảo mật|nhân sự|thời hạn|sản phẩm|tiến độ|uy tín|hiệp hội|xét duyệt|nhiệt tình|chất lượng|thông tin|" +
    "ngân hàng|giai đoạn|dài hạn|chính thức|nước ngoài|tiếp cận|truyền thông|dấu ấn|y tế|vĩnh viễn|phỏng vấn|kết quả|sở hữu|yêu cầu|" +
    "hợp tác|tài trợ|đại diện|xử lý|định hướng|nguyên tắc|sinh sống|lãnh đạo|tin cậy|xuyên suốt|bài bản|trọn vẹn|cư trú|đại lý|" +
    "cẩm nang|giám đốc|đặt lịch|tiêu chí|vấn đề|thông qua|nhận diện|triển khai|cập nhật|trao đổi|riêng tư|bàn giao|thủ tục|tình trạng")
    .split("|").sort((a, b) => b.length - a.length);
  const VI_RE = new RegExp("(?<![\\p{L}\\p{N}])(" + VI_WORDS.map((w) => w.replace(/ /g, "\\s+")).join("|") + ")(?![\\p{L}\\p{N}])", "giu");
  function glueWords(root) {
    const tw = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement.closest("script, style, svg, textarea, input, select, option, .header") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    const nodes = [];
    while (tw.nextNode()) if (/\s/.test(tw.currentNode.nodeValue.trim())) nodes.push(tw.currentNode);
    nodes.forEach((n) => {
      const v = n.nodeValue.replace(VI_RE, (w) => w.replace(/\s+/g, " "));
      if (v !== n.nodeValue) n.nodeValue = v;
    });
  }
  glueWords();
  glueTail();
  // trích dẫn báo chí đổi nội dung bằng JS
  const qText = $("#wwpQuoteText");
  if (qText) new MutationObserver(() => { delete qText.dataset.glued; glueWords(qText); glueTail(qText.parentNode); }).observe(qText, { childList: true });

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
