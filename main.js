/* =============================================================
   Sabor Kebab Pizzería — main.js
   IIFE pattern, no ES modules, no npm, no build step.

   ASSET DROP-IN GUIDE (when client sends real media):
   ─────────────────────────────────────────────────────
   Replace these files in assets/img/ (same name, .webp):
     hero.webp, kebab-spit.webp, pizza-artisan.webp,
     restaurant-interior.webp, delivery.webp, menu-food.webp,
     interior.webp, kebab-close.webp, pizza-close.webp, food-spread.webp
   Replace: assets/video/hero-loop.mp4 (poster: assets/img/hero.webp)
   To add gallery photos: edit galleryImages array in lib/manifest.js
   ============================================================= */

(function () {
  "use strict";

  /* ── Helpers ──────────────────────────────────────────────── */
  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) { return Array.from((scope || document).querySelectorAll(sel)); };
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fineHover = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var escHTML = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn("[" + name + "]", e); }
  }

  var B = window.__BRAND__ || {};
  var currentLang = "es";

  /* ═══════════════════════════════════════════════════════
     SPLASH
  ═══════════════════════════════════════════════════════ */
  function initSplash() {
    var splash = $("[data-splash]");
    if (!splash) return;
    var hide = function () { splash.classList.add("is-out"); };
    if (document.readyState === "complete") {
      setTimeout(hide, 600);
    } else {
      window.addEventListener("load", function () { setTimeout(hide, 400); });
    }
    setTimeout(hide, 3800);
  }

  /* ═══════════════════════════════════════════════════════
     LANGUAGE SYSTEM
  ═══════════════════════════════════════════════════════ */
  var flags = { es: "🇪🇸", ca: "🏳️", en: "🇬🇧", ar: "🇸🇦" };

  function applyLang(lang) {
    if (!B.translations || !B.translations[lang]) return;
    currentLang = lang;
    B.currentLang = lang;
    var t = B.translations[lang];

    /* RTL support */
    var isRtl = lang === "ar";
    document.documentElement.lang = lang;
    document.documentElement.dir  = isRtl ? "rtl" : "ltr";

    /* Update all data-i18n elements */
    $$("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      var val = getNestedKey(t, key);
      if (val != null) el.textContent = val;
    });

    /* data-i18n-placeholder */
    $$("[data-i18n-placeholder]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-placeholder");
      var val = getNestedKey(t, key);
      if (val != null) el.placeholder = val;
    });

    /* Features grid (array keys) */
    if (t.features) {
      $$("[data-i18n^='features.']").forEach(function (el) {
        var idx = parseInt(el.getAttribute("data-i18n").split(".")[1], 10);
        if (!isNaN(idx) && t.features[idx]) el.textContent = t.features[idx];
      });
    }
    if (t.featuresDesc) {
      $$("[data-i18n^='featuresDesc.']").forEach(function (el) {
        var idx = parseInt(el.getAttribute("data-i18n").split(".")[1], 10);
        if (!isNaN(idx) && t.featuresDesc[idx]) el.textContent = t.featuresDesc[idx];
      });
    }

    /* Update menu tabs labels */
    if (B.menu && B.menu.tabs) {
      $$(".menu-tab").forEach(function (btn, i) {
        var tab = B.menu.tabs[i];
        if (tab && tab.label && tab.label[lang]) btn.textContent = tab.label[lang];
      });
    }

    /* Update header lang picker */
    var langCurrent = $(".lang-current");
    if (langCurrent) {
      var flagEl = langCurrent.querySelector(".lang-flag");
      var codeEl = langCurrent.querySelector(".lang-code");
      if (flagEl) flagEl.textContent = flags[lang] || "";
      if (codeEl) codeEl.textContent = lang.toUpperCase();
    }

    /* Active lang buttons */
    $$("[data-lang]").forEach(function (el) {
      el.classList.toggle("active", el.getAttribute("data-lang") === lang);
    });
    $$(".footer-lang-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-lang") === lang);
    });
    $$(".lang-menu li").forEach(function (li) {
      li.setAttribute("aria-selected", li.getAttribute("data-lang") === lang ? "true" : "false");
    });

    /* Regenerate dynamic panels in new language */
    generateAllMenuPanels();
    generateOffertasGrid();
    if (window.__syncIdiomaChecks) window.__syncIdiomaChecks(lang);
  }

  function getNestedKey(obj, key) {
    return key.split(".").reduce(function (o, k) { return o && o[k] != null ? o[k] : null; }, obj);
  }

  function initLang() {
    /* Header picker */
    var picker = $(".lang-picker");
    var currentBtn = $(".lang-current");
    if (picker && currentBtn) {
      currentBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        picker.classList.toggle("is-open");
        currentBtn.setAttribute("aria-expanded", picker.classList.contains("is-open") ? "true" : "false");
      });
      $$(".lang-menu li", picker).forEach(function (li) {
        li.addEventListener("click", function () {
          applyLang(li.getAttribute("data-lang"));
          picker.classList.remove("is-open");
          currentBtn.setAttribute("aria-expanded", "false");
        });
      });
      document.addEventListener("click", function () {
        picker.classList.remove("is-open");
        if (currentBtn) currentBtn.setAttribute("aria-expanded", "false");
      });
    }

    /* Footer buttons */
    $$(".footer-lang-btn").forEach(function (btn) {
      btn.addEventListener("click", function () { applyLang(btn.getAttribute("data-lang")); });
    });
  }

  /* ═══════════════════════════════════════════════════════
     NAVIGATION
  ═══════════════════════════════════════════════════════ */
  function initNav() {
    var header  = $(".site-header");
    var toggle  = $("#nav-toggle");
    var mobileNav = $("#mobile-nav");

    /* Scroll state */
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 40);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* Hamburger */
    if (toggle && mobileNav) {
      toggle.addEventListener("click", function () {
        var open = toggle.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        mobileNav.classList.toggle("is-open", open);
        mobileNav.setAttribute("aria-hidden", open ? "false" : "true");
      });
      /* Close on mobile link click */
      $$(".mobile-nav-link", mobileNav).forEach(function (a) {
        a.addEventListener("click", function () {
          toggle.classList.remove("is-open");
          mobileNav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
          mobileNav.setAttribute("aria-hidden", "true");
        });
      });
    }

    /* Active link on scroll */
    var sections = $$("section[id]");
    var navLinks = $$(".nav-link");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var id = e.target.id;
          navLinks.forEach(function (a) {
            a.classList.toggle("is-active", a.getAttribute("href") === "#" + id);
          });
        }
      });
    }, { threshold: 0.4 });
    sections.forEach(function (s) { io.observe(s); });

    /* Smooth anchor scroll */
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      var offset = 80;
      window.scrollTo({
        top: el.getBoundingClientRect().top + window.scrollY - offset,
        behavior: reduced ? "auto" : "smooth"
      });
    });
  }

  /* ═══════════════════════════════════════════════════════
     SCROLL REVEALS (GSAP + ScrollTrigger)
  ═══════════════════════════════════════════════════════ */
  function initReveals() {
    if (!window.gsap || !window.ScrollTrigger) {
      /* Fallback: IntersectionObserver */
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        });
      }, { threshold: 0.04, rootMargin: "0px 0px -4% 0px" });

      $$(".reveal").forEach(function (el) { io.observe(el); });

      /* Safety net */
      setTimeout(function () {
        $$(".reveal:not(.is-visible)").forEach(function (el) {
          if (el.getBoundingClientRect().top < window.innerHeight) {
            el.classList.add("is-visible");
          }
        });
      }, 6000);
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    /* Stagger grids */
    [".features-grid .feature-card", ".menu-grid .product-card", ".ofertas-grid .oferta-card"].forEach(function (sel) {
      var els = $$(sel);
      if (!els.length) return;
      ScrollTrigger.batch(els, {
        start: "top 88%",
        onEnter: function (batch) {
          gsap.to(batch, {
            opacity: 1, y: 0, duration: .7, stagger: .08,
            ease: "expo.out",
            clearProps: "transform,opacity"
          });
        }
      });
    });

    /* General reveals */
    $$(".reveal").forEach(function (el) {
      if (el.classList.contains("is-visible")) return;
      ScrollTrigger.create({
        trigger: el,
        start: "top 88%",
        once: true,
        onEnter: function () { el.classList.add("is-visible"); }
      });
    });

    /* Safety net */
    setTimeout(function () {
      $$(".reveal:not(.is-visible)").forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight) {
          el.classList.add("is-visible");
        }
      });
    }, 6000);
  }

  /* ═══════════════════════════════════════════════════════
     TILT 3D ON MENU CARDS
  ═══════════════════════════════════════════════════════ */
  function initTilt() {
    if (!fineHover) return;
    $$(".product-card[data-tilt]").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var rect = card.getBoundingClientRect();
        var cx = rect.left + rect.width / 2;
        var cy = rect.top + rect.height / 2;
        var dx = (e.clientX - cx) / (rect.width / 2);
        var dy = (e.clientY - cy) / (rect.height / 2);
        card.style.transform = "perspective(900px) rotateY(" + (dx * 3) + "deg) rotateX(" + (-dy * 3) + "deg) scale(1.02) translateZ(4px)";
      });
      card.addEventListener("mouseleave", function () {
        card.style.transform = "";
      });
    });
  }

  /* ═══════════════════════════════════════════════════════
     COUNT-UP ANIMATION
  ═══════════════════════════════════════════════════════ */
  function initCounters() {
    var els = $$("[data-count-to]");
    if (!els.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var el    = e.target;
        var target = parseFloat(el.getAttribute("data-count-to"));
        var isFloat = String(target).includes(".");
        var duration = 1800;
        var start = performance.now();
        function tick(now) {
          var progress = Math.min((now - start) / duration, 1);
          var ease = 1 - Math.pow(1 - progress, 3);
          var val = target * ease;
          el.textContent = isFloat ? val.toFixed(1).replace(".", ",") : Math.round(val);
          if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.5 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ═══════════════════════════════════════════════════════
     MENU — GENERATE PRODUCT CARDS
  ═══════════════════════════════════════════════════════ */
  function buildProductCard(item, t) {
    var isPopular = item.popular;
    var hasVariants = item.variants && item.variants.length > 0;
    var menuT = t && t.menu ? t.menu : { add: "Añadir", popular: "Más pedido", choose_variant: "Elige tu opción" };
    var fav = isFav ? isFav(item.id) : false;
    return [
      '<article class="product-card' + (isPopular ? " popular" : "") + '" data-tilt>',
        '<button class="btn-fav' + (fav ? " is-fav" : "") + '" data-fav-id="' + escHTML(item.id) + '" aria-label="' + (fav ? "Quitar de favoritos" : "Añadir a favoritos") + '" aria-pressed="' + fav + '" type="button">',
          fav
            ? '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>'
            : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
        '</button>',
        '<div class="product-top">',
          isPopular ? '<span class="popular-badge">⭐ <span>' + escHTML(menuT.popular) + '</span></span>' : '',
        '</div>',
        '<div class="product-body">',
          '<h3 class="product-name">' + escHTML(item.name) + '</h3>',
          item.desc ? '<p class="product-desc">' + escHTML(item.desc) + '</p>' : '',
          hasVariants ? '<div class="product-variants-hint">' + item.variants.map(escHTML).join(" · ") + '</div>' : '',
        '</div>',
        '<div class="product-footer">',
          '<span class="product-price">' + item.price.toFixed(2).replace(".", ",") + '€</span>',
          '<button class="btn-add" data-id="' + escHTML(item.id) + '" aria-label="Añadir ' + escHTML(item.name) + '">',
            '<span>' + escHTML(menuT.add) + '</span> +',
          '</button>',
        '</div>',
      '</article>'
    ].join("");
  }

  function generateAllMenuPanels() {
    if (!B.menu || !B.menu.items) return;
    var t = B.translations ? B.translations[currentLang] : null;
    Object.keys(B.menu.items).forEach(function (tabKey) {
      var grid = $("[data-menu-grid='" + tabKey + "']");
      if (!grid) return;
      if (tabKey === "kebabs") return; /* hardcoded in HTML for no-JS fallback */
      var items = B.menu.items[tabKey];
      grid.innerHTML = items.map(function (item) { return buildProductCard(item, t); }).join("");
      /* Bind add + fav buttons */
      $$(".btn-add", grid).forEach(bindAddBtn);
      $$(".btn-fav", grid).forEach(bindFavBtn);
      /* Re-apply tilt */
      if (fineHover) safe(function () {
        $$(".product-card[data-tilt]", grid).forEach(function (card) { bindTiltCard(card); });
      }, "tilt-rebind");
    });
    /* Rebind hardcoded kebab panel too */
    $$(".menu-grid[data-menu-grid='kebabs'] .btn-add").forEach(bindAddBtn);
    $$(".menu-grid[data-menu-grid='kebabs'] .btn-fav").forEach(bindFavBtn);
    $$(".menu-grid[data-menu-grid='kebabs'] .product-card[data-tilt]").forEach(bindTiltCard);
  }

  function bindTiltCard(card) {
    if (card._tiltBound) return;
    card._tiltBound = true;
    card.addEventListener("mousemove", function (e) {
      var rect = card.getBoundingClientRect();
      var dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      var dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      card.style.transform = "perspective(900px) rotateY(" + (dx * 3) + "deg) rotateX(" + (-dy * 3) + "deg) scale(1.02) translateZ(4px)";
    });
    card.addEventListener("mouseleave", function () { card.style.transform = ""; });
  }

  /* ═══════════════════════════════════════════════════════
     MENU SIDEBAR NAVIGATION
  ═══════════════════════════════════════════════════════ */
  function initMenuTabs() {
    var catBtns = $$(".cat-btn");
    var panels  = $$(".menu-panel");

    function activateCat(catId) {
      catBtns.forEach(function (b) {
        b.classList.toggle("active", b.getAttribute("data-cat") === catId);
      });
      panels.forEach(function (p) {
        p.classList.toggle("active", p.getAttribute("data-panel") === catId);
      });

      /* Scroll sidebar button into view on mobile */
      var activeBtn = $(".cat-btn.active");
      if (activeBtn) activeBtn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });

      /* Generate panel on demand (skip kebabs — hardcoded in HTML) */
      if (catId !== "kebabs") {
        var panel = $(".menu-panel[data-panel='" + catId + "']");
        if (panel) {
          var grid = $("[data-menu-grid='" + catId + "']", panel);
          if (grid && !grid.children.length && B.menu && B.menu.items && B.menu.items[catId]) {
            var t = B.translations ? B.translations[currentLang] : null;
            grid.innerHTML = B.menu.items[catId].map(function (item) { return buildProductCard(item, t); }).join("");
            $$(".btn-add", grid).forEach(bindAddBtn);
            $$(".btn-fav", grid).forEach(bindFavBtn);
            if (fineHover) $$(".product-card[data-tilt]", grid).forEach(bindTiltCard);
          }
        }
      }
    }

    catBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activateCat(btn.getAttribute("data-cat"));
      });
    });
  }

  /* ═══════════════════════════════════════════════════════
     OFERTAS GRID
  ═══════════════════════════════════════════════════════ */
  function generateOffertasGrid() {
    if (!B.menu || !B.menu.items || !B.menu.items.combos) return;
    var grid = $("#ofertas-grid");
    if (!grid) return;
    var t = B.translations ? B.translations[currentLang] : null;
    var highlight = ["c1", "c4", "c7", "c8"];
    var combos = B.menu.items.combos.filter(function (c) { return highlight.indexOf(c.id) !== -1; });
    grid.innerHTML = combos.map(function (item, i) {
      return [
        '<article class="oferta-card reveal" data-reveal>',
          '<div class="oferta-num">0' + (highlight.indexOf(item.id) + 1) + '</div>',
          '<div class="oferta-body">',
            '<h3 class="oferta-name">' + escHTML(item.name) + '</h3>',
            '<p class="oferta-desc">' + escHTML(item.desc) + '</p>',
          '</div>',
          '<div class="oferta-price">' + item.price.toFixed(2).replace(".", ",") + '€</div>',
          '<button class="btn-add-oferta" data-id="' + escHTML(item.id) + '">',
            t && t.menu ? escHTML(t.menu.add_cart || "Añadir al carrito") : "Añadir al carrito",
          '</button>',
        '</article>'
      ].join("");
    }).join("");

    $$(".btn-add-oferta", grid).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-id");
        addToCartById(id);
      });
    });
  }

  /* ═══════════════════════════════════════════════════════
     CART
  ═══════════════════════════════════════════════════════ */
  var cart = [];

  function loadCart() {
    try {
      var stored = localStorage.getItem("sk_cart");
      if (stored) cart = JSON.parse(stored);
    } catch (e) { cart = []; }
  }

  function saveCart() {
    try { localStorage.setItem("sk_cart", JSON.stringify(cart)); } catch (e) {}
  }

  function getItemById(id) {
    if (!B.menu || !B.menu.items) return null;
    var found = null;
    Object.values(B.menu.items).forEach(function (items) {
      items.forEach(function (item) { if (item.id === id) found = item; });
    });
    return found;
  }

  function addToCartById(id, variant) {
    var item = getItemById(id);
    if (!item) return;
    if (item.variants && item.variants.length && !variant) {
      openVariantModal(item);
      return;
    }
    var key = id + (variant ? "|" + variant : "");
    var existing = cart.find(function (c) { return c.key === key; });
    if (existing) {
      existing.qty++;
    } else {
      cart.push({ key: key, id: id, name: item.name, variant: variant || null, price: item.price, qty: 1 });
    }
    saveCart();
    updateCartUI();
    showToast((variant ? variant + " · " : "") + item.name + " añadido 🔥");
    animateCartBadge();
  }

  function updateCartBar(count, total) {
    var bar     = $("#cart-bar");
    var barQty  = $("#cart-bar-qty");
    var barTotal= $("#cart-bar-total");
    var preview = $("#cart-bar-preview");
    if (!bar) return;

    if (count === 0) {
      bar.hidden = true;
      document.body.classList.remove("cart-bar-visible");
    } else {
      bar.hidden = false;
      document.body.classList.add("cart-bar-visible");
      if (barQty)   barQty.textContent   = count;
      if (barTotal) barTotal.textContent = total.toFixed(2).replace(".", ",") + "€";
      if (preview) {
        preview.textContent = cart.slice(0, 3).map(function (c) {
          return c.name + (c.variant ? " (" + c.variant + ")" : "") + " ×" + c.qty;
        }).join(" · ") + (cart.length > 3 ? " …" : "");
      }
    }
  }

  function updateCartUI() {
    var count = cart.reduce(function (s, c) { return s + c.qty; }, 0);
    var total = cart.reduce(function (s, c) { return s + c.price * c.qty; }, 0);
    var badge = $("#cart-count");
    if (badge) {
      badge.textContent = count;
      badge.classList.toggle("has-items", count > 0);
    }

    /* Bottom cart bar */
    updateCartBar(count, total);

    var body     = $("#cart-body");
    var emptyEl  = $("#cart-empty");
    var itemsList= $("#cart-items");
    var footer   = $("#cart-footer");
    var totalEl  = $("#cart-total");

    if (!body) return;
    updateCartProgress();
    renderCartSuggestions();

    if (count === 0) {
      if (emptyEl)  emptyEl.hidden = false;
      if (itemsList) itemsList.innerHTML = "";
      if (footer)   footer.hidden = true;
    } else {
      if (emptyEl)  emptyEl.hidden = true;
      if (footer)   footer.hidden = false;
      if (totalEl)  totalEl.textContent = total.toFixed(2).replace(".", ",") + "€";
      if (itemsList) {
        itemsList.innerHTML = cart.map(function (c) {
          var configLine = c.configSummary ? '<span class="cart-item-config">' + escHTML(c.configSummary) + '</span>' : (c.variant ? '<span class="cart-item-config">' + escHTML(c.variant) + '</span>' : '');
          var noteLine   = c.note ? '<span class="cart-item-note">📝 ' + escHTML(c.note) + '</span>' : '';
          return [
            '<li class="cart-item">',
              '<div class="cart-item-top">',
                '<span class="cart-item-qty-label">' + c.qty + '×</span>',
                '<div class="cart-item-info">',
                  '<span class="cart-item-name">' + escHTML(c.name) + '</span>',
                  configLine,
                  noteLine,
                '</div>',
                '<span class="cart-item-price">' + (c.price * c.qty).toFixed(2).replace(".", ",") + '€</span>',
              '</div>',
              '<div class="cart-item-actions">',
                '<button class="cart-qty-btn" data-key="' + escHTML(c.key) + '" data-action="dec" aria-label="Reducir">−</button>',
                '<span class="cart-qty-val">' + c.qty + '</span>',
                '<button class="cart-qty-btn" data-key="' + escHTML(c.key) + '" data-action="inc" aria-label="Aumentar">+</button>',
                '<button class="cart-item-edit" data-edit-key="' + escHTML(c.key) + '" aria-label="Editar">✏️ Editar</button>',
                '<button class="cart-item-remove" data-key="' + escHTML(c.key) + '" aria-label="Eliminar">✕</button>',
              '</div>',
            '</li>'
          ].join("");
        }).join("");
        $$(".cart-qty-btn", itemsList).forEach(function (btn) {
          btn.addEventListener("click", function () {
            var key    = btn.getAttribute("data-key");
            var action = btn.getAttribute("data-action");
            var item = cart.find(function (c) { return c.key === key; });
            if (!item) return;
            if (action === "inc") item.qty++;
            else { item.qty--; if (item.qty <= 0) cart = cart.filter(function (c) { return c.key !== key; }); }
            saveCart();
            updateCartUI();
          });
        });
        $$(".cart-item-remove", itemsList).forEach(function (btn) {
          btn.addEventListener("click", function () {
            var key = btn.getAttribute("data-key");
            cart = cart.filter(function (c) { return c.key !== key; });
            saveCart();
            updateCartUI();
          });
        });
      }
    }
  }

  function animateCartBadge() {
    var badge = $("#cart-count");
    if (!badge) return;
    badge.style.transform = "scale(1.5)";
    setTimeout(function () { badge.style.transform = ""; }, 300);
  }

  function initCart() {
    loadCart();
    updateCartUI();
    var toggle  = $("#cart-toggle");
    var overlay = $("#cart-overlay");
    var drawer  = $("#cart-drawer");
    var closeBtn= $("#cart-close");
    var checkoutBtn    = $("#cart-checkout-btn");
    var barOpenBtn     = $("#cart-bar-open");
    var barCheckoutBtn = $("#cart-bar-checkout");

    function openCart() {
      if (!drawer || !overlay) return;
      drawer.classList.add("is-open");
      drawer.setAttribute("aria-hidden", "false");
      overlay.classList.add("is-open");
      overlay.setAttribute("aria-hidden", "false");
      if (toggle) toggle.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
    }
    function closeCart() {
      if (!drawer || !overlay) return;
      drawer.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      overlay.classList.remove("is-open");
      if (toggle) toggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    }

    if (toggle)   toggle.addEventListener("click", openCart);
    if (closeBtn) closeBtn.addEventListener("click", closeCart);
    if (overlay)  overlay.addEventListener("click", closeCart);
    if (checkoutBtn) checkoutBtn.addEventListener("click", function () {
      closeCart();
      openCheckout();
    });

    /* Bottom bar buttons */
    if (barOpenBtn)     barOpenBtn.addEventListener("click", openCart);
    if (barCheckoutBtn) barCheckoutBtn.addEventListener("click", function () {
      openCheckout();
    });
  }

  /* Add buttons — menu */
  function bindAddBtn(btn) {
    if (btn._bound) return;
    btn._bound = true;
    btn.addEventListener("click", function () {
      addToCartById(btn.getAttribute("data-id"));
    });
  }

  /* ═══════════════════════════════════════════════════════
     VARIANT MODAL
  ═══════════════════════════════════════════════════════ */
  var currentVariantItem  = null;
  var selectedVariant     = null;

  function openVariantModal(item) {
    currentVariantItem = item;
    selectedVariant    = null;
    var modal   = $("#variant-modal");
    var overlay = $("#variant-overlay");
    var nameEl  = $("#variant-product-name");
    var optsList= $("#variant-options");
    if (!modal) return;

    if (nameEl)  nameEl.textContent  = item.name;
    if (optsList) {
      optsList.innerHTML = item.variants.map(function (v) {
        return [
          '<li class="variant-option" role="option" tabindex="0" data-variant="' + escHTML(v) + '">',
            '<input class="variant-option-radio" type="radio" name="variant" value="' + escHTML(v) + '" id="vr-' + escHTML(v) + '" />',
            '<label for="vr-' + escHTML(v) + '">' + escHTML(v) + '</label>',
          '</li>'
        ].join("");
      }).join("");

      $$(".variant-option", optsList).forEach(function (li) {
        li.addEventListener("click", function () {
          $$(".variant-option", optsList).forEach(function (o) { o.classList.remove("selected"); });
          li.classList.add("selected");
          selectedVariant = li.getAttribute("data-variant");
          var radio = li.querySelector("input[type=radio]");
          if (radio) radio.checked = true;
        });
        li.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") li.click();
        });
      });
    }

    modal.hidden   = false;
    overlay.hidden = false;
    setTimeout(function () { modal.classList.add("is-open"); }, 10);
  }

  function closeVariantModal() {
    var modal   = $("#variant-modal");
    var overlay = $("#variant-overlay");
    if (!modal) return;
    modal.classList.remove("is-open");
    setTimeout(function () {
      modal.hidden   = true;
      overlay.hidden = true;
    }, 300);
    currentVariantItem = null;
    selectedVariant    = null;
  }

  function initVariantModal() {
    var confirmBtn = $("#variant-confirm");
    var closeBtn   = $("#variant-close");
    var overlay    = $("#variant-overlay");
    if (confirmBtn) {
      confirmBtn.addEventListener("click", function () {
        if (!currentVariantItem) return;
        if (currentVariantItem.variants && currentVariantItem.variants.length && !selectedVariant) {
          showToast("Elige una opción primero");
          return;
        }
        addToCartById(currentVariantItem.id, selectedVariant);
        closeVariantModal();
      });
    }
    if (closeBtn) closeBtn.addEventListener("click", closeVariantModal);
    if (overlay)  overlay.addEventListener("click", closeVariantModal);
  }

  /* ═══════════════════════════════════════════════════════
     CHECKOUT
  ═══════════════════════════════════════════════════════ */
  function openCheckout() {
    var modal   = $("#checkout-modal");
    var overlay = $("#checkout-overlay");
    if (!modal) return;
    if (cart.length === 0) { showToast("Añade productos primero"); return; }
    modal.hidden   = false;
    overlay.hidden = false;
    goToCheckoutStep(1);
    document.body.style.overflow = "hidden";
  }

  function closeCheckout() {
    var modal   = $("#checkout-modal");
    var overlay = $("#checkout-overlay");
    if (modal)   modal.hidden   = true;
    if (overlay) overlay.hidden = true;
    document.body.style.overflow = "";
  }

  function goToCheckoutStep(step) {
    $$(".checkout-pane").forEach(function (p) { p.hidden = true; });
    $$(".checkout-step-indicator").forEach(function (s, i) {
      s.classList.toggle("active", i + 1 === step);
      s.classList.toggle("done",   i + 1 < step);
    });
    var pane = $("#checkout-pane-" + step);
    if (pane) pane.hidden = false;

    if (step === 3) buildCheckoutSummary();
  }

  function buildCheckoutSummary() {
    var el = $("#checkout-summary");
    if (!el) return;
    var total     = cart.reduce(function (s, c) { return s + c.price * c.qty; }, 0);
    var delType   = (document.querySelector('[name="delivery-type"]:checked') || {}).value || "pickup";
    var zone      = $("#del-zone");
    var zoneCost  = zone && zone.selectedOptions[0] ? parseFloat(zone.selectedOptions[0].getAttribute("data-cost") || 0) : 0;
    var finalTotal= total + (delType === "delivery" ? zoneCost : 0);

    el.innerHTML = [
      cart.map(function (c) {
        return '<div class="summary-row"><span>' + escHTML(c.name) + (c.variant ? " (" + escHTML(c.variant) + ")" : "") + ' ×' + c.qty + '</span><span>' + (c.price * c.qty).toFixed(2).replace(".", ",") + '€</span></div>';
      }).join(""),
      delType === "delivery" && zoneCost > 0 ? '<div class="summary-row"><span>Envío</span><span>+' + zoneCost.toFixed(2).replace(".", ",") + '€</span></div>' : '',
      '<div class="summary-row total-row"><span>Total</span><span>' + finalTotal.toFixed(2).replace(".", ",") + '€</span></div>'
    ].join("");
  }

  function validateStep1() {
    var delType = (document.querySelector('[name="delivery-type"]:checked') || {}).value;
    if (!delType) { showToast("Selecciona el tipo de entrega"); return false; }
    if (delType === "delivery") {
      var addr   = $("#del-address");
      var postal = $("#del-postal");
      var zone   = $("#del-zone");
      if (!addr || !addr.value.trim())   { showToast("Introduce tu dirección"); return false; }
      if (!postal || !postal.value.trim()) { showToast("Introduce el código postal"); return false; }
      if (!zone || !zone.value)          { showToast("Selecciona la zona de entrega"); return false; }
      /* Check minimum */
      var total = cart.reduce(function (s, c) { return s + c.price * c.qty; }, 0);
      var minOpt = zone.selectedOptions[0];
      var min = minOpt ? parseFloat(minOpt.getAttribute("data-min") || 0) : 0;
      if (total < min) {
        var warn = $("#zone-warning");
        if (warn) {
          warn.hidden = false;
          warn.textContent = "⚠ Pedido mínimo " + min + "€ para esta zona. Tu pedido es " + total.toFixed(2).replace(".", ",") + "€";
        }
        return false;
      }
    }
    return true;
  }

  function validateStep2() {
    var name  = $("#cust-name");
    var phone = $("#cust-phone");
    if (!name || !name.value.trim())  { showToast("Introduce tu nombre"); return false; }
    if (!phone || !phone.value.trim()) { showToast("Introduce tu teléfono"); return false; }
    return true;
  }

  function initCheckout() {
    var closeBtn = $("#checkout-close");
    var overlay  = $("#checkout-overlay");
    if (closeBtn) closeBtn.addEventListener("click", closeCheckout);
    if (overlay)  overlay.addEventListener("click", closeCheckout);

    /* Step navigation */
    $$(".checkout-next").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var next = parseInt(btn.getAttribute("data-next"), 10);
        if (next === 2 && !validateStep1()) return;
        if (next === 3 && !validateStep2()) return;
        goToCheckoutStep(next);
      });
    });
    $$(".checkout-back").forEach(function (btn) {
      btn.addEventListener("click", function () {
        goToCheckoutStep(parseInt(btn.getAttribute("data-back"), 10));
      });
    });

    /* Delivery type toggle */
    $$('[name="delivery-type"]').forEach(function (radio) {
      radio.addEventListener("change", function () {
        var isDelivery = radio.value === "delivery";
        var pickupField = $("#field-pickup-time");
        var delFields   = $("#fields-delivery");
        if (pickupField) pickupField.hidden = isDelivery;
        if (delFields)   delFields.hidden   = !isDelivery;
        /* Hide zone warning */
        var warn = $("#zone-warning");
        if (warn) warn.hidden = true;
      });
    });

    /* Zone change — check minimum */
    var zoneSelect = $("#del-zone");
    if (zoneSelect) {
      zoneSelect.addEventListener("change", function () {
        var warn  = $("#zone-warning");
        if (!warn) return;
        var total = cart.reduce(function (s, c) { return s + c.price * c.qty; }, 0);
        var min   = parseFloat(zoneSelect.selectedOptions[0].getAttribute("data-min") || 0);
        var cost  = parseFloat(zoneSelect.selectedOptions[0].getAttribute("data-cost") || 0);
        if (total < min) {
          warn.hidden = false;
          warn.textContent = "⚠ Pedido mínimo " + min + "€ para esta zona (te faltan " + (min - total).toFixed(2).replace(".", ",") + "€)";
        } else {
          warn.hidden = true;
        }
      });
    }

    /* Pay button — Stripe integration placeholder */
    var payBtn = $("#pay-btn");
    if (payBtn) {
      payBtn.addEventListener("click", function () {
        initStripePayment();
      });
    }

    /* Success close */
    var successClose = $("#success-close");
    if (successClose) {
      successClose.addEventListener("click", function () {
        $("#order-success").hidden = true;
        cart = [];
        saveCart();
        updateCartUI();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    /* Fail buttons */
    var failRetry = $("#fail-retry");
    var failClose = $("#fail-close");
    if (failRetry) failRetry.addEventListener("click", function () {
      $("#order-fail").hidden = true;
    });
    if (failClose) failClose.addEventListener("click", function () {
      $("#order-fail").hidden = true;
      closeCheckout();
    });
  }

  /* ═══════════════════════════════════════════════════════
     STRIPE PAYMENT — integración completa
  ═══════════════════════════════════════════════════════ */
  var _stripe = null;
  var _stripeElements = null;
  var _stripeOrderNumber = null;

  /* Clave pública de Stripe (segura en frontend) */
  var STRIPE_PK = (B.stripeKey || B.stripePublicKey || "").trim();

  /* Paso 1: el usuario pulsa "Pagar con tarjeta"
     → llama a /api/create-payment y monta el formulario de Stripe */
  function initStripePayment() {
    var payBtn = $("#pay-btn");
    if (payBtn) { payBtn.disabled = true; payBtn.textContent = "Preparando pago…"; }

    /* Recoger datos del formulario */
    var delType  = (document.querySelector('[name="delivery-type"]:checked') || {}).value || "pickup";
    var zone     = $("#del-zone");
    var zoneCost = (zone && zone.selectedOptions[0])
      ? parseFloat(zone.selectedOptions[0].getAttribute("data-cost") || 0) : 0;
    var cartTotal = cart.reduce(function (s, c) { return s + c.price * c.qty; }, 0);
    var total     = cartTotal + (delType === "delivery" ? zoneCost : 0);

    var payload = {
      cart: cart,
      customer: {
        name:  ($("#cust-name")  || {}).value || "",
        phone: ($("#cust-phone") || {}).value || "",
        email: ($("#cust-email") || {}).value || ""
      },
      delivery: {
        type:    delType === "delivery" ? "domicilio" : "recogida",
        address: ($("#del-address") || {}).value || "",
        floor:   ($("#del-floor")   || {}).value || "",
        postal:  ($("#del-postal")  || {}).value || "",
        zone:    zone ? zone.value : "",
        note:    ($("#cust-notes")  || {}).value || ""
      },
      total: parseFloat(total.toFixed(2))
    };

    /* Llamada al serverless */
    fetch((B.stripeUrl || "/api/create-payment"), {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(payload)
    })
    .then(function (r) {
      if (!r.ok) return r.json().then(function (d) { throw new Error(d.error || "Error " + r.status); });
      return r.json();
    })
    .then(function (data) {
      _stripeOrderNumber = data.orderNumber;
      if (!data.clientSecret) throw new Error("No se recibió el client_secret");
      return mountStripeElements(data.clientSecret, total);
    })
    .catch(function (err) {
      console.error("[Stripe]", err);
      var failMsg = $("#fail-message");
      if (failMsg) failMsg.textContent = err.message || "Error al iniciar el pago. Inténtalo de nuevo.";
      var failEl = $("#order-fail");
      if (failEl) failEl.hidden = false;
      if (payBtn) { payBtn.disabled = false; payBtn.textContent = "Pagar con tarjeta"; }
    });
  }

  /* Paso 2: monta el formulario de tarjeta de Stripe dentro del checkout */
  function mountStripeElements(clientSecret, total) {
    if (!window.Stripe) {
      /* Sin Stripe.js cargado — modo demo */
      showOrderSuccess("DEMO-" + Date.now().toString(36).slice(-6).toUpperCase());
      return;
    }

    /* Usar la PK del manifest o la hardcodeada en .env que se inyectará */
    var pk = STRIPE_PK || (B && (B.stripeKey || B.stripePublicKey)) || "";
    if (!pk || pk.indexOf("pk_") === -1) {
      console.warn("[Stripe] Clave pública no configurada — modo demo");
      showOrderSuccess("DEMO-" + (_stripeOrderNumber || Date.now().toString(36).slice(-6).toUpperCase()));
      return;
    }

    _stripe = window.Stripe(pk);

    var appearance = {
      theme: "stripe",
      variables: {
        colorPrimary:       "#8B1A2F",
        colorBackground:    "#ffffff",
        colorText:          "#111827",
        colorDanger:        "#dc2626",
        fontFamily:         "system-ui, sans-serif",
        borderRadius:       "10px",
        spacingUnit:        "4px",
      }
    };

    _stripeElements = _stripe.elements({ clientSecret: clientSecret, appearance: appearance });

    /* Contenedor del formulario de tarjeta */
    var container = $("#stripe-payment-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "stripe-payment-container";
      container.style.cssText = "padding:1rem;";
      var payBtn = $("#pay-btn");
      if (payBtn && payBtn.parentNode) payBtn.parentNode.insertBefore(container, payBtn);
    }

    /* Montar el Payment Element (maneja tarjeta, Apple Pay, etc.) */
    var paymentElement = _stripeElements.create("payment", {
      layout: { type: "tabs", defaultCollapsed: false }
    });
    paymentElement.mount("#stripe-payment-container");

    /* Cambiar el botón a "Confirmar pago" */
    var payBtn = $("#pay-btn");
    if (payBtn) {
      payBtn.disabled    = false;
      payBtn.textContent = "Confirmar pago · " + total.toFixed(2).replace(".", ",") + " €";
      /* Reemplazar listener: ahora confirma el pago */
      var newBtn = payBtn.cloneNode(true);
      payBtn.parentNode.replaceChild(newBtn, payBtn);
      newBtn.addEventListener("click", confirmStripePayment);
    }
  }

  /* Paso 3: confirmar el pago con Stripe */
  function confirmStripePayment() {
    var confirmBtn = $("#pay-btn");
    if (confirmBtn) { confirmBtn.disabled = true; confirmBtn.textContent = "Procesando…"; }

    _stripe.confirmPayment({
      elements: _stripeElements,
      redirect: "if_required",         /* evita redirección si no es necesaria */
      confirmParams: {
        return_url: window.location.origin + window.location.pathname + "?payment=ok"
      }
    })
    .then(function (result) {
      if (result.error) {
        /* Error de tarjeta (rechazada, fondos insuficientes, etc.) */
        var failMsg = $("#fail-message");
        if (failMsg) failMsg.textContent = result.error.message || "Pago rechazado";
        var failEl = $("#order-fail");
        if (failEl) failEl.hidden = false;
        if (confirmBtn) { confirmBtn.disabled = false; confirmBtn.textContent = "Reintentar pago"; }
      } else if (result.paymentIntent && result.paymentIntent.status === "succeeded") {
        showOrderSuccess(_stripeOrderNumber || result.paymentIntent.id.slice(-8).toUpperCase());
      }
    })
    .catch(function (err) {
      console.error("[Stripe confirm]", err);
      if (confirmBtn) { confirmBtn.disabled = false; confirmBtn.textContent = "Reintentar pago"; }
    });
  }

  function showOrderSuccess(orderNum) {
    var modal = $("#checkout-modal");
    var overlay = $("#checkout-overlay");
    if (modal)   modal.hidden   = true;
    if (overlay) overlay.hidden = true;
    var numEl = $("#order-number");
    if (numEl) numEl.textContent = orderNum;
    var success = $("#order-success");
    if (success) success.hidden = false;
    /* Save to order history */
    var total = cart.reduce(function (s, c) { return s + c.price * c.qty; }, 0);
    if (typeof saveOrderToHistory === "function") saveOrderToHistory(orderNum, cart, total);
    /* Award loyalty points */
    var ptsEarned = addPoints(total, "Pedido " + orderNum);
    showToast("¡+" + ptsEarned + " puntos añadidos a tu cuenta! 🌟", "success");
    setTimeout(function () { renderPointsDrawer(); updatePointsDisplay(); }, 500);
  }

  /* ── Retorno de Stripe tras redirección 3DS ── */
  function checkStripeReturn() {
    var params = new URLSearchParams(window.location.search);
    /* ?payment=ok viene de nuestro confirmParams.return_url */
    if (params.get("payment") === "ok" || params.get("success") === "1") {
      var piId = params.get("payment_intent") || "";
      var orderNum = piId ? piId.slice(-8).toUpperCase() : ("SKP-" + Date.now().toString(36).slice(-6).toUpperCase());
      showOrderSuccess(orderNum);
      history.replaceState({}, "", window.location.pathname);
    }
  }

  /* ═══════════════════════════════════════════════════════
     GALLERY — 3D COVERFLOW
  ═══════════════════════════════════════════════════════ */
  function initGallery() {
    var scene   = $("#gallery-scene");
    var track   = $("#gallery-track");
    var dotsWrap= $("#gallery-dots");
    if (!scene || !track) return;

    var items = $$(".gallery-item", track);
    var total = items.length;
    var current = 0;
    var autoTimer;

    function setActive(idx) {
      idx = ((idx % total) + total) % total;
      current = idx;
      items.forEach(function (item, i) {
        var diff = i - idx;
        /* Wrap around */
        if (diff > total / 2) diff -= total;
        if (diff < -total / 2) diff += total;
        item.className = "gallery-item";
        if (diff === 0)       item.classList.add("cf-active");
        else if (diff === -1) item.classList.add("cf-prev-1");
        else if (diff === -2) item.classList.add("cf-prev-2");
        else if (diff === 1)  item.classList.add("cf-next-1");
        else if (diff === 2)  item.classList.add("cf-next-2");
        else                  item.classList.add("cf-hidden");
      });
      $$(".gallery-dot", dotsWrap).forEach(function (d, i) {
        d.classList.toggle("active", i === idx);
        d.setAttribute("aria-selected", i === idx ? "true" : "false");
      });
    }

    function next() { setActive(current + 1); }
    function prev() { setActive(current - 1); }

    /* Build dots */
    if (dotsWrap) {
      dotsWrap.innerHTML = items.map(function (_, i) {
        return '<button class="gallery-dot' + (i === 0 ? " active" : "") + '" role="tab" aria-label="Foto ' + (i + 1) + '" aria-selected="' + (i === 0) + '"></button>';
      }).join("");
      $$(".gallery-dot", dotsWrap).forEach(function (dot, i) {
        dot.addEventListener("click", function () { setActive(i); resetAuto(); });
      });
    }

    /* Buttons */
    var prevBtn = $(".gallery-prev", scene);
    var nextBtn = $(".gallery-next", scene);
    if (prevBtn) prevBtn.addEventListener("click", function () { prev(); resetAuto(); });
    if (nextBtn) nextBtn.addEventListener("click", function () { next(); resetAuto(); });

    /* Click to lightbox */
    items.forEach(function (item) {
      item.addEventListener("click", function () {
        if (item.classList.contains("cf-active")) {
          openLightbox(item.dataset.index || 0);
        } else {
          setActive(parseInt(item.dataset.index || 0, 10));
          resetAuto();
        }
      });
    });

    /* Swipe */
    var swipeX = 0;
    track.addEventListener("touchstart", function (e) { swipeX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - swipeX;
      if (Math.abs(dx) > 40) { dx < 0 ? next() : prev(); resetAuto(); }
    });

    /* Autoplay */
    function startAuto() {
      autoTimer = setInterval(next, 4500);
    }
    function resetAuto() {
      clearInterval(autoTimer);
      startAuto();
    }

    setActive(0);
    startAuto();
    scene.addEventListener("mouseenter", function () { clearInterval(autoTimer); });
    scene.addEventListener("mouseleave", startAuto);
  }

  /* ── Lightbox ── */
  function openLightbox(idx) {
    idx = parseInt(idx, 10);
    var box     = $("#lightbox");
    var overlay = $("#lightbox-overlay");
    var img     = $(".lightbox-img");
    if (!box || !img) return;
    var images = B.galleryImages || [];
    var total  = images.length;

    function show(i) {
      idx = ((i % total) + total) % total;
      var src  = images[idx] ? images[idx].src  : "";
      var alt  = images[idx] ? images[idx].alt  : "";
      img.src = src;
      img.alt = alt;
    }
    show(idx);
    box.hidden     = false;
    overlay.hidden = false;

    var closeBtn = $(".lightbox-close", box);
    var prevBtn  = $(".lightbox-prev",  box);
    var nextBtn  = $(".lightbox-next",  box);
    function close() { box.hidden = true; overlay.hidden = true; }
    if (closeBtn) closeBtn.onclick = close;
    if (prevBtn)  prevBtn.onclick  = function () { show(idx - 1); };
    if (nextBtn)  nextBtn.onclick  = function () { show(idx + 1); };
    overlay.onclick = close;
    document.addEventListener("keydown", function esc(e) {
      if (e.key === "Escape") { close(); document.removeEventListener("keydown", esc); }
      if (e.key === "ArrowLeft")  show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    });
  }

  /* ═══════════════════════════════════════════════════════
     REVIEWS — 3D STACK CAROUSEL
  ═══════════════════════════════════════════════════════ */
  function initReviews() {
    var track    = $("#reviews-track");
    var dotsWrap = $("#review-dots");
    if (!track) return;
    var reviews = B.reviews || [];
    if (!reviews.length) return;

    var current  = 0;
    var autoTimer;

    /* Render cards */
    track.innerHTML = reviews.map(function (r, i) {
      var stars = "★".repeat(r.stars || 5);
      return [
        '<div class="review-card' + (i === 0 ? " active" : "") + '" role="article" aria-label="Reseña de ' + escHTML(r.name) + '">',
          '<div class="review-stars" aria-label="' + (r.stars || 5) + ' estrellas">' + stars + '</div>',
          '<blockquote class="review-text">"' + escHTML(r.text) + '"</blockquote>',
          '<footer class="review-footer">',
            '<strong class="review-name">' + escHTML(r.name) + '</strong>',
            r.role ? '<span class="review-role">' + escHTML(r.role) + '</span>' : '',
            '<time class="review-time">' + escHTML(r.time || "") + '</time>',
          '</footer>',
        '</div>'
      ].join("");
    }).join("");

    var cards = $$(".review-card", track);

    /* Build dots */
    if (dotsWrap) {
      dotsWrap.innerHTML = reviews.map(function (_, i) {
        return '<button class="review-dot' + (i === 0 ? " active" : "") + '" role="tab" aria-label="Reseña ' + (i + 1) + '" aria-selected="' + (i === 0) + '"></button>';
      }).join("");
    }

    function setActive(idx) {
      idx = ((idx % cards.length) + cards.length) % cards.length;
      var prev = current;
      current = idx;
      cards.forEach(function (c, i) {
        c.classList.remove("active", "prev", "next-peek");
        if (i === idx)     c.classList.add("active");
        else if (i === (idx + 1) % cards.length) c.classList.add("next-peek");
        else               c.classList.add("prev");
      });
      $$(".review-dot", dotsWrap).forEach(function (d, i) {
        d.classList.toggle("active", i === idx);
        d.setAttribute("aria-selected", i === idx ? "true" : "false");
      });
    }

    function next() { setActive(current + 1); }
    function prev() { setActive(current - 1); }

    $$(".review-dot", dotsWrap).forEach(function (dot, i) {
      dot.addEventListener("click", function () { setActive(i); resetAuto(); });
    });

    var prevBtn = $(".review-prev");
    var nextBtn = $(".review-next");
    if (prevBtn) prevBtn.addEventListener("click", function () { prev(); resetAuto(); });
    if (nextBtn) nextBtn.addEventListener("click", function () { next(); resetAuto(); });

    /* Swipe */
    var swipeX = 0;
    track.addEventListener("touchstart", function (e) { swipeX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - swipeX;
      if (Math.abs(dx) > 40) { dx < 0 ? next() : prev(); resetAuto(); }
    });

    function startAuto() { autoTimer = setInterval(next, 5500); }
    function resetAuto() { clearInterval(autoTimer); startAuto(); }
    startAuto();
    track.addEventListener("mouseenter", function () { clearInterval(autoTimer); });
    track.addEventListener("mouseleave", startAuto);

    setActive(0);
  }

  /* ═══════════════════════════════════════════════════════
     CHATBOT FLAM
  ═══════════════════════════════════════════════════════ */
  function initChatbot() {
    var bubble  = $("#chatbot-bubble");
    var panel   = $("#chatbot-panel");
    var closeBtn= $("#chatbot-close");
    var form    = $("#chatbot-form");
    var input   = $("#chatbot-input");
    var messages= $("#chatbot-messages");
    if (!bubble || !panel) return;

    function togglePanel() {
      var open = panel.classList.toggle("is-open");
      panel.hidden = !open;
      bubble.setAttribute("aria-expanded", open ? "true" : "false");
      if (open && input) setTimeout(function () { input.focus(); }, 300);
    }

    bubble.addEventListener("click", togglePanel);
    bubble.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") togglePanel(); });
    if (closeBtn) closeBtn.addEventListener("click", function () {
      panel.classList.remove("is-open");
      panel.hidden = true;
      bubble.setAttribute("aria-expanded", "false");
    });

    /* Predefined quick answers */
    var quickAnswers = {
      "halal":    "¡Sí! 🟢 Toda nuestra carne es 100% HALAL certificada. Sin cerdo ni alcohol en ningún plato.",
      "horario":  "Estamos abiertos todos los días de 12:00 a 24:00 🕐 Delivery hasta las 23:50.",
      "dirección":"Nos encontrarás en Carrer d'Altimira, 2, 08290 Cerdanyola del Vallès 📍",
      "precio":   "Los precios van desde 5,49€ (Falafel 5 uds) hasta 26,49€ (Combo 6). ¡Muy buenos precios! 💰",
      "envío":    "Envío gratis en Cerdanyola desde 10€. Ripollet y UAB: +1€ desde 15€ 🛵",
      "telefono": "Puedes llamarnos al 935 912 304 o escribir por WhatsApp al 692 289 646 📞",
      "dürüm":    "El Dürüm Kebab (7,49€) es nuestro clásico: pan tortilla, vegetales frescos y carne de kebab a elegir (pollo, ternera o mixto). ¡El más pedido! 🥙",
      "pizza":    "Tenemos pizzas de 28cm y 32cm 🍕 Favoritas: Pizza Kebab, 4 Quesos y Barbacoa. La 28cm desde 9,49€, la 32cm desde 11,99€.",
      "combo":    "Nuestros combos son imbatibles 🔥 El Combo 1 son 2 Dürüm + patatas + 2 bebidas por solo 16,49€. ¡Échale un ojo a la sección de Ofertas!",
      "falafel":  "Para los amigos de los vegetales 🌿 Dürüm Falafel (6,99€): falafel (4u) con toda la verdura. ¡Delicioso!",
      "recoger":  "Puedes recoger tu pedido en el local sin coste adicional. Carrer d'Altimira, 2, Cerdanyola del Vallès.",
    };

    var conversationHistory = [];

    function appendMsg(text, isUser) {
      if (!messages) return;
      var div = document.createElement("div");
      div.className = "chatbot-msg" + (isUser ? " chatbot-msg-user" : "");
      div.innerHTML = isUser
        ? "<p>" + escHTML(text) + "</p>"
        : "<span>🔥</span><p>" + escHTML(text) + "</p>";
      messages.appendChild(div);
      messages.scrollTop = messages.scrollHeight;
    }

    function showTyping() {
      var div = document.createElement("div");
      div.className = "chatbot-msg chatbot-typing";
      div.id = "chatbot-typing";
      div.innerHTML = "<span>🔥</span><p>escribiendo...</p>";
      messages.appendChild(div);
      messages.scrollTop = messages.scrollHeight;
      return div;
    }

    function getQuickAnswer(text) {
      var lower = text.toLowerCase();
      var found = null;
      Object.keys(quickAnswers).forEach(function (key) {
        if (lower.indexOf(key) !== -1) found = quickAnswers[key];
      });
      return found;
    }

    async function sendMessage(text) {
      appendMsg(text, true);
      conversationHistory.push({ role: "user", content: text });
      if (input) input.value = "";

      /* Quick local answers first */
      var quick = getQuickAnswer(text);
      if (quick) {
        setTimeout(function () { appendMsg(quick, false); }, 600);
        conversationHistory.push({ role: "assistant", content: quick });
        return;
      }

      /* If no Gemini API configured — fallback response */
      if (!B.geminiUrl || B.geminiUrl.indexOf("/api/") === -1) {
        setTimeout(function () {
          appendMsg("Para preguntas más específicas puedes llamarnos al 935 912 304 o escribir por WhatsApp al 692 289 646 📞 ¡Estaremos encantados de ayudarte!", false);
        }, 800);
        return;
      }

      var typing = showTyping();
      try {
        var resp = await fetch(B.geminiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemPrompt: B.chatSystemPrompt,
            history: conversationHistory,
            message: text
          })
        });
        var data = await resp.json();
        var reply = data.reply || data.text || "Perdona, no he podido responder. Llama al 935 912 304 🔥";
        conversationHistory.push({ role: "assistant", content: reply });
        appendMsg(reply, false);
      } catch (e) {
        appendMsg("Lo siento, algo ha fallado 🔥 Llámanos al 935 912 304 o escríbenos por WhatsApp al 692 289 646.", false);
      } finally {
        var typingEl = $("#chatbot-typing");
        if (typingEl) typingEl.remove();
      }
    }

    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var text = input ? input.value.trim() : "";
        if (!text) return;
        sendMessage(text);
      });
    }
  }

  /* ═══════════════════════════════════════════════════════
     COOKIE BANNER
  ═══════════════════════════════════════════════════════ */
  function initCookieBanner() {
    var banner = $("#cookie-banner");
    if (!banner) return;
    try {
      if (localStorage.getItem("sk_cookies")) return;
    } catch (e) {}
    setTimeout(function () { banner.hidden = false; }, 1500);

    var acceptBtn = $("#cookie-accept");
    var rejectBtn = $("#cookie-reject");
    function dismiss(choice) {
      try { localStorage.setItem("sk_cookies", choice); } catch (e) {}
      banner.hidden = true;
    }
    if (acceptBtn) acceptBtn.addEventListener("click", function () { dismiss("accepted"); });
    if (rejectBtn) rejectBtn.addEventListener("click", function () { dismiss("rejected"); });
  }

  /* ═══════════════════════════════════════════════════════
     HERO MESH EMBER (mouse glow)
  ═══════════════════════════════════════════════════════ */
  function initHeroGlow() {
    var hero = $(".hero");
    if (!hero || !fineHover) return;
    hero.addEventListener("mousemove", function (e) {
      var rect = hero.getBoundingClientRect();
      var x = ((e.clientX - rect.left) / rect.width * 100).toFixed(1) + "%";
      var y = ((e.clientY - rect.top)  / rect.height * 100).toFixed(1) + "%";
      hero.style.setProperty("--mx", x);
      hero.style.setProperty("--my", y);
    });
  }

  /* ═══════════════════════════════════════════════════════
     TOAST
  ═══════════════════════════════════════════════════════ */
  var toastTimer;
  function showToast(msg) {
    var toast = $("#toast");
    if (!toast) return;
    toast.hidden = false;
    toast.textContent = msg;
    clearTimeout(toastTimer);
    setTimeout(function () { toast.classList.add("is-visible"); }, 10);
    toastTimer = setTimeout(function () {
      toast.classList.remove("is-visible");
      setTimeout(function () { toast.hidden = true; }, 300);
    }, 3000);
  }

  /* ═══════════════════════════════════════════════════════
     GSAP ANIMATIONS (if available)
  ═══════════════════════════════════════════════════════ */
  function initGSAPAnimations() {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    /* Hero title reveal */
    var heroTitle = $(".hero-title");
    if (heroTitle) {
      gsap.from(heroTitle, { opacity: 0, y: 40, duration: 1.1, ease: "expo.out", delay: .3 });
    }
    var heroBadges = $(".hero-badges");
    if (heroBadges) {
      gsap.from(heroBadges, { opacity: 0, y: 20, duration: .9, ease: "expo.out", delay: .6 });
    }
    var heroCtas = $(".hero-ctas");
    if (heroCtas) {
      gsap.from(heroCtas, { opacity: 0, y: 20, duration: .9, ease: "expo.out", delay: .9 });
    }

    /* Parallax on hero spit */
    var spitScene = $(".spit-scene");
    if (spitScene) {
      gsap.to(spitScene, {
        y: 80,
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: 1.5
        }
      });
    }

    /* About image parallax */
    var aboutImg = $(".about-img-wrap img");
    if (aboutImg) {
      gsap.to(aboutImg, {
        y: -40,
        scrollTrigger: { trigger: ".about", start: "top bottom", end: "bottom top", scrub: 1 }
      });
    }

    /* Section titles */
    $$(".section-title").forEach(function (el) {
      gsap.from(el, {
        opacity: 0, y: 30, duration: .8, ease: "expo.out",
        scrollTrigger: { trigger: el, start: "top 86%", once: true }
      });
    });
  }

  /* ═══════════════════════════════════════════════════════
     USER SESSION (localStorage)
  ═══════════════════════════════════════════════════════ */
  var SK_USER_KEY = "sk_user";

  function getUser() {
    try { return JSON.parse(localStorage.getItem(SK_USER_KEY)) || null; } catch (e) { return null; }
  }
  function saveUser(u) {
    try { localStorage.setItem(SK_USER_KEY, JSON.stringify(u)); } catch (e) {}
  }
  function logoutUser() {
    try { localStorage.removeItem(SK_USER_KEY); } catch (e) {}
    updateDrawerUserInfo();
  }

  function updateDrawerUserInfo() {
    var u = getUser();
    var nameEl  = $("#app-drawer-user-name");
    var subEl   = $("#app-drawer-user-sub");
    var avatarEl= $("#app-drawer-avatar");
    var label   = $("#drawer-identificate-label");
    if (!nameEl) return;
    if (u && u.phone) {
      nameEl.textContent  = "+" + u.phone;
      subEl.textContent   = "Sesión activa · toca para gestionar";
      if (avatarEl) { avatarEl.textContent = "✅"; avatarEl.classList.add("is-logged"); }
      if (label) label.textContent = "Cerrar sesión";
    } else {
      nameEl.textContent  = "Identifícate";
      subEl.textContent   = "Inicia sesión para pedir";
      if (avatarEl) { avatarEl.textContent = "👤"; avatarEl.classList.remove("is-logged"); }
      if (label) label.textContent = "Identifícate";
    }
  }

  /* ═══════════════════════════════════════════════════════
     FAV BUTTON BINDING (must be defined before buildProductCard use)
  ═══════════════════════════════════════════════════════ */
  function bindFavBtn(btn) {
    if (btn._favBound) return;
    btn._favBound = true;
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var id = btn.getAttribute("data-fav-id");
      toggleFav(id);
      var nowFav = isFav(id);
      btn.classList.toggle("is-fav", nowFav);
      btn.innerHTML = nowFav
        ? '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';
      btn.setAttribute("aria-label", nowFav ? "Quitar de favoritos" : "Añadir a favoritos");
      btn.setAttribute("aria-pressed", String(nowFav));
      /* CSS animation via class */
      btn.classList.remove("fav-pop");
      void btn.offsetWidth; /* reflow to restart animation */
      btn.classList.add("fav-pop");
      /* Haptic (where supported) */
      if (navigator.vibrate) navigator.vibrate(nowFav ? [12] : [6]);
      showToast(nowFav ? "Añadido a favoritos" : "Eliminado de favoritos");
      updateNotifBadge();
    });
  }

  /* ═══════════════════════════════════════════════════════
     NOTIFICATIONS SYSTEM
  ═══════════════════════════════════════════════════════ */
  var SK_NOTIF_KEY = "sk_notifs";
  var SK_NOTIF_LAST_PROMO = "sk_notif_last_promo";

  var PROMO_TEMPLATES = [
    { icon: "🥙", title: "¡Prueba nuestra Box Kebab!", msg: "Disfruta hoy de nuestra Box Kebab con patatas y bebida incluida. ¡Solo disponible esta semana!" },
    { icon: "🎉", title: "Oferta especial esperándote", msg: "Tenemos una oferta especial esperándote. ¡Entra al menú y descúbrela!" },
    { icon: "🔁", title: "Vuelve a por tus favoritos", msg: "Vuelve a pedir tus platos favoritos. Los tenemos listos para ti." },
    { icon: "🍕", title: "Novedades en Sabor Kebab", msg: "Descubre las novedades de nuestra carta. Nuevas pizzas y combos esta temporada." },
    { icon: "🛵", title: "Delivery rápido en Cerdanyola", msg: "Pedido a domicilio en menos de 40 minutos. ¡Haz tu pedido ahora!" },
  ];

  function getNotifs() {
    try { return JSON.parse(localStorage.getItem(SK_NOTIF_KEY)) || []; } catch (e) { return []; }
  }

  function saveNotifs(notifs) {
    try { localStorage.setItem(SK_NOTIF_KEY, JSON.stringify(notifs)); } catch (e) {}
  }

  function addNotif(n) {
    var notifs = getNotifs();
    notifs.unshift({
      id: Date.now().toString(36),
      icon: n.icon || "🔔",
      title: n.title,
      msg: n.msg,
      time: new Date().toLocaleString("es-ES", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }),
      read: false
    });
    notifs = notifs.slice(0, 50);
    saveNotifs(notifs);
    updateNotifBadge();
  }

  function maybeAddPromoNotif() {
    try {
      var prefs = JSON.parse(localStorage.getItem("sk_prefs") || "{}");
      if (prefs.notifPromo === false) return;
      var last = parseInt(localStorage.getItem(SK_NOTIF_LAST_PROMO) || "0", 10);
      var now = Date.now();
      var INTERVAL_MS = 24 * 60 * 60 * 1000; /* 24h */
      if (now - last < INTERVAL_MS) return;
      var existing = getNotifs();
      if (existing.length > 0 && !existing[0].read) return; /* don't pile up unread */
      var tpl = PROMO_TEMPLATES[Math.floor(Math.random() * PROMO_TEMPLATES.length)];
      addNotif(tpl);
      localStorage.setItem(SK_NOTIF_LAST_PROMO, String(now));
    } catch (e) {}
  }

  function unreadNotifCount() {
    return getNotifs().filter(function (n) { return !n.read; }).length;
  }

  function updateNotifBadge() {
    var count = unreadNotifCount();
    var badge1 = $("#bnav-notif-badge");
    var badge2 = $("#notif-badge");
    [badge1, badge2].forEach(function (b) {
      if (!b) return;
      if (count > 0) { b.textContent = count > 9 ? "9+" : count; b.hidden = false; }
      else { b.hidden = true; }
    });
  }

  function renderNotifModal() {
    var body = $("#notif-modal-body");
    var toolbar = $("#notif-toolbar");
    if (!body) return;
    var notifs = getNotifs();
    var unread = notifs.filter(function (n) { return !n.read; }).length;
    if (toolbar) toolbar.hidden = notifs.length === 0;
    if (notifs.length === 0) {
      body.innerHTML = '<div class="notif-empty"><div class="notif-empty-circle">🔔</div><p class="notif-empty-text">No tienes ningún elemento en la lista de notificaciones</p></div>';
      return;
    }
    body.innerHTML = '<div class="notif-list">' + notifs.map(function (n) {
      return '<div class="notif-card' + (n.read ? '' : ' is-unread') + '" data-notif-id="' + escHTML(n.id) + '">' +
        (n.read ? '' : '<span class="notif-unread-dot" aria-hidden="true"></span>') +
        '<div class="notif-card-icon" aria-hidden="true">' + n.icon + '</div>' +
        '<div class="notif-card-body">' +
          '<div class="notif-card-title">' + escHTML(n.title) + '</div>' +
          '<div class="notif-card-msg">' + escHTML(n.msg) + '</div>' +
          '<div class="notif-card-time">' + escHTML(n.time) + '</div>' +
        '</div></div>';
    }).join("") + '</div>';
    /* Mark read on click */
    $$(".notif-card", body).forEach(function (card) {
      card.addEventListener("click", function () {
        var id = card.getAttribute("data-notif-id");
        var notifs2 = getNotifs();
        notifs2.forEach(function (n) { if (n.id === id) n.read = true; });
        saveNotifs(notifs2);
        card.classList.remove("is-unread");
        var dot = card.querySelector(".notif-unread-dot");
        if (dot) dot.remove();
        updateNotifBadge();
      });
    });
  }

  function openNotifModal() {
    openFullscreenModal("notif");
    renderNotifModal();
  }

  function initNotifModal() {
    var backBtn = $("#notif-modal-back");
    var overlay = $("#notif-modal-overlay");
    var markAll = $("#notif-mark-all");
    if (backBtn) backBtn.addEventListener("click", function () { closeFullscreenModal("notif"); });
    if (overlay) overlay.addEventListener("click", function () { closeFullscreenModal("notif"); });
    if (markAll) markAll.addEventListener("click", function () {
      var notifs = getNotifs();
      notifs.forEach(function (n) { n.read = true; });
      saveNotifs(notifs);
      renderNotifModal();
      updateNotifBadge();
    });
    maybeAddPromoNotif();
    updateNotifBadge();
  }

  /* ═══════════════════════════════════════════════════════
     FULLSCREEN MODAL HELPERS
  ═══════════════════════════════════════════════════════ */
  function openFullscreenModal(id) {
    var modal   = $("#" + id + "-modal");
    var overlay = $("#" + id + "-modal-overlay");
    if (!modal) return;
    modal.hidden = false;
    if (overlay) overlay.hidden = false;
    setTimeout(function () {
      modal.classList.add("is-open");
      if (overlay) overlay.classList.add("is-open");
    }, 10);
    document.body.style.overflow = "hidden";
  }

  function closeFullscreenModal(id) {
    var modal   = $("#" + id + "-modal");
    var overlay = $("#" + id + "-modal-overlay");
    if (!modal) return;
    modal.classList.remove("is-open");
    if (overlay) overlay.classList.remove("is-open");
    setTimeout(function () {
      modal.hidden = true;
      if (overlay) overlay.hidden = true;
    }, 350);
    document.body.style.overflow = "";
  }

  /* ═══════════════════════════════════════════════════════
     CONFIGURACIONES MODAL
  ═══════════════════════════════════════════════════════ */
  function renderSettingsProfile() {
    var u = getUser();
    var prefs = JSON.parse(localStorage.getItem("sk_prefs") || "{}");
    var nameEl  = $("#settings-name");
    var phoneEl = $("#settings-phone");
    var avatarEl= $("#settings-avatar");
    if (nameEl)  nameEl.textContent  = (u && u.name) ? u.name : "Invitado";
    if (phoneEl) phoneEl.textContent = (u && u.phone) ? "+" + u.phone : "Sin sesión";
    if (avatarEl) avatarEl.textContent = (u && u.phone) ? "✅" : "👤";
    /* Restore pref checkboxes */
    var promoChk  = $("#pref-notif-promo");
    var ordersChk = $("#pref-notif-orders");
    var newsChk   = $("#pref-notif-news");
    if (promoChk)  promoChk.checked  = prefs.notifPromo  !== false;
    if (ordersChk) ordersChk.checked = prefs.notifOrders !== false;
    if (newsChk)   newsChk.checked   = prefs.notifNews   !== false;
  }

  function initSettingsModal() {
    var backBtn    = $("#settings-modal-back");
    var overlay    = $("#settings-modal-overlay");
    var editBtn    = $("#settings-edit-profile-btn");
    var cancelBtn  = $("#settings-cancel-btn");
    var editForm   = $("#settings-edit-form");
    var logoutBtn  = $("#settings-logout-btn");
    var deleteBtn  = $("#settings-delete-account-btn");
    var goIdiomas  = $("#settings-go-idiomas");

    if (backBtn)   backBtn.addEventListener("click", function () { closeFullscreenModal("settings"); });
    if (overlay)   overlay.addEventListener("click", function () { closeFullscreenModal("settings"); });

    if (editBtn) editBtn.addEventListener("click", function () {
      var u = getUser();
      var nameInp  = $("#settings-name-input");
      var emailInp = $("#settings-email-input");
      if (nameInp)  nameInp.value  = (u && u.name)  || "";
      if (emailInp) emailInp.value = (u && u.email) || "";
      if (editForm)  editForm.hidden  = false;
      editBtn.hidden = true;
    });
    if (cancelBtn) cancelBtn.addEventListener("click", function () {
      if (editForm) editForm.hidden = true;
      var eb = $("#settings-edit-profile-btn"); if (eb) eb.hidden = false;
    });
    if (editForm) editForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var nameVal  = ($("#settings-name-input") || {}).value || "";
      var emailVal = ($("#settings-email-input") || {}).value || "";
      if (emailVal && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        showToast("Email no válido"); return;
      }
      var u = getUser() || {};
      u.name = nameVal; u.email = emailVal;
      saveUser(u);
      editForm.hidden = true;
      var eb = $("#settings-edit-profile-btn"); if (eb) eb.hidden = false;
      renderSettingsProfile();
      updateDrawerUserInfo();
      showToast("✅ Perfil actualizado");
    });

    /* Notification prefs */
    ["promo","orders","news"].forEach(function (k) {
      var chk = $("#pref-notif-" + k);
      if (!chk) return;
      chk.addEventListener("change", function () {
        var prefs = JSON.parse(localStorage.getItem("sk_prefs") || "{}");
        prefs["notif" + k.charAt(0).toUpperCase() + k.slice(1)] = chk.checked;
        localStorage.setItem("sk_prefs", JSON.stringify(prefs));
      });
    });

    if (logoutBtn) logoutBtn.addEventListener("click", function () {
      if (confirm("¿Cerrar sesión?")) {
        logoutUser();
        closeFullscreenModal("settings");
        showToast("👋 Sesión cerrada");
      }
    });
    if (deleteBtn) deleteBtn.addEventListener("click", function () {
      if (confirm("¿Eliminar tu cuenta? Esta acción no se puede deshacer.")) {
        if (confirm("¿Estás seguro? Se eliminarán todos tus datos.")) {
          logoutUser();
          localStorage.removeItem(SK_ORDERS_KEY);
          localStorage.removeItem(SK_FAVS_KEY);
          localStorage.removeItem(SK_NOTIF_KEY);
          closeFullscreenModal("settings");
          showToast("Cuenta eliminada");
        }
      }
    });
    if (goIdiomas) goIdiomas.addEventListener("click", function () {
      closeFullscreenModal("settings");
      setTimeout(function () { openFullscreenModal("idiomas"); }, 360);
    });
  }

  /* ═══════════════════════════════════════════════════════
     IDIOMAS MODAL
  ═══════════════════════════════════════════════════════ */
  function initIdiomasModal() {
    var backBtn = $("#idiomas-modal-back");
    var overlay = $("#idiomas-modal-overlay");
    if (backBtn) backBtn.addEventListener("click", function () { closeFullscreenModal("idiomas"); });
    if (overlay) overlay.addEventListener("click", function () { closeFullscreenModal("idiomas"); });

    $$("[data-lang-select]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var lang = btn.getAttribute("data-lang-select");
        applyLang(lang);
        /* Update aria-checked */
        $$("[data-lang-select]").forEach(function (b) {
          b.setAttribute("aria-checked", b.getAttribute("data-lang-select") === lang ? "true" : "false");
        });
        /* Save preference */
        var prefs = JSON.parse(localStorage.getItem("sk_prefs") || "{}");
        prefs.lang = lang;
        localStorage.setItem("sk_prefs", JSON.stringify(prefs));
        showToast("🌐 Idioma cambiado");
      });
    });

    /* Sync check marks with current lang */
    function syncIdiomaChecks(lang) {
      $$("[data-lang-select]").forEach(function (btn) {
        btn.setAttribute("aria-checked", btn.getAttribute("data-lang-select") === lang ? "true" : "false");
      });
    }

    /* Expose so applyLang can call it */
    window.__syncIdiomaChecks = syncIdiomaChecks;
    syncIdiomaChecks(currentLang);
  }

  /* ═══════════════════════════════════════════════════════
     BÚSQUEDA EN MENÚ
  ═══════════════════════════════════════════════════════ */
  function initSearch() {
    var input     = $("#menu-search");
    var clearBtn  = $("#menu-search-clear");
    var resultsEl = $("#menu-search-results");
    if (!input || !resultsEl) return;

    var _searchTimer = null;

    function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

    function highlight(text, term) {
      if (!term) return escHTML(text);
      var re = new RegExp("(" + escRe(term) + ")", "gi");
      return escHTML(text).replace(re, '<mark class="search-result-mark">$1</mark>');
    }

    function doSearch(term) {
      term = term.trim();
      resultsEl.innerHTML = "";

      if (!term) {
        resultsEl.hidden = true;
        if (clearBtn) clearBtn.hidden = true;
        return;
      }

      if (clearBtn) clearBtn.hidden = false;
      resultsEl.hidden = false;

      var items = (window.__BRAND__ && window.__BRAND__.menu && window.__BRAND__.menu.items) || [];
      var re = new RegExp(escRe(term), "i");
      var matches = items.filter(function (it) {
        return re.test(it.name || "") || re.test(it.desc || "") || re.test(it.category || "");
      }).slice(0, 12);

      if (!matches.length) {
        resultsEl.innerHTML = '<div class="search-no-results">Sin resultados para "<strong>' + escHTML(term) + '</strong>"</div>';
        return;
      }

      var html = matches.map(function (it) {
        var price = it.price ? (typeof it.price === "number" ? it.price.toFixed(2) : it.price) : "";
        return [
          '<div class="search-result-item" data-item-id="' + escHTML(it.id || "") + '" tabindex="0" role="option">',
            '<div class="search-result-body">',
              '<div class="search-result-name">' + highlight(it.name || "", term) + '</div>',
              it.category ? '<div class="search-result-cat">' + escHTML(it.category) + '</div>' : '',
            '</div>',
            price ? '<span class="search-result-price">' + escHTML(String(price)) + '€</span>' : '',
          '</div>'
        ].join("");
      }).join("");

      resultsEl.innerHTML = html;

      /* Click on result: scroll to item in menu */
      resultsEl.querySelectorAll(".search-result-item").forEach(function (el) {
        function activate() {
          var id = el.getAttribute("data-item-id");
          resultsEl.hidden = true;
          input.value = "";
          if (clearBtn) clearBtn.hidden = true;
          if (!id) return;
          var target = document.querySelector('[data-product-id="' + id + '"], [data-id="' + id + '"]');
          if (target) {
            target.scrollIntoView({ behavior: "smooth", block: "center" });
            target.classList.add("search-highlight");
            setTimeout(function () { target.classList.remove("search-highlight"); }, 1800);
          }
        }
        el.addEventListener("click", activate);
        el.addEventListener("keydown", function (ev) { if (ev.key === "Enter") activate(); });
      });
    }

    input.addEventListener("input", function () {
      clearTimeout(_searchTimer);
      _searchTimer = setTimeout(function () { doSearch(input.value); }, 220);
    });

    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        input.value = "";
        resultsEl.hidden = true;
        clearBtn.hidden = true;
        input.focus();
      });
    }

    /* Close results on outside click */
    document.addEventListener("click", function (ev) {
      if (!ev.target.closest(".menu-search-wrap")) {
        if (resultsEl) resultsEl.hidden = true;
      }
    });
  }

  /* ═══════════════════════════════════════════════════════
     BOTTOM NAVIGATION BAR
  ═══════════════════════════════════════════════════════ */
  function initBottomNav() {
    var bPedidos  = $("#bnav-pedidos");
    var bFavs     = $("#bnav-favoritos");
    var bInicio   = $("#bnav-inicio");
    var bNotif    = $("#bnav-notif");
    var bMenuBtn  = $("#bnav-menu-btn");

    if (bPedidos) bPedidos.addEventListener("click", function () { openOrdersModal(); });
    if (bFavs)    bFavs.addEventListener("click",    function () { openFavsModal(); });
    if (bInicio)  bInicio.addEventListener("click",  function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
      setActiveBottomNav("inicio");
    });
    if (bNotif)   bNotif.addEventListener("click",   function () { openNotifModal(); });
    if (bMenuBtn) bMenuBtn.addEventListener("click", function () { openAppDrawer(); });

    setActiveBottomNav("inicio");
  }

  function setActiveBottomNav(id) {
    $$(".bottom-nav-item").forEach(function (btn) { btn.classList.remove("is-active"); });
    var target = { pedidos: "#bnav-pedidos", favoritos: "#bnav-favoritos", inicio: "#bnav-inicio", notif: "#bnav-notif" }[id];
    if (target && $(target)) $(target).classList.add("is-active");
  }

  /* ═══════════════════════════════════════════════════════
     APP DRAWER
  ═══════════════════════════════════════════════════════ */
  function openAppDrawer() {
    var drawer  = $("#app-drawer");
    var overlay = $("#app-drawer-overlay");
    var toggle  = $("#app-drawer-toggle");
    if (!drawer) return;
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    if (overlay) overlay.classList.add("is-open");
    if (toggle) toggle.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    drawer.focus();
  }

  function closeAppDrawer() {
    var drawer  = $("#app-drawer");
    var overlay = $("#app-drawer-overlay");
    var toggle  = $("#app-drawer-toggle");
    if (!drawer) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    if (overlay) overlay.classList.remove("is-open");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  function initAppDrawer() {
    var toggle  = $("#app-drawer-toggle");
    var closeBtn= $("#app-drawer-close");
    var overlay = $("#app-drawer-overlay");

    if (toggle) toggle.addEventListener("click", openAppDrawer);
    if (closeBtn) closeBtn.addEventListener("click", closeAppDrawer);
    if (overlay) overlay.addEventListener("click", closeAppDrawer);

    /* Close when clicking a link item (Inicio, legal) */
    $$("[data-drawer-close]").forEach(function (el) {
      el.addEventListener("click", closeAppDrawer);
    });

    /* User area tap → if logged show logout, else open login */
    var userArea = $("#app-drawer-user");
    if (userArea) {
      userArea.addEventListener("click", function () {
        if (getUser()) {
          if (confirm("¿Cerrar sesión?")) {
            logoutUser();
          }
        } else {
          closeAppDrawer();
          openPhoneLogin();
        }
      });
    }

    /* Mis pedidos */
    var pedidosBtn = $("#drawer-mis-pedidos");
    if (pedidosBtn) pedidosBtn.addEventListener("click", function () {
      closeAppDrawer();
      openOrdersModal();
    });

    /* Favoritos */
    var favsBtn = $("#drawer-favoritos");
    if (favsBtn) favsBtn.addEventListener("click", function () {
      closeAppDrawer();
      openFavsModal();
    });

    /* Identificate */
    var idBtn = $("#drawer-identificate");
    if (idBtn) idBtn.addEventListener("click", function () {
      if (getUser()) {
        if (confirm("¿Cerrar sesión?")) { logoutUser(); }
      } else {
        closeAppDrawer();
        openPhoneLogin();
      }
    });

    /* Configuración */
    var configBtn = $("#drawer-config");
    if (configBtn) configBtn.addEventListener("click", function () {
      closeAppDrawer();
      setTimeout(function () {
        renderSettingsProfile();
        openFullscreenModal("settings");
      }, 360);
    });

    /* Notificaciones */
    var notifBtn = $("#drawer-notificaciones");
    if (notifBtn) notifBtn.addEventListener("click", function () {
      closeAppDrawer();
      setTimeout(function () { openNotifModal(); }, 360);
    });

    /* Idiomas */
    var idiomasBtn = $("#drawer-idiomas");
    if (idiomasBtn) idiomasBtn.addEventListener("click", function () {
      closeAppDrawer();
      setTimeout(function () { openFullscreenModal("idiomas"); }, 360);
    });

    updateDrawerUserInfo();
  }

  /* ═══════════════════════════════════════════════════════
     PHONE LOGIN MODAL
  ═══════════════════════════════════════════════════════ */
  function openPhoneLogin() {
    var modal   = $("#phone-login-modal");
    var overlay = $("#phone-login-overlay");
    if (!modal) return;
    /* Reset to step 1 */
    $$("#phone-login-modal .phone-login-pane").forEach(function (p, i) { p.hidden = i !== 0; });
    var inp = $("#phone-login-input");
    if (inp) inp.value = "";
    modal.hidden = false;
    if (overlay) overlay.hidden = false;
    setTimeout(function () {
      modal.classList.add("is-open");
      if (overlay) overlay.classList.add("is-open");
      if (inp) inp.focus();
    }, 10);
    document.body.style.overflow = "hidden";
  }

  function closePhoneLogin() {
    var modal   = $("#phone-login-modal");
    var overlay = $("#phone-login-overlay");
    if (!modal) return;
    modal.classList.remove("is-open");
    if (overlay) overlay.classList.remove("is-open");
    setTimeout(function () {
      modal.hidden = true;
      if (overlay) overlay.hidden = true;
    }, 300);
    document.body.style.overflow = "";
  }

  var _otpCountdownTimer = null;
  var _demoOtp = "";

  function startOtpCountdown() {
    var secsEl   = $("#phone-countdown-secs");
    var countWrap = $(".phone-countdown");
    var resendBtn = $("#phone-resend");
    var secs = 60;
    if (secsEl) secsEl.textContent = secs;
    if (countWrap) countWrap.hidden = false;
    if (resendBtn) resendBtn.hidden = true;
    clearInterval(_otpCountdownTimer);
    _otpCountdownTimer = setInterval(function () {
      secs--;
      if (secsEl) secsEl.textContent = secs;
      if (secs <= 0) {
        clearInterval(_otpCountdownTimer);
        if (countWrap) countWrap.hidden = true;
        if (resendBtn) resendBtn.hidden = false;
      }
    }, 1000);
  }

  function initPhoneLogin() {
    var modal     = $("#phone-login-modal");
    var overlay   = $("#phone-login-overlay");
    var closeBtn  = $("#phone-login-close");
    var form      = $("#phone-login-form");
    var phoneInp  = $("#phone-login-input");
    var verifyBtn = $("#phone-otp-verify");
    var doneBtn   = $("#phone-login-done");
    var resendBtn = $("#phone-resend");
    var backBtn   = $("#phone-otp-back");
    var googleBtn = $("#google-login-btn");
    if (!modal) return;

    var _fbConfirmResult = null;
    var _fbRecaptcha = null;

    function getRecaptcha() {
      if (_fbRecaptcha) return _fbRecaptcha;
      if (!window.firebase) return null;
      try {
        _fbRecaptcha = new firebase.auth.RecaptchaVerifier("recaptcha-container", { size: "invisible" });
        return _fbRecaptcha;
      } catch (e) { return null; }
    }

    if (closeBtn) closeBtn.addEventListener("click", closePhoneLogin);
    if (overlay)  overlay.addEventListener("click", closePhoneLogin);

    if (googleBtn) {
      googleBtn.addEventListener("click", function () {
        if (!window.firebase) { showToast("Firebase no disponible", "error"); return; }
        var provider = new firebase.auth.GoogleAuthProvider();
        firebase.auth().signInWithPopup(provider).then(function (result) {
          var user = result.user;
          saveUser({ phone: user.phoneNumber || "", email: user.email, name: user.displayName, since: Date.now() });
          updateDrawerUserInfo();
          $("#phone-pane-1").hidden = true;
          $("#phone-pane-3").hidden = false;
          var conf = $("#phone-confirmed-num");
          if (conf) conf.textContent = user.displayName || user.email;
        }).catch(function (err) {
          showToast("Error Google: " + err.message, "error");
        });
      });
    }

    if (backBtn) {
      backBtn.addEventListener("click", function () {
        clearInterval(_otpCountdownTimer);
        $("#phone-pane-2").hidden = true;
        $("#phone-pane-1").hidden = false;
        if (phoneInp) phoneInp.focus();
      });
    }

    function bindOtpDigits() {
      var digits = $$(".phone-otp-digit");
      digits.forEach(function (digit, idx, arr) {
        digit.value = "";
        digit.classList.remove("is-error");
        digit.addEventListener("input", function () {
          digit.value = digit.value.replace(/\D/g, "").slice(-1);
          if (digit.value && arr[idx + 1]) arr[idx + 1].focus();
        });
        digit.addEventListener("keydown", function (ev) {
          if (ev.key === "Backspace" && !digit.value && arr[idx - 1]) arr[idx - 1].focus();
        });
        if (idx === 0) {
          digit.addEventListener("paste", function (ev) {
            ev.preventDefault();
            var pasted = (ev.clipboardData || window.clipboardData).getData("text").replace(/\D/g, "").slice(0, 6);
            pasted.split("").forEach(function (ch, i) {
              if (arr[i]) { arr[i].value = ch; arr[i].classList.remove("is-error"); }
            });
            var next = arr[pasted.length] || arr[arr.length - 1];
            if (next) next.focus();
          });
        }
      });
    }

    function sendSms(phoneNumber) {
      var submitBtn = $("#phone-login-submit");
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Enviando…"; }
      var recaptcha = getRecaptcha();
      if (!recaptcha) { showToast("Firebase no disponible", "error"); return; }
      firebase.auth().signInWithPhoneNumber(phoneNumber, recaptcha)
        .then(function (confirmResult) {
          _fbConfirmResult = confirmResult;
          var ph = $("#phone-display");
          if (ph) ph.textContent = phoneNumber;
          $("#phone-pane-1").hidden = true;
          $("#phone-pane-2").hidden = false;
          bindOtpDigits();
          startOtpCountdown();
          var first = $(".phone-otp-digit");
          if (first) setTimeout(function () { first.focus(); }, 150);
        })
        .catch(function (err) {
          showToast("Error al enviar SMS: " + err.message, "error");
          /* Reset reCAPTCHA so user can retry */
          if (_fbRecaptcha) { try { _fbRecaptcha.clear(); } catch(e){} _fbRecaptcha = null; }
        })
        .finally(function () {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "Enviar código"; }
        });
    }

    /* Step 1: submit phone */
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var val = (phoneInp ? phoneInp.value : "").replace(/\s/g, "");
        if (!val || val.length < 9) { showToast("Introduce un número de teléfono válido"); return; }
        sendSms("+34" + val);
      });
    }

    /* Step 2: verify OTP con Firebase */
    if (verifyBtn) {
      verifyBtn.addEventListener("click", function () {
        var allDigits = $$(".phone-otp-digit");
        var code = allDigits.map(function (d) { return d.value; }).join("");
        var hint = $("#phone-otp-hint");
        if (code.length < 6) {
          allDigits.forEach(function (d) { if (!d.value) d.classList.add("is-error"); });
          if (hint) { hint.textContent = "Introduce los 6 dígitos del código"; hint.classList.add("is-error"); }
          return;
        }
        if (!_fbConfirmResult) { showToast("Solicita el código primero", "error"); return; }
        verifyBtn.disabled = true;
        verifyBtn.textContent = "Verificando…";
        _fbConfirmResult.confirm(code)
          .then(function (result) {
            clearInterval(_otpCountdownTimer);
            var phone = result.user.phoneNumber || "";
            saveUser({ phone: phone, since: Date.now() });
            updateDrawerUserInfo();
            allDigits.forEach(function (d) { d.classList.remove("is-error"); });
            $("#phone-pane-2").hidden = true;
            $("#phone-pane-3").hidden = false;
            var conf = $("#phone-confirmed-num");
            if (conf) conf.textContent = phone;
          })
          .catch(function () {
            allDigits.forEach(function (d) { d.classList.add("is-error"); });
            if (hint) { hint.textContent = "Código incorrecto. Inténtalo de nuevo."; hint.classList.add("is-error"); }
          })
          .finally(function () {
            verifyBtn.disabled = false;
            verifyBtn.textContent = "Verificar";
          });
      });
    }

    if (resendBtn) {
      resendBtn.addEventListener("click", function () {
        var val = (phoneInp ? phoneInp.value : "").replace(/\s/g, "");
        if (!val) return;
        if (_fbRecaptcha) { try { _fbRecaptcha.clear(); } catch(e){} _fbRecaptcha = null; }
        sendSms("+34" + val);
        startOtpCountdown();
      });
    }

    if (doneBtn) {
      doneBtn.addEventListener("click", function () {
        closePhoneLogin();
        showToast("Sesión iniciada. ¡Ya puedes pedir!");
      });
    }
  }

  /* ═══════════════════════════════════════════════════════
     MIS PEDIDOS MODAL
  ═══════════════════════════════════════════════════════ */
  var SK_ORDERS_KEY = "sk_orders";

  function getOrders() {
    try { return JSON.parse(localStorage.getItem(SK_ORDERS_KEY)) || []; } catch (e) { return []; }
  }

  function saveOrderToHistory(orderNum, cartItems, total) {
    var orders = getOrders();
    orders.unshift({
      num: orderNum,
      items: cartItems.map(function (c) { return c.name + (c.qty > 1 ? " x" + c.qty : ""); }),
      total: total,
      date: new Date().toLocaleDateString("es-ES"),
      status: "Completado"
    });
    /* Keep last 20 */
    orders = orders.slice(0, 20);
    try { localStorage.setItem(SK_ORDERS_KEY, JSON.stringify(orders)); } catch (e) {}
  }

  function openOrdersModal() {
    var modal   = $("#orders-modal");
    var overlay = $("#orders-modal-overlay");
    var body    = $("#orders-modal-body");
    if (!modal) return;
    /* Render orders */
    var orders = getOrders();
    if (body) {
      if (!orders.length) {
        body.innerHTML = '<div class="orders-empty"><div class="orders-empty-icon">📦</div><p>Todavía no has hecho ningún pedido</p></div>';
      } else {
        body.innerHTML = orders.map(function (o) {
          return '<div class="order-card">' +
            '<div class="order-card-header"><span class="order-card-num">#' + escHTML(o.num) + '</span><span>' + escHTML(o.date) + '</span></div>' +
            '<div class="order-card-items">' + escHTML(o.items.join(", ")) + '</div>' +
            '<div class="order-card-footer"><span class="order-card-total">' + (o.total ? o.total.toFixed(2).replace(".", ",") + "€" : "") + '</span><span class="order-card-status">' + escHTML(o.status) + '</span></div>' +
          '</div>';
        }).join("");
      }
    }
    modal.hidden = false;
    if (overlay) overlay.hidden = false;
    setTimeout(function () {
      modal.classList.add("is-open");
      if (overlay) overlay.classList.add("is-open");
    }, 10);
    document.body.style.overflow = "hidden";
  }

  function closeOrdersModal() {
    var modal   = $("#orders-modal");
    var overlay = $("#orders-modal-overlay");
    if (!modal) return;
    modal.classList.remove("is-open");
    if (overlay) overlay.classList.remove("is-open");
    setTimeout(function () {
      modal.hidden = true;
      if (overlay) overlay.hidden = true;
    }, 300);
    document.body.style.overflow = "";
  }

  function initOrdersModal() {
    var closeBtn = $("#orders-modal-close");
    var overlay  = $("#orders-modal-overlay");
    if (closeBtn) closeBtn.addEventListener("click", closeOrdersModal);
    if (overlay)  overlay.addEventListener("click", closeOrdersModal);
  }

  /* ═══════════════════════════════════════════════════════
     FAVORITOS MODAL
  ═══════════════════════════════════════════════════════ */
  var SK_FAVS_KEY = "sk_favs";

  function getFavs() {
    try { return JSON.parse(localStorage.getItem(SK_FAVS_KEY)) || []; } catch (e) { return []; }
  }

  function toggleFav(itemId) {
    var favs = getFavs();
    var idx = favs.indexOf(itemId);
    if (idx === -1) { favs.push(itemId); }
    else { favs.splice(idx, 1); }
    try { localStorage.setItem(SK_FAVS_KEY, JSON.stringify(favs)); } catch (e) {}
    updateFavButtons();
  }

  function isFav(itemId) { return getFavs().indexOf(itemId) !== -1; }

  function updateFavButtons() {
    $$(".btn-fav[data-fav-id]").forEach(function (btn) {
      btn.classList.toggle("is-fav", isFav(btn.getAttribute("data-fav-id")));
      btn.setAttribute("aria-pressed", isFav(btn.getAttribute("data-fav-id")) ? "true" : "false");
    });
  }

  function openFavsModal() {
    var modal   = $("#favs-modal");
    var overlay = $("#favs-modal-overlay");
    var body    = $("#favs-modal-body");
    if (!modal) return;
    var favIds = getFavs();
    if (body) {
      /* Purge stale IDs (products no longer in catalog) */
      var validIds = favIds.filter(function (id) { return !!getItemById(id); });
      if (validIds.length !== favIds.length) {
        try { localStorage.setItem(SK_FAVS_KEY, JSON.stringify(validIds)); } catch (e) {}
      }

      if (!validIds.length) {
        body.innerHTML = [
          '<div class="empty-state">',
            '<div class="empty-state-circle" aria-hidden="true">🤍</div>',
            '<p class="empty-state-title">Sin favoritos todavía</p>',
            '<p class="empty-state-desc">Marca el corazón en cualquier producto para guardarlo aquí</p>',
            '<button class="empty-state-btn" id="favs-go-menu">Ver el menú</button>',
          '</div>'
        ].join("");
        var goMenu = $("#favs-go-menu");
        if (goMenu) goMenu.addEventListener("click", function () { closeFavsModal(); document.getElementById("menu") && document.getElementById("menu").scrollIntoView({ behavior: "smooth" }); });
      } else {
        /* Use the same product card component + full product data from catalog */
        var t = B.translations ? B.translations[currentLang] : null;
        var grid = '<div class="fav-product-grid">';
        validIds.forEach(function (id) {
          var item = getItemById(id); /* always the real catalog object */
          if (!item) return;
          grid += buildProductCard(item, t);
        });
        grid += '</div>';
        body.innerHTML = grid;
        $$(".btn-add", body).forEach(bindAddBtn);
        $$(".btn-fav", body).forEach(bindFavBtn);
        if (fineHover) $$(".product-card[data-tilt]", body).forEach(bindTiltCard);
      }
    }
    modal.hidden = false;
    if (overlay) overlay.hidden = false;
    setTimeout(function () {
      modal.classList.add("is-open");
      if (overlay) overlay.classList.add("is-open");
    }, 10);
    document.body.style.overflow = "hidden";
  }

  function closeFavsModal() {
    var modal   = $("#favs-modal");
    var overlay = $("#favs-modal-overlay");
    if (!modal) return;
    modal.classList.remove("is-open");
    if (overlay) overlay.classList.remove("is-open");
    setTimeout(function () {
      modal.hidden = true;
      if (overlay) overlay.hidden = true;
    }, 300);
    document.body.style.overflow = "";
  }

  function initFavsModal() {
    var closeBtn = $("#favs-modal-close");
    var overlay  = $("#favs-modal-overlay");
    if (closeBtn) closeBtn.addEventListener("click", closeFavsModal);
    if (overlay)  overlay.addEventListener("click", closeFavsModal);
    updateFavButtons();
  }

  /* ═══════════════════════════════════════════════════════
     KEYBOARD SHORTCUTS
  ═══════════════════════════════════════════════════════ */
  function initKeyboard() {
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeVariantModal();
        closeCheckout();
        closeAppDrawer();
        closePhoneLogin();
        closeOrdersModal();
        closeFavsModal();
        closeFullscreenModal("notif");
        closeFullscreenModal("settings");
        closeFullscreenModal("idiomas");
        /* Close cart */
        var drawer = $("#cart-drawer");
        if (drawer && drawer.classList.contains("is-open")) {
          drawer.classList.remove("is-open");
          drawer.setAttribute("aria-hidden", "true");
          $("#cart-overlay").classList.remove("is-open");
          document.body.style.overflow = "";
        }
        /* Close lightbox */
        var lb = $("#lightbox");
        if (lb && !lb.hidden) {
          lb.hidden = true;
          $("#lightbox-overlay").hidden = true;
        }
      }
    });
  }

  /* ═══════════════════════════════════════════════════════
     TOAST QUEUE (reemplaza sistema simple)
  ═══════════════════════════════════════════════════════ */
  var _toastQueue = [];
  var _toastRunning = false;
  var _toastTimer2 = null;

  function showToast(msg, type) {
    /* type: "success"|"error"|"info" — default success */
    _toastQueue.push({ msg: msg, type: type || "success" });
    if (!_toastRunning) _runToastQueue();
  }

  function _runToastQueue() {
    if (!_toastQueue.length) { _toastRunning = false; return; }
    _toastRunning = true;
    var item = _toastQueue.shift();
    var toast = $("#toast");
    if (!toast) { _toastRunning = false; return; }
    toast.hidden = false;
    toast.textContent = item.msg;
    toast.className = "toast toast--" + item.type;
    clearTimeout(_toastTimer2);
    setTimeout(function () { toast.classList.add("is-visible"); }, 10);
    _toastTimer2 = setTimeout(function () {
      toast.classList.remove("is-visible");
      setTimeout(function () {
        toast.hidden = true;
        setTimeout(_runToastQueue, 100);
      }, 300);
    }, 2800);
  }

  /* ═══════════════════════════════════════════════════════
     SISTEMA DE PUNTOS (fidelización — localStorage)
     10 puntos por cada € gastado
  ═══════════════════════════════════════════════════════ */
  var SK_POINTS_KEY = "sk_points";
  var POINTS_PER_EURO = 10;

  function getPointsData() {
    try { return JSON.parse(localStorage.getItem(SK_POINTS_KEY)) || { balance: 0, history: [] }; } catch (e) { return { balance: 0, history: [] }; }
  }

  function addPoints(euros, concept) {
    var data = getPointsData();
    var pts = Math.floor(euros * POINTS_PER_EURO);
    data.balance += pts;
    data.history.unshift({ pts: pts, concept: concept || "Pedido", ts: Date.now() });
    data.history = data.history.slice(0, 50);
    try { localStorage.setItem(SK_POINTS_KEY, JSON.stringify(data)); } catch (e) {}
    updatePointsDisplay();
    return pts;
  }

  function getPointsBalance() { return getPointsData().balance; }

  function updatePointsDisplay() {
    var bal = getPointsBalance();
    $$(".sk-points-display").forEach(function (el) {
      el.textContent = bal.toLocaleString("es-ES") + " pts";
    });
    var bar = $(".sk-points-bar-fill");
    if (bar) {
      /* Nivel: cada 500pts = siguiente nivel */
      var pct = Math.min((bal % 500) / 500 * 100, 100);
      bar.style.width = pct + "%";
    }
  }

  function getPointsLevel() {
    var bal = getPointsBalance();
    if (bal >= 2000) return { name: "Oro", icon: "🥇", next: null };
    if (bal >= 800)  return { name: "Plata", icon: "🥈", next: 2000 };
    return { name: "Bronce", icon: "🥉", next: 800 };
  }

  function renderPointsDrawer() {
    var area = $("#drawer-points-area");
    if (!area) return;
    var bal = getPointsBalance();
    var lvl = getPointsLevel();
    area.innerHTML = [
      '<div class="drawer-points-widget">',
        '<div class="drawer-points-top">',
          '<span class="drawer-points-icon" aria-hidden="true">' + lvl.icon + '</span>',
          '<div class="drawer-points-info">',
            '<span class="drawer-points-label">Nivel ' + lvl.name + '</span>',
            '<span class="sk-points-display drawer-points-val">' + bal.toLocaleString("es-ES") + ' pts</span>',
          '</div>',
        '</div>',
        lvl.next ? (
          '<div class="drawer-points-progress" aria-label="Progreso nivel">',
            '<div class="sk-points-bar-fill" style="width:' + Math.min((bal % 500) / 500 * 100, 100).toFixed(1) + '%"></div>',
          '</div>',
          '<p class="drawer-points-hint">Faltan ' + (lvl.next - bal) + ' pts para ' + (bal >= 800 ? "Oro" : "Plata") + '</p>'
        ) : '<p class="drawer-points-hint">¡Nivel máximo alcanzado! 🏆</p>',
      '</div>'
    ].join("");
  }

  /* ═══════════════════════════════════════════════════════
     BARRA PROGRESO PEDIDO MÍNIMO EN EL CARRITO
  ═══════════════════════════════════════════════════════ */
  var CART_MIN_ORDER = 12; /* € mínimo para domicilio */

  function updateCartProgress() {
    var bar     = $("#cart-progress-bar");
    var fill    = $("#cart-progress-fill");
    var msg     = $("#cart-progress-msg");
    if (!bar) return;
    var total = cart.reduce(function (s, i) { return s + i.price * i.qty; }, 0);
    if (total === 0) { bar.hidden = true; return; }
    bar.hidden = false;
    var pct = Math.min(total / CART_MIN_ORDER * 100, 100);
    if (fill) fill.style.width = pct + "%";
    if (msg) {
      if (total >= CART_MIN_ORDER) {
        msg.textContent = "✓ Pedido mínimo alcanzado";
        msg.className   = "cart-progress-msg cart-progress-msg--ok";
      } else {
        var left = (CART_MIN_ORDER - total).toFixed(2).replace(".", ",");
        msg.textContent = "Añade " + left + "€ más para el pedido mínimo";
        msg.className   = "cart-progress-msg";
      }
    }
  }

  /* ═══════════════════════════════════════════════════════
     RECOMENDACIONES EN EL CARRITO
  ═══════════════════════════════════════════════════════ */
  var SUGGEST_CATS = ["bebidas", "boxes", "combos"];

  function getCartSuggestions() {
    var cartIds = cart.map(function (c) { return c.id; });
    var hasDrink = cart.some(function (c) { return c.id.startsWith("be"); });
    var suggestions = [];
    /* Priority: drinks if none in cart */
    var pool = hasDrink
      ? ["boxes", "combos"].reduce(function (a, cat) { return a.concat(B.menu.items[cat] || []); }, [])
      : (B.menu.items["bebidas"] || []);
    pool.forEach(function (item) {
      if (cartIds.indexOf(item.id) === -1) suggestions.push(item);
    });
    /* Shuffle and cap to 3 */
    suggestions.sort(function () { return Math.random() - .5; });
    return suggestions.slice(0, 3);
  }

  function renderCartSuggestions() {
    var area = $("#cart-suggestions");
    if (!area || cart.length === 0) { if (area) area.hidden = true; return; }
    var items = getCartSuggestions();
    if (!items.length) { area.hidden = true; return; }
    area.hidden = false;
    area.innerHTML = [
      '<p class="cart-suggest-title">¿Le añades algo más?</p>',
      '<div class="cart-suggest-list">',
        items.map(function (item) {
          return '<button class="cart-suggest-item" data-id="' + escHTML(item.id) + '" type="button">' +
            '<span class="cart-suggest-name">' + escHTML(item.name) + '</span>' +
            '<span class="cart-suggest-price">' + item.price.toFixed(2).replace(".", ",") + '€</span>' +
            '<span class="cart-suggest-add" aria-hidden="true">+</span>' +
          '</button>';
        }).join(""),
      '</div>'
    ].join("");
    $$(".cart-suggest-item", area).forEach(function (btn) {
      btn.addEventListener("click", function () {
        addToCartById(btn.getAttribute("data-id"));
        renderCartSuggestions();
        updateCartProgress();
      });
    });
  }

  /* ═══════════════════════════════════════════════════════
     PRODUCTOS VISTOS RECIENTEMENTE
  ═══════════════════════════════════════════════════════ */
  var SK_RECENT_KEY = "sk_recent";
  var RECENT_MAX    = 6;

  function getRecent() {
    try { return JSON.parse(localStorage.getItem(SK_RECENT_KEY)) || []; } catch (e) { return []; }
  }

  function trackView(id) {
    var recent = getRecent().filter(function (r) { return r !== id; });
    recent.unshift(id);
    recent = recent.slice(0, RECENT_MAX);
    try { localStorage.setItem(SK_RECENT_KEY, JSON.stringify(recent)); } catch (e) {}
  }

  function renderRecentlyViewed() {
    var section = $("#recently-viewed");
    if (!section) return;
    var ids = getRecent();
    if (!ids.length) { section.hidden = true; return; }
    var t = B.translations ? B.translations[currentLang] : null;
    var items = ids.map(function (id) { return getItemById(id); }).filter(Boolean);
    if (!items.length) { section.hidden = true; return; }
    section.hidden = false;
    var grid = section.querySelector(".recently-viewed-grid");
    if (!grid) return;
    grid.innerHTML = items.map(function (item) { return buildProductCard(item, t); }).join("");
    $$(".btn-add", grid).forEach(bindAddBtn);
    $$(".btn-fav", grid).forEach(bindFavBtn);
    if (fineHover) $$(".product-card[data-tilt]", grid).forEach(bindTiltCard);
  }

  /* Track when user opens variant modal or adds to cart */
  function bindProductViewTracking() {
    document.addEventListener("click", function (e) {
      var btn = e.target.closest(".btn-add");
      if (btn) {
        var id = btn.getAttribute("data-id");
        if (id) trackView(id);
      }
    });
  }

  /* ═══════════════════════════════════════════════════════
     NOTIFICACIONES — AGRUPACIÓN POR FECHA
  ═══════════════════════════════════════════════════════ */
  function _notifDateGroup(ts) {
    var now  = Date.now();
    var diff = now - ts;
    var DAY  = 86400000;
    if (diff < DAY)         return "Hoy";
    if (diff < 2 * DAY)     return "Ayer";
    if (diff < 7 * DAY)     return "Esta semana";
    return "Anteriores";
  }

  function renderNotifModal() {
    var body    = $("#notif-modal-body");
    var toolbar = $("#notif-toolbar");
    if (!body) return;
    var notifs = getNotifs();
    var unread = notifs.filter(function (n) { return !n.read; }).length;
    if (toolbar) toolbar.hidden = notifs.length === 0;

    if (notifs.length === 0) {
      body.innerHTML = [
        '<div class="empty-state notif-empty-state">',
          '<div class="empty-state-circle" aria-hidden="true">🔔</div>',
          '<p class="empty-state-title">Sin notificaciones</p>',
          '<p class="empty-state-desc">Aquí aparecerán tus avisos de pedidos y promociones</p>',
        '</div>'
      ].join("");
      return;
    }

    /* Group by date */
    var groups = {};
    var groupOrder = [];
    notifs.forEach(function (n) {
      var g = _notifDateGroup(n.ts || (Date.now() - 3600000));
      if (!groups[g]) { groups[g] = []; groupOrder.push(g); }
      groups[g].push(n);
    });

    var html = '<div class="notif-list">';
    groupOrder.forEach(function (g) {
      html += '<div class="notif-date-label">' + escHTML(g) + '</div>';
      groups[g].forEach(function (n) {
        html += '<div class="notif-card' + (n.read ? '' : ' is-unread') + '" data-notif-id="' + escHTML(n.id) + '">' +
          (n.read ? '' : '<span class="notif-unread-dot" aria-hidden="true"></span>') +
          '<div class="notif-card-icon" aria-hidden="true">' + escHTML(n.icon) + '</div>' +
          '<div class="notif-card-body">' +
            '<div class="notif-card-title">' + escHTML(n.title) + '</div>' +
            '<div class="notif-card-msg">' + escHTML(n.msg) + '</div>' +
            '<div class="notif-card-time">' + escHTML(n.time) + '</div>' +
          '</div></div>';
      });
    });
    html += '</div>';
    body.innerHTML = html;

    $$(".notif-card", body).forEach(function (card) {
      card.addEventListener("click", function () {
        var id = card.getAttribute("data-notif-id");
        var list = getNotifs();
        list.forEach(function (n) { if (n.id === id) n.read = true; });
        saveNotifs(list);
        card.classList.remove("is-unread");
        var dot = card.querySelector(".notif-unread-dot");
        if (dot) dot.remove();
        updateNotifBadge();
      });
    });
  }

  /* ═══════════════════════════════════════════════════════
     COMPARTIR PRODUCTO (Web Share API)
  ═══════════════════════════════════════════════════════ */
  function shareProduct(item) {
    var text = item.name + " — " + (item.price ? item.price.toFixed(2).replace(".", ",") + "€" : "") + " en Sabor Kebab Pizzería";
    if (navigator.share) {
      navigator.share({
        title: item.name,
        text: text,
        url: window.location.origin + window.location.pathname + "#menu"
      }).catch(function () {});
    } else {
      try {
        navigator.clipboard.writeText(text + "\n" + window.location.href);
        showToast("Enlace copiado al portapapeles");
      } catch (e) {
        showToast("Comparte: " + item.name);
      }
    }
  }

  /* ═══════════════════════════════════════════════════════
     CATEGORÍA → EMOJI (para imagen placeholder)
  ═══════════════════════════════════════════════════════ */
  var CAT_EMOJI = {
    kebabs:   "🥙", menus: "🍽️", pizzas28: "🍕", pizzas32: "🍕",
    platos:   "🍛", boxes: "📦", bebidas:  "🥤", combos:   "🎉",
    ofertas:  "🏷️"
  };

  function getItemCategory(id) {
    if (!B.menu || !B.menu.items) return null;
    var found = null;
    Object.keys(B.menu.items).forEach(function (cat) {
      B.menu.items[cat].forEach(function (item) { if (item.id === id) found = cat; });
    });
    return found;
  }

  /* ═══════════════════════════════════════════════════════
     REGISTRO SERVICE WORKER
  ═══════════════════════════════════════════════════════ */
  function registerSW() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(function () {});
    }
  }

  /* ═══════════════════════════════════════════════════════
     PRODUCT DATA PATCH — types + option groups
  ═══════════════════════════════════════════════════════ */
  function patchMenuData() {
    if (!B.menu || !B.menu.items) return;
    var MEAT = [
      {id:"pollo",   name:"Pollo",        priceDelta:0, available:true},
      {id:"ternera", name:"Ternera",       priceDelta:0, available:true},
      {id:"mixto",   name:"Mixto",         priceDelta:0, available:true},
    ];
    var MEAT_C = [
      {id:"pollo",   name:"Pollo",         priceDelta:0, available:true},
      {id:"carne",   name:"Carne picada",  priceDelta:0, available:true},
      {id:"mixto",   name:"Mixto",         priceDelta:0, available:true},
    ];
    var DRINKS = [
      {id:"cola",       name:"Coca-Cola",        priceDelta:0,    available:true},
      {id:"zero",       name:"Coca-Cola Zero",   priceDelta:0,    available:true},
      {id:"fanta-n",    name:"Fanta Naranja",    priceDelta:0,    available:true},
      {id:"fanta-l",    name:"Fanta Limón",      priceDelta:0,    available:true},
      {id:"7up",        name:"7UP",              priceDelta:0,    available:true},
      {id:"aquarius-n", name:"Aquarius Naranja", priceDelta:0,    available:true},
      {id:"aquarius-l", name:"Aquarius Limón",   priceDelta:0,    available:true},
      {id:"nestea",     name:"Nestea",           priceDelta:0,    available:true},
      {id:"trina",      name:"Trina Naranja",    priceDelta:0,    available:true},
      {id:"agua",       name:"Agua 50cl",        priceDelta:0,    available:true},
      {id:"estrella",   name:"Estrella Damm",    priceDelta:0.70, available:true},
      {id:"voll",       name:"Voll-Damm",        priceDelta:0.70, available:true},
      {id:"free-damm",  name:"Free Damm",        priceDelta:0.70, available:true},
      {id:"damm-limon", name:"Damm Limón",       priceDelta:0.70, available:true},
    ];
    var SAUCES = [
      {id:"picante-yogur", name:"Picante + yogur",  priceDelta:0, available:true},
      {id:"blanca",        name:"Blanca",            priceDelta:0, available:true},
      {id:"picante",       name:"Picante",           priceDelta:0, available:true},
      {id:"sin-salsa",     name:"Sin salsa",         priceDelta:0, available:true},
    ];
    var SAUCES_MENU = [
      {id:"yogur",     name:"Yogur",     priceDelta:0, available:true},
      {id:"blanca",    name:"Blanca",    priceDelta:0, available:true},
      {id:"picante",   name:"Picante",   priceDelta:0, available:true},
      {id:"barbacoa",  name:"Barbacoa",  priceDelta:0, available:true},
      {id:"ketchup",   name:"Kétchup",   priceDelta:0, available:true},
      {id:"mayo",      name:"Mayonesa",  priceDelta:0, available:true},
      {id:"sin-salsa", name:"Sin salsa", priceDelta:0, available:true},
    ];
    var INGR = [
      {id:"con-todo",      name:"Con todos",        priceDelta:0,    available:true},
      {id:"solo-carne",    name:"Solo carne",        priceDelta:1.00, available:true},
      {id:"sin-lechuga",   name:"Sin lechuga",       priceDelta:0,    available:true},
      {id:"sin-cebolla",   name:"Sin cebolla",       priceDelta:0,    available:true},
      {id:"sin-tomate",    name:"Sin tomate",        priceDelta:0,    available:true},
      {id:"sin-oliva",     name:"Sin oliva",         priceDelta:0,    available:true},
      {id:"sin-maiz",      name:"Sin maíz",          priceDelta:0,    available:true},
      {id:"sin-zanahoria", name:"Sin zanahoria",     priceDelta:0,    available:true},
      {id:"sin-remolacha", name:"Sin remolacha",     priceDelta:0,    available:true},
      {id:"sin-col",       name:"Sin col",           priceDelta:0,    available:true},
      {id:"extra-carne",   name:"Extra de carne",    priceDelta:1.00, available:true},
    ];
    var EX_KB = [
      {id:"extra-queso",    name:"Extra de queso",              priceDelta:0.70, available:true},
      {id:"patatas-dentro", name:"Patatas fritas dentro",       priceDelta:0.70, available:true},
    ];
    var EX_PZ = [
      {id:"extra-queso", name:"Extra queso",  priceDelta:0.80, available:true},
      {id:"extra-carne", name:"Extra carne",  priceDelta:1.00, available:true},
      {id:"champi",      name:"Champiñones",  priceDelta:0.50, available:true},
      {id:"pimiento",    name:"Pimiento",     priceDelta:0.50, available:true},
      {id:"jalapenos",   name:"Jalapeños",    priceDelta:0.30, available:true},
      {id:"aceitunas",   name:"Aceitunas",    priceDelta:0.30, available:true},
      {id:"huevo",       name:"Huevo",        priceDelta:0.50, available:true},
    ];
    function gMeat(o)    { return {id:"meat",   title:"Elige qué tipo de carne",             subtitle:"Elige una opción",            subtitleRed:false, required:true,  minSelections:1, maxSelections:1,  presentation:"pills", options:o||MEAT}; }
    function gDrink(id,t){ return {id:id||"drink", title:t||"Elige tu bebida",              subtitle:"Elige una opción",            subtitleRed:false, required:true,  minSelections:1, maxSelections:1,  presentation:"pills", options:DRINKS}; }
    function gSauce(o)   { return {id:"sauce",  title:"Elige tu salsa",                     subtitle:"Elige entre 1 y 4",           subtitleRed:true,  required:true,  minSelections:1, maxSelections:1,  presentation:"pills", options:o||SAUCES}; }
    function gSauceMenu(){ return {id:"sauce",  title:"Elige tu salsa",                     subtitle:"Elige entre 1 y 4",           subtitleRed:true,  required:true,  minSelections:1, maxSelections:4,  presentation:"pills", options:SAUCES_MENU}; }
    function gIngr()     { return {id:"ingr",   title:"¿Quieres quitar algún ingrediente?", subtitle:"Elige entre 1 y 10",          subtitleRed:true,  required:false, minSelections:0, maxSelections:10, presentation:"pills", options:INGR, defaultSelected:["con-todo"]}; }
    function gExtras(o)  { return {id:"extras", title:"¿Quieres algo extra?",               subtitle:"Opcional · selección múltiple",subtitleRed:false, required:false, minSelections:0, maxSelections:10, presentation:"pills", options:o||EX_KB}; }

    var patches = {
      k1: {type:"individual",ingredients:"Lechuga, cebolla, remolacha, col blanca, zanahoria, tomate, aceituna, maíz",optionGroups:[gMeat(),gIngr(),gSauce(),gExtras()]},
      k2: {type:"individual",ingredients:"Lechuga, cebolla, remolacha, col blanca, zanahoria, tomate, aceituna, maíz",optionGroups:[gMeat(),gIngr(),gSauce(),gExtras()]},
      k3: {type:"individual",ingredients:"Falafel (4 uds), lechuga, cebolla, remolacha, col blanca, zanahoria, tomate, aceituna, maíz",optionGroups:[gIngr(),gSauce()]},
      k4: {type:"individual",ingredients:"Pan pita, lechuga, cebolla, tomate, col blanca, zanahoria",optionGroups:[gMeat(),gIngr(),gSauce(),gExtras()]},
      k5: {type:"individual",ingredients:"Falafel (4 uds), pan pita, lechuga, cebolla, remolacha, col blanca, zanahoria",optionGroups:[gIngr(),gSauce()]},
      k6: {type:"individual",ingredients:"Pan de taco, carne, patatas fritas o queso, salsas",optionGroups:[gMeat(MEAT_C),gSauce(),gExtras()]},
      k7: {type:"individual",ingredients:"Pollo frito crujiente, queso, patatas fritas, salsa Algerian, salsa blanca",optionGroups:[gSauce(),gExtras()]},
      m1: {type:"menu", optionGroups:[gMeat(),gSauceMenu(),gDrink()]},
      m2: {type:"menu", optionGroups:[gMeat(),gSauceMenu(),gDrink()]},
      m3: {type:"menu", optionGroups:[gMeat(),gSauceMenu(),gDrink()]},
      m4: {type:"menu", optionGroups:[gSauceMenu(),gDrink()]},
      m5: {type:"menu", optionGroups:[gMeat(MEAT_C),gSauceMenu(),gDrink()]},
      m6: {type:"menu", optionGroups:[gDrink()]},
      m7: {type:"menu", optionGroups:[gDrink()]},
      m8: {type:"menu", optionGroups:[gDrink()]},
      p1: {type:"pizza",ingredients:"Salsa de tomate, mozzarella, carne de kebab de ternera, orégano",optionGroups:[gExtras(EX_PZ)]},
      p2: {type:"pizza",ingredients:"Salsa de tomate, mozzarella, manchego, emmental, roquefort, orégano",optionGroups:[gExtras(EX_PZ)]},
      p3: {type:"pizza",ingredients:"Salsa de tomate, mozzarella, jamón de pavo, piña, orégano",optionGroups:[gExtras(EX_PZ)]},
      p4: {type:"pizza",ingredients:"Salsa de tomate, mozzarella, carne de kebab, huevo, orégano",optionGroups:[gExtras(EX_PZ)]},
      p5: {type:"pizza",ingredients:"Salsa barbacoa, mozzarella, ternera, orégano",optionGroups:[gExtras(EX_PZ)]},
      p6: {type:"pizza",ingredients:"Salsa de tomate, mozzarella, tomate, cebolla, pimiento, champiñones",optionGroups:[gExtras(EX_PZ)]},
      p7: {type:"pizza",ingredients:"Salsa de tomate, mozzarella, carne de kebab, huevo, orégano",optionGroups:[gExtras(EX_PZ)]},
      p8: {type:"pizza",ingredients:"Salsa barbacoa, mozzarella, ternera, orégano",optionGroups:[gExtras(EX_PZ)]},
      p9: {type:"pizza",ingredients:"Salsa de tomate, mozzarella, jamón de pavo, piña, orégano",optionGroups:[gExtras(EX_PZ)]},
      p10:{type:"pizza",ingredients:"Salsa de tomate, mozzarella, tomate, cebolla, pimiento, champiñones",optionGroups:[gExtras(EX_PZ)]},
      p11:{type:"pizza",ingredients:"Salsa de tomate, mozzarella, manchego, emmental, roquefort, orégano",optionGroups:[gExtras(EX_PZ)]},
      p12:{type:"pizza",ingredients:"Salsa de tomate, mozzarella, carne de kebab de ternera, orégano",optionGroups:[gExtras(EX_PZ)]},
      p13:{type:"pizza",ingredients:"Salsa de tomate, mozzarella, salami, orégano",optionGroups:[gExtras(EX_PZ)]},
      pl1:{type:"individual",ingredients:"Carne de kebab, lechuga, cebolla, tomate, patatas fritas, pan",optionGroups:[gMeat(),gSauce()]},
      pl2:{type:"individual",ingredients:"Carne de kebab, arroz",optionGroups:[gMeat(),gSauce()]},
      pl3:{type:"individual",ingredients:"Carne de kebab, lechuga, cebolla, arroz",optionGroups:[gMeat(),gSauce()]},
      pl4:{type:"individual",ingredients:"Patatas fritas, carne de kebab, mozzarella",optionGroups:[gMeat(),gSauce()]},
      pl5:{type:"individual",ingredients:"Falafel, ensalada mixta, patatas fritas",optionGroups:[gSauce()]},
      b1: {type:"individual",ingredients:"Carne de kebab, patatas fritas",optionGroups:[gMeat(),gSauce()]},
      b2: {type:"individual",ingredients:"Falafel, patatas fritas",optionGroups:[gSauce()]},
      b3: {type:"individual",optionGroups:[]},
      b4: {type:"individual",optionGroups:[gSauce()]},
      b5: {type:"individual",optionGroups:[gSauce()]},
      b6: {type:"individual",optionGroups:[gSauce()]},
      b7: {type:"individual",optionGroups:[gSauce()]},
      be1:{type:"drink",optionGroups:[]}, be2:{type:"drink",optionGroups:[]}, be3:{type:"drink",optionGroups:[]},
      be4:{type:"drink",optionGroups:[]}, be5:{type:"drink",optionGroups:[]}, be6:{type:"drink",optionGroups:[]},
      be7:{type:"drink",optionGroups:[]}, be8:{type:"drink",optionGroups:[]}, be9:{type:"drink",optionGroups:[]},
      be10:{type:"drink",optionGroups:[]}, be11:{type:"drink",optionGroups:[]}, be12:{type:"drink",optionGroups:[]},
      c1: {type:"combo",optionGroups:[gDrink("drink1","Bebida 1"),gDrink("drink2","Bebida 2")]},
      c2: {type:"combo",optionGroups:[gDrink("drink1","Bebida 1"),gDrink("drink2","Bebida 2")]},
      c3: {type:"combo",optionGroups:[gDrink("drink1","Bebida 1"),gDrink("drink2","Bebida 2")]},
      c4: {type:"combo",optionGroups:[gDrink("drink1","Bebida 1"),gDrink("drink2","Bebida 2"),gDrink("drink3","Bebida 3")]},
      c5: {type:"combo",optionGroups:[]},
      c6: {type:"combo",optionGroups:[gDrink("drink1","Bebida 1"),gDrink("drink2","Bebida 2"),gDrink("drink3","Bebida 3"),gDrink("drink4","Bebida 4")]},
      c7: {type:"combo",optionGroups:[gDrink("drink1","Bebida 1"),gDrink("drink2","Bebida 2")]},
      c8: {type:"combo",optionGroups:[gDrink("drink1","Bebida 1"),gDrink("drink2","Bebida 2")]},
    };

    Object.keys(B.menu.items).forEach(function(cat) {
      B.menu.items[cat].forEach(function(item) {
        var p = patches[item.id];
        if (p) { Object.keys(p).forEach(function(k){ item[k] = p[k]; }); }
        if (!item.type) item.type = "individual";
        if (!item.optionGroups) item.optionGroups = [];
      });
    });
  }

  /* ═══════════════════════════════════════════════════════
     PRODUCT DETAIL MODAL
  ═══════════════════════════════════════════════════════ */
  var _pdState = null; /* { item, qty, selections:{groupId:[optionId,...]}, note } */
  var _pdEditKey = null; /* key of cart item being edited */

  var PD_EMOJI = {
    menu:"🍽️", combo:"🎉", individual:"🥙", pizza:"🍕", drink:"🥤"
  };
  var PD_COLOR = {
    menu:"linear-gradient(135deg,#8B1A2F 0%,#c0392b 100%)",
    combo:"linear-gradient(135deg,#7f3f00 0%,#c06000 100%)",
    individual:"linear-gradient(135deg,#1a3a2f 0%,#2e7d32 100%)",
    pizza:"linear-gradient(135deg,#7b2d00 0%,#d35400 100%)",
    drink:"linear-gradient(135deg,#00579a 0%,#0288d1 100%)"
  };

  function pdFmt(n) { return n.toFixed(2).replace(".", ",") + " €"; }

  function pdCalcTotal() {
    if (!_pdState) return 0;
    var item = _pdState.item;
    var extras = 0;
    (item.optionGroups || []).forEach(function(og) {
      var sel = _pdState.selections[og.id] || [];
      sel.forEach(function(optId) {
        var opt = og.options.find(function(o){ return o.id === optId; });
        if (opt && opt.priceDelta) extras += opt.priceDelta;
      });
    });
    return (item.price + extras) * _pdState.qty;
  }

  function pdUpdateTotal() {
    var el = document.getElementById("pd-total-price");
    var btnEl = document.getElementById("pd-add-btn");
    if (!_pdState) return;
    var t = pdCalcTotal();
    var txt = "Añadir · " + pdFmt(t);
    if (el) el.textContent = pdFmt(t);
    if (btnEl) { var sp = btnEl.querySelector(".pd-btn-text"); if (sp) sp.textContent = txt; }
  }

  function pdUpdateQty() {
    var el = document.getElementById("pd-qty-num");
    if (el) el.textContent = _pdState ? _pdState.qty : 1;
    pdUpdateTotal();
  }

  function pdBuildOptionGroup(og) {
    var isIngr = og.id === "ingr";
    var isSingle = og.maxSelections === 1;
    var required = og.required;
    var sel = _pdState.selections[og.id] || (og.defaultSelected ? og.defaultSelected.slice() : []);
    if (isIngr && sel.length === 0) sel = ["con-todo"];
    _pdState.selections[og.id] = sel;

    var html = '<div class="pd-og" data-og-id="' + escHTML(og.id) + '">';
    html += '<div class="pd-og-header">';
    html += '<span class="pd-og-title">' + escHTML(og.title) + '</span>';
    if (required) html += '<span class="pd-og-req">Obligatorio</span>';
    html += '</div>';
    if (og.subtitle) html += '<p class="pd-og-subtitle' + (og.subtitleRed ? ' is-red' : '') + '">' + escHTML(og.subtitle) + '</p>';
    html += '<div class="pd-og-pills">';

    og.options.forEach(function(opt) {
      var isSelected = sel.indexOf(opt.id) !== -1;
      var cls = "pd-pill" + (isSelected ? " is-sel" : "") + (!opt.available ? " is-disabled" : "");
      html += '<button type="button" class="' + cls + '" data-og="' + escHTML(og.id) + '" data-opt="' + escHTML(opt.id) + '"' +
        (isSingle ? ' role="radio" aria-checked="' + isSelected + '"' : ' role="checkbox" aria-checked="' + isSelected + '"') +
        (!opt.available ? ' disabled aria-disabled="true"' : '') + '>';
      html += '<span class="pd-pill-name">' + escHTML(opt.name) + '</span>';
      if (opt.priceDelta && opt.priceDelta > 0) html += '<span class="pd-pill-delta">+' + pdFmt(opt.priceDelta) + '</span>';
      if (!opt.available) html += '<span class="pd-pill-out">Agotado</span>';
      html += '</button>';
    });

    if (!isSingle && og.maxSelections < 99) {
      html += '<div class="pd-og-counter"><span id="pd-og-cnt-' + escHTML(og.id) + '">' + sel.length + '</span> de ' + og.maxSelections + ' seleccionadas</div>';
    }
    html += '</div>';
    html += '<p class="pd-og-error" id="pd-og-err-' + escHTML(og.id) + '" role="alert" aria-live="polite" hidden></p>';
    html += '</div>';
    return html;
  }

  function pdBuildBody(item) {
    var isMenuType = item.type === "menu" || item.type === "combo";
    var emoji = PD_EMOJI[item.type] || "🥙";
    var bgColor = PD_COLOR[item.type] || PD_COLOR.individual;

    var html = '<div class="pd-hero">';
    if (item.image) {
      html += '<img src="' + escHTML(item.image) + '" alt="' + escHTML(item.name) + '" class="pd-hero-img" loading="eager" />';
    } else {
      html += '<div class="pd-hero-placeholder" style="background:' + bgColor + '"><span class="pd-hero-emoji">' + emoji + '</span></div>';
    }
    html += '</div>';

    html += '<div class="pd-info">';
    html += '<div class="pd-info-top">';
    var favActive = isFav ? isFav(item.id) : false;
    html += '<h2 class="pd-name">' + escHTML(item.name) + '</h2>';
    html += '<div class="pd-info-right">';
    html += '<button type="button" class="pd-fav-btn' + (favActive ? " is-fav" : "") + '" id="pd-fav-btn" aria-label="' + (favActive ? "Quitar de favoritos" : "Añadir a favoritos") + '" aria-pressed="' + favActive + '">';
    html += '<svg viewBox="0 0 24 24" fill="' + (favActive ? "currentColor" : "none") + '" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';
    html += '</button>';
    html += '<span class="pd-price" id="pd-base-price">' + pdFmt(item.price) + '</span>';
    html += '</div>';
    html += '</div>';

    if (item.desc) html += '<p class="pd-desc">' + escHTML(item.desc) + '</p>';

    if (isMenuType) {
      html += '<div class="pd-type-badge pd-type-menu">🍽️ Menú completo</div>';
    }

    if (item.ingredients) {
      html += '<div class="pd-ingredients"><span class="pd-ing-label">Ingredientes</span><p class="pd-ing-text">' + escHTML(item.ingredients) + '</p></div>';
    }
    html += '</div>';

    html += '<div class="pd-options">';
    (item.optionGroups || []).forEach(function(og) {
      html += pdBuildOptionGroup(og);
    });
    html += '</div>';

    html += '<div class="pd-note-wrap">';
    html += '<button type="button" class="pd-note-toggle" id="pd-note-toggle" aria-expanded="false">';
    html += '<span class="pd-note-emoji" aria-hidden="true">💬</span>';
    html += 'Añadir una nota</button>';
    html += '<div class="pd-note-body" id="pd-note-body" hidden>';
    html += '<textarea class="pd-note-input" id="pd-note-input" maxlength="200" placeholder="Ej: sin cebolla, cortar por la mitad…" aria-label="Nota para el pedido" rows="3"></textarea>';
    html += '<span class="pd-note-cnt" id="pd-note-cnt">0/200</span>';
    html += '</div>';
    html += '</div>';

    return html;
  }

  function pdOpen(item, editKey) {
    var modal = document.getElementById("pd-modal");
    if (!modal) return;

    _pdEditKey = editKey || null;
    var existing = null;
    if (editKey) {
      existing = cart.find(function(c){ return c.key === editKey; });
    }

    _pdState = {
      item: item,
      qty: existing ? existing.qty : 1,
      selections: existing && existing.config ? JSON.parse(JSON.stringify(existing.config)) : {},
      note: existing ? (existing.note || "") : ""
    };

    /* Pre-set defaults for option groups not yet in selections */
    (item.optionGroups || []).forEach(function(og) {
      if (!_pdState.selections[og.id]) {
        _pdState.selections[og.id] = og.defaultSelected ? og.defaultSelected.slice() : [];
      }
    });

    var body = document.getElementById("pd-body");
    if (body) body.innerHTML = pdBuildBody(item);

    /* Title bar */
    var titleEl = document.getElementById("pd-header-title");
    if (titleEl) titleEl.textContent = item.name;

    /* Bind pill clicks */
    modal.querySelectorAll(".pd-pill").forEach(function(btn) {
      btn.addEventListener("click", function() { pdPillClick(btn); });
    });

    /* Fav btn */
    var favBtn = document.getElementById("pd-fav-btn");
    if (favBtn) {
      favBtn.addEventListener("click", function() {
        if (typeof toggleFav === "function") toggleFav(item.id, favBtn);
        else if (typeof bindFavBtn === "function") {
          var isFavNow = favBtn.classList.toggle("is-fav");
          favBtn.setAttribute("aria-pressed", isFavNow);
          favBtn.querySelector("svg").setAttribute("fill", isFavNow ? "currentColor" : "none");
        }
      });
    }

    /* Note toggle */
    var noteToggle = document.getElementById("pd-note-toggle");
    var noteBody   = document.getElementById("pd-note-body");
    var noteInput  = document.getElementById("pd-note-input");
    var noteCnt    = document.getElementById("pd-note-cnt");
    if (noteToggle && noteBody) {
      if (_pdState.note) {
        noteBody.hidden = false;
        noteToggle.setAttribute("aria-expanded", "true");
        if (noteInput) noteInput.value = _pdState.note;
      }
      noteToggle.addEventListener("click", function() {
        var open = noteBody.hidden;
        noteBody.hidden = !open;
        noteToggle.setAttribute("aria-expanded", open);
        if (open && noteInput) noteInput.focus();
      });
      if (noteInput && noteCnt) {
        noteInput.addEventListener("input", function() {
          _pdState.note = noteInput.value;
          noteCnt.textContent = noteInput.value.length + "/200";
        });
      }
    }

    /* Qty buttons */
    var qtyMinus = document.getElementById("pd-qty-minus");
    var qtyPlus  = document.getElementById("pd-qty-plus");
    if (qtyMinus) qtyMinus.addEventListener("click", function() {
      if (_pdState.qty > 1) { _pdState.qty--; pdUpdateQty(); }
    });
    if (qtyPlus) qtyPlus.addEventListener("click", function() {
      _pdState.qty++; pdUpdateQty();
    });

    /* Add btn */
    var addBtn = document.getElementById("pd-add-btn");
    if (addBtn) {
      addBtn.addEventListener("click", function() { pdAddToCart(); });
    }

    pdUpdateQty();
    pdUpdateTotal();

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    setTimeout(function() { modal.classList.add("is-open"); }, 10);
    if (!reduced) modal.querySelector(".pd-sheet").style.transform = "";
    trackView && trackView(item.id);
  }

  function pdClose() {
    var modal = document.getElementById("pd-modal");
    if (!modal) return;
    modal.classList.remove("is-open");
    setTimeout(function() {
      modal.hidden = true;
      document.body.style.overflow = "";
      _pdState = null;
      _pdEditKey = null;
    }, 300);
  }

  function pdPillClick(btn) {
    var ogId  = btn.getAttribute("data-og");
    var optId = btn.getAttribute("data-opt");
    if (!_pdState || !ogId || !optId) return;

    var item = _pdState.item;
    var og   = (item.optionGroups || []).find(function(g){ return g.id === ogId; });
    if (!og) return;

    var sel  = _pdState.selections[ogId] || [];
    var isSingle = og.maxSelections === 1;

    if (isSingle) {
      _pdState.selections[ogId] = [optId];
    } else {
      /* Check incompatibility */
      var opt = og.options.find(function(o){ return o.id === optId; });
      if (opt && opt.incompatibleWith && opt.incompatibleWith.length) {
        /* Clear incompatible */
        sel = sel.filter(function(id) { return opt.incompatibleWith.indexOf(id) === -1; });
      }
      /* If clicking "con-todo" clear everything else */
      if (optId === "con-todo") {
        sel = ["con-todo"];
      } else if (optId === "solo-carne") {
        sel = ["solo-carne"];
      } else {
        /* Deselect con-todo / solo-carne if any other chosen */
        sel = sel.filter(function(id){ return id !== "con-todo" && id !== "solo-carne"; });
        var idx = sel.indexOf(optId);
        if (idx !== -1) {
          sel.splice(idx, 1);
        } else {
          if (sel.length < og.maxSelections) {
            /* Check "sin-salsa" incompatible with everything else */
            if (optId === "sin-salsa") {
              sel = ["sin-salsa"];
            } else {
              sel = sel.filter(function(id){ return id !== "sin-salsa"; });
              sel.push(optId);
            }
          }
        }
      }
      _pdState.selections[ogId] = sel;
    }

    /* Refresh pills in this group */
    var ogEl = document.querySelector(".pd-og[data-og-id='" + ogId + "']");
    if (ogEl) {
      ogEl.querySelectorAll(".pd-pill").forEach(function(p) {
        var pid = p.getAttribute("data-opt");
        var isNowSel = (_pdState.selections[ogId] || []).indexOf(pid) !== -1;
        p.classList.toggle("is-sel", isNowSel);
        p.setAttribute("aria-checked", isNowSel);
      });
      /* counter */
      var cnt = document.getElementById("pd-og-cnt-" + ogId);
      if (cnt) cnt.textContent = (_pdState.selections[ogId] || []).length;
      /* clear error */
      var err = document.getElementById("pd-og-err-" + ogId);
      if (err) err.hidden = true;
    }

    pdUpdateTotal();
  }

  function pdValidate() {
    var item = _pdState.item;
    var errors = [];
    (item.optionGroups || []).forEach(function(og) {
      if (!og.required) return;
      var sel = _pdState.selections[og.id] || [];
      if (sel.length < og.minSelections) {
        errors.push(og.id);
        var err = document.getElementById("pd-og-err-" + og.id);
        var ogEl = document.querySelector(".pd-og[data-og-id='" + og.id + "']");
        var msg = og.id === "meat" ? "Selecciona un tipo de carne para continuar." :
                  og.id === "sauce" ? "Selecciona al menos una salsa para continuar." :
                  og.id.startsWith("drink") ? "Elige una bebida para continuar." :
                  "Elige una opción para continuar.";
        if (err) { err.textContent = msg; err.hidden = false; }
        if (ogEl && !reduced) {
          ogEl.classList.add("has-error");
          ogEl.addEventListener("animationend", function(){ ogEl.classList.remove("has-error"); }, {once:true});
        }
      }
    });
    if (errors.length > 0) {
      var firstErr = document.querySelector(".pd-og[data-og-id='" + errors[0] + "']");
      if (firstErr) firstErr.scrollIntoView({behavior:"smooth", block:"center"});
      return false;
    }
    return true;
  }

  function pdAddToCart() {
    if (!_pdState) return;
    if (!pdValidate()) return;

    var item = _pdState.item;
    var config = JSON.parse(JSON.stringify(_pdState.selections));
    var note   = _pdState.note || "";

    /* Build human-readable summary */
    var parts = [];
    (item.optionGroups || []).forEach(function(og) {
      var sel = config[og.id] || [];
      if (sel.length === 0) return;
      var names = sel.map(function(optId) {
        var opt = og.options.find(function(o){ return o.id === optId; });
        return opt ? opt.name : optId;
      });
      parts.push(names.join(", "));
    });
    var configSummary = parts.join(" · ");

    /* Extras price delta */
    var extrasDelta = 0;
    (item.optionGroups || []).forEach(function(og) {
      (config[og.id] || []).forEach(function(optId) {
        var opt = og.options.find(function(o){ return o.id === optId; });
        if (opt && opt.priceDelta) extrasDelta += opt.priceDelta;
      });
    });

    var unitPrice = item.price + extrasDelta;
    var key = item.id + "|" + JSON.stringify(config);

    var addBtn = document.getElementById("pd-add-btn");
    var btnText = addBtn ? addBtn.querySelector(".pd-btn-text") : null;
    if (btnText) btnText.textContent = "Añadiendo…";
    if (addBtn) addBtn.disabled = true;

    setTimeout(function() {
      if (_pdEditKey) {
        /* Edit mode: replace existing item */
        var idx = cart.findIndex(function(c){ return c.key === _pdEditKey; });
        if (idx !== -1) {
          cart[idx] = {key:key, id:item.id, name:item.name, price:unitPrice, qty:_pdState.qty, config:config, configSummary:configSummary, note:note};
        }
      } else {
        /* Add mode: merge or push */
        var existing = cart.find(function(c){ return c.key === key; });
        if (existing) {
          existing.qty += _pdState.qty;
        } else {
          cart.push({key:key, id:item.id, name:item.name, price:unitPrice, qty:_pdState.qty, config:config, configSummary:configSummary, note:note});
        }
      }
      saveCart();
      updateCartUI();
      showToast(item.name + " añadido 🔥");
      animateCartBadge();
      if (btnText) btnText.textContent = "¡Añadido!";
      setTimeout(function() { pdClose(); }, 600);
    }, 350);
  }

  function initProductDetail() {
    /* Create modal DOM */
    if (document.getElementById("pd-modal")) return;
    var modal = document.createElement("div");
    modal.id = "pd-modal";
    modal.className = "pd-modal";
    modal.hidden = true;
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "pd-header-title");
    modal.innerHTML = [
      '<div class="pd-overlay" id="pd-overlay"></div>',
      '<div class="pd-sheet">',
        '<header class="pd-header">',
          '<button type="button" class="pd-close-btn" id="pd-close-btn" aria-label="Volver al menú">',
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>',
          '</button>',
          '<span class="pd-header-title" id="pd-header-title"></span>',
          '<button type="button" class="pd-cart-btn" id="pd-cart-btn" aria-label="Ver carrito">',
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>',
            '<span class="pd-cart-badge" id="pd-cart-badge-hdr" hidden>0</span>',
          '</button>',
        '</header>',
        '<div class="pd-body" id="pd-body"></div>',
        '<footer class="pd-footer">',
          '<div class="pd-qty-ctrl">',
            '<button type="button" class="pd-qty-btn" id="pd-qty-minus" aria-label="Reducir cantidad">−</button>',
            '<span class="pd-qty-num" id="pd-qty-num" aria-live="polite" aria-label="Cantidad">1</span>',
            '<button type="button" class="pd-qty-btn" id="pd-qty-plus" aria-label="Aumentar cantidad">+</button>',
          '</div>',
          '<button type="button" class="pd-add-btn" id="pd-add-btn">',
            '<span class="pd-btn-text">Añadir · 0,00 €</span>',
          '</button>',
        '</footer>',
      '</div>'
    ].join("");
    document.body.appendChild(modal);

    /* Close handlers */
    document.getElementById("pd-close-btn").addEventListener("click", pdClose);
    document.getElementById("pd-overlay").addEventListener("click", pdClose);
    document.addEventListener("keydown", function(e) {
      if (e.key === "Escape" && !document.getElementById("pd-modal").hidden) pdClose();
    });

    /* Header cart btn */
    var cartBtn = document.getElementById("pd-cart-btn");
    if (cartBtn) {
      cartBtn.addEventListener("click", function() {
        pdClose();
        setTimeout(function() {
          var cartDrawer = document.getElementById("cart-drawer");
          if (cartDrawer) cartDrawer.hidden = false;
        }, 320);
      });
    }

    /* Wire product card clicks AND btn-add to open detail modal */
    document.addEventListener("click", function(e) {
      var isFavBtn = e.target.closest(".btn-fav");
      if (isFavBtn) return;

      /* btn-add or btn-add-oferta → intercept and open modal instead */
      var quickAddBtn = e.target.closest(".btn-add") || e.target.closest(".btn-add-oferta");
      if (quickAddBtn) {
        e.preventDefault();
        e.stopPropagation();
        var id = quickAddBtn.getAttribute("data-id");
        var item = id ? getItemById(id) : null;
        if (item) pdOpen(item);
        return;
      }

      /* Click anywhere on card body */
      var card = e.target.closest(".product-card") || e.target.closest(".oferta-card");
      if (!card) return;

      var addBtn = card.querySelector("[data-id]");
      if (!addBtn) return;
      var id = addBtn.getAttribute("data-id");
      var item = getItemById(id);
      if (!item) return;

      e.preventDefault();
      pdOpen(item);
    });

    /* Wire "Editar" buttons in cart if they get added */
    document.addEventListener("click", function(e) {
      var editBtn = e.target.closest("[data-edit-key]");
      if (!editBtn) return;
      var key = editBtn.getAttribute("data-edit-key");
      var cartItem = cart.find(function(c){ return c.key === key; });
      if (!cartItem) return;
      var item = getItemById(cartItem.id);
      if (!item) return;
      pdOpen(item, key);
    });

    /* Update cart badge in pd header */
    var origUpdate = updateCartUI;
    updateCartUI = function() {
      origUpdate.apply(this, arguments);
      var badge = document.getElementById("pd-cart-badge-hdr");
      if (badge) {
        var count = cart.reduce(function(s,c){ return s+c.qty; }, 0);
        badge.textContent = count;
        badge.hidden = count === 0;
      }
    };
  }

  /* ═══════════════════════════════════════════════════════
     BOOT
  ═══════════════════════════════════════════════════════ */
  function boot() {
    safe(patchMenuData,        "patchMenuData");
    safe(initProductDetail,    "initProductDetail");
    safe(initSplash,          "initSplash");
    safe(initNav,             "initNav");
    safe(initLang,            "initLang");
    safe(initCart,            "initCart");
    safe(initVariantModal,    "initVariantModal");
    safe(initCheckout,        "initCheckout");
    safe(initMenuTabs,        "initMenuTabs");
    safe(generateAllMenuPanels,"generateMenuPanels");
    safe(generateOffertasGrid, "generateOfertas");
    safe(initGallery,         "initGallery");
    safe(initReviews,         "initReviews");
    safe(initChatbot,         "initChatbot");
    safe(initCookieBanner,    "initCookieBanner");
    safe(initCounters,        "initCounters");
    safe(initHeroGlow,        "initHeroGlow");
    safe(initBottomNav,       "initBottomNav");
    safe(initAppDrawer,       "initAppDrawer");
    safe(initPhoneLogin,      "initPhoneLogin");
    safe(initSearch,          "initSearch");
    safe(initOrdersModal,     "initOrdersModal");
    safe(initFavsModal,       "initFavsModal");
    safe(initNotifModal,      "initNotifModal");
    safe(initSettingsModal,   "initSettingsModal");
    safe(initIdiomasModal,    "initIdiomasModal");
    safe(initKeyboard,        "initKeyboard");

    /* GSAP dependent */
    if (window.gsap && window.ScrollTrigger) {
      safe(initGSAPAnimations, "initGSAPAnimations");
    }
    safe(initReveals, "initReveals");

    safe(checkStripeReturn, "stripeReturn");

    /* Bind hardcoded kebab add buttons + fav buttons */
    $$(".btn-add").forEach(bindAddBtn);
    $$(".btn-fav").forEach(bindFavBtn);

    /* Apply saved language preference */
    try {
      var savedPrefs = JSON.parse(localStorage.getItem("sk_prefs") || "{}");
      if (savedPrefs.lang && savedPrefs.lang !== currentLang) applyLang(savedPrefs.lang);
    } catch (e) {}

    /* New features */
    safe(renderPointsDrawer,       "renderPointsDrawer");
    safe(updatePointsDisplay,      "updatePointsDisplay");
    safe(updateCartProgress,       "updateCartProgress");
    safe(renderCartSuggestions,    "renderCartSuggestions");
    safe(renderRecentlyViewed,     "renderRecentlyViewed");
    safe(bindProductViewTracking,  "bindProductViewTracking");
    safe(registerSW,               "registerSW");

    document.documentElement.classList.add("is-ready");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

})();
