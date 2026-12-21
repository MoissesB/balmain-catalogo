(function () {
  const STORAGE_KEY = "innova-boutique-order-v1";
  const MINIMUM_ORDER_UNITS = 50;
  const SPECIAL_ORDER_CODE = "DAN2026";
  const HERO_PROGRESS_KEY = "innova-boutique-hero-progress-v4";
  const LEGACY_HERO_PROGRESS_KEY = "innova-boutique-hero-progress-v3";
  const config = window.INNOVA_BOUTIQUE_CONFIG || { brands: {} };
  if (config.maintenanceMode) {
    document.documentElement.classList.add("maintenance-active");
    return;
  }
  const brandLabels = {
    "alfred-kerbs": "Alfred Kerbs",
    balmain: "Balmain Eyewear",
    silhouette: "Silhouette",
    jisco: "JISCO",
    akoni: "AKONI",
  };
  const translate = (value) => window.INNOVA_I18N?.t(value) || value;

  if ("scrollRestoration" in window.history) {
    window.history.scrollRestoration = "manual";
  }
  if (!window.location.hash) {
    window.history.replaceState(null, "", "#inicio");
  }
  if (window.location.hash === "#inicio") {
    window.requestAnimationFrame(() => window.scrollTo(0, 0));
  }

  document.querySelectorAll("[data-brand-link]").forEach((link) => {
    const brand = link.dataset.brandLink;
    link.href = config.brands?.[brand] || "#";
  });

  function brandDestination(brand, path = "") {
    const assetPath = /\.(?:avif|gif|jpe?g|png|svg|webp)(?:[?#]|$)/i.test(String(path));
    const base = assetPath ? (config.brandAssets?.[brand] || config.brands?.[brand]) : config.brands?.[brand];
    if (!base) return "#";
    const normalizedBase = new URL(base, window.location.href);
    normalizedBase.pathname = `${normalizedBase.pathname.replace(/\/+$/, "")}/`;
    return new URL(String(path).replace(/^\/+/, ""), normalizedBase).href;
  }

  function brandAssetDestination(brand, path = "") {
    const base = config.brandAssets?.[brand] || config.brands?.[brand];
    if (!base) return "#";
    const normalizedBase = new URL(base, window.location.href);
    normalizedBase.pathname = `${normalizedBase.pathname.replace(/\/+$/, "")}/`;
    return new URL(String(path).replace(/^\/+/, ""), normalizedBase).href;
  }

  function brandRouteDestination(brand, path = "") {
    if (["jisco", "akoni"].includes(brand)) {
      const route = String(path).replace(/^\/+/, "");
      return route ? `${brandDestination(brand)}#/${route}` : brandDestination(brand);
    }
    if (["alfred-kerbs", "silhouette"].includes(brand) && !config.local) {
      const base = brandDestination(brand);
      const route = String(path).replace(/^\/+/, "");
      return `${base.replace(/\/+$/, "/")}#/${route}`;
    }
    return brandDestination(brand, path);
  }

  document.querySelectorAll("[data-brand-route]").forEach((link) => {
    const [brand, ...pathParts] = link.dataset.brandRoute.split(":");
    link.href = brandRouteDestination(brand, pathParts.join(":"));
  });

  document.querySelectorAll("[data-brand-asset]").forEach((image) => {
    const [brand, ...pathParts] = image.dataset.brandAsset.split(":");
    image.src = brandAssetDestination(brand, pathParts.join(":"));
    image.addEventListener("error", () => {
      if (image.dataset.fallbackApplied) return;
      image.dataset.fallbackApplied = "true";
      image.src = brand === "akoni" ? "assets/akoni-hero.jpg" : brand === "jisco"
        ? brandAssetDestination("jisco", "assets/images/materiales/big/logo-jisco-2024.png")
        : brand === "silhouette"
        ? "assets/campaign-silhouette.webp"
        : brand === "balmain"
          ? "assets/campaign-balmain.webp"
          : "assets/alfred-kerbs.webp";
    }, { once: true });
  });

  const showcaseProducts = window.INNOVA_SHOWCASE_PRODUCTS?.brands || {};
  const escapeAttribute = (value) => escapeHtml(value).replaceAll("`", "&#96;");

  document.querySelectorAll("[data-product-carousel]").forEach((carousel) => {
    const brand = carousel.dataset.productCarousel;
    const products = showcaseProducts[brand] || [];
    const track = carousel.querySelector("[data-product-track]");
    const previous = carousel.querySelector("[data-product-prev]");
    const next = carousel.querySelector("[data-product-next]");
    const pageLabel = carousel.querySelector("[data-product-page]");
    let page = 0;

    if (!track || !products.length) return;
    track.innerHTML = products.map((product) => `
      <a class="product-preview" href="${escapeAttribute(brandRouteDestination(brand, product.path))}">
        <span class="product-preview-media${brand === "balmain" && product.collection === "FW26" ? " has-new-collection" : ""}">
          <img src="${escapeAttribute(product.portalImage || brandDestination(brand, product.image))}" alt="${escapeAttribute(`${product.name} · ${brandLabels[brand] || brand}`)}" loading="lazy">
          ${brand === "balmain" && product.collection === "FW26" ? '<span class="product-preview-new-collection">Collection Fall Winter 2026</span>' : ""}
          ${brand === "alfred-kerbs" && product.new ? '<em class="product-preview-new">Nuevo</em>' : ""}
        </span>
        <span class="product-preview-copy">
          <b>${escapeHtml(product.name)}</b>
          <small>${escapeHtml(product.meta || "")}</small>
        </span>
      </a>
    `).join("");

    const perPage = () => window.matchMedia("(max-width: 680px)").matches ? 1 : 3;
    const totalPages = () => Math.max(1, Math.ceil(products.length / perPage()));
    const update = (nextPage) => {
      page = Math.max(0, Math.min(totalPages() - 1, nextPage));
      track.style.transform = `translateX(-${page * 100}%)`;
      if (pageLabel) pageLabel.textContent = `${String(page + 1).padStart(2, "0")} / ${String(totalPages()).padStart(2, "0")}`;
      previous?.toggleAttribute("disabled", page === 0);
      next?.toggleAttribute("disabled", page === totalPages() - 1);
    };
    previous?.addEventListener("click", () => update(page - 1));
    next?.addEventListener("click", () => update(page + 1));
    window.addEventListener("resize", () => update(Math.min(page, totalPages() - 1)), { passive: true });
    track.querySelectorAll("img").forEach((image) => {
      image.addEventListener("error", () => {
        image.src = brand === "akoni" ? "assets/akoni-hero.jpg" : brand === "jisco"
          ? brandAssetDestination("jisco", "assets/images/materiales/big/logo-jisco-2024.png")
          : brand === "silhouette"
          ? "assets/campaign-silhouette.webp"
          : brand === "balmain"
            ? "assets/campaign-balmain.webp"
            : "assets/alfred-kerbs.webp";
      }, { once: true });
    });
    update(0);
  });

  const heroFilm = document.querySelector("[data-hero-film]");
  const heroVideos = heroFilm ? [...heroFilm.querySelectorAll("[data-hero-video]")] : [];
  const heroSwitches = heroFilm ? [...heroFilm.querySelectorAll("[data-hero-switch]")] : [];
  const heroReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const HERO_SEGMENT_SECONDS = 5;
  const HERO_DWELL_MS = HERO_SEGMENT_SECONDS * 1000;
  let heroFilmIndex = 0;
  const heroFilmOffsets = (() => {
    try {
      const stored = JSON.parse(window.sessionStorage.getItem(HERO_PROGRESS_KEY) || "null")
        || JSON.parse(window.sessionStorage.getItem(LEGACY_HERO_PROGRESS_KEY) || "{}");
      const legacyBrands = ["alfred-kerbs", "balmain", "silhouette", "jisco", "akoni"];
      return heroVideos.map((video) => {
        const brand = video.dataset.heroVideo;
        const offset = Array.isArray(stored) ? stored[legacyBrands.indexOf(brand)] : stored[brand];
        return Math.max(0, Number(offset) || 0);
      });
    } catch {
      return heroVideos.map(() => 0);
    }
  })();
  let heroFilmTimer = 0;
  let heroFilmVisible = true;
  let heroFilmRequest = 0;
  let heroFilmReady = false;

  function prepareHeroVideo(video, seconds, onReady) {
    if (video.readyState > 0) {
      onReady(seconds);
    } else {
      let settled = false;
      const finish = () => { if (!settled) { settled = true; onReady(seconds); } };
      video.addEventListener("loadedmetadata", finish, { once: true });
      video.addEventListener("error", finish, { once: true });
      window.setTimeout(finish, 4000);
    }
  }

  function scheduleHeroFilm() {
    window.clearTimeout(heroFilmTimer);
    if (!heroFilmVisible || heroReducedMotion.matches || heroVideos.length < 2 || document.hidden) return;
    heroFilmTimer = window.setTimeout(() => {
      heroVideos[heroFilmIndex]?.pause();
      heroFilmOffsets[heroFilmIndex] += HERO_SEGMENT_SECONDS;
      window.sessionStorage.setItem(HERO_PROGRESS_KEY, JSON.stringify(Object.fromEntries(
        heroVideos.map((video, index) => [video.dataset.heroVideo, heroFilmOffsets[index]])
      )));
      const nextIndex = (heroFilmIndex + 1) % heroVideos.length;
      showHeroFilm(nextIndex);
    }, HERO_DWELL_MS);
  }

  function showHeroFilm(nextIndex) {
    if (!heroVideos.length) return;
    const requestedIndex = (nextIndex + heroVideos.length) % heroVideos.length;
    const requestedOffset = heroFilmOffsets[requestedIndex];
    const request = ++heroFilmRequest;
    const activeVideo = heroVideos[requestedIndex];
    const activeBrand = activeVideo.dataset.heroVideo;

    prepareHeroVideo(activeVideo, requestedOffset, (segmentStart) => {
      if (request !== heroFilmRequest) return;
      const duration = Number.isFinite(activeVideo.duration) && activeVideo.duration > 0
        ? activeVideo.duration
        : 0;
      const playbackStart = duration ? segmentStart % duration : 0;
      let playbackStarted = false;
      let seekFallback = 0;

      const startPlayback = () => {
        if (playbackStarted || request !== heroFilmRequest) return;
        playbackStarted = true;
        window.clearTimeout(seekFallback);
        heroFilmIndex = requestedIndex;
        heroFilmReady = true;
        heroFilm.dataset.activeBrand = activeBrand;
        heroFilm.dataset.segmentStart = String(playbackStart);

        heroVideos.forEach((video, index) => {
          const active = index === heroFilmIndex;
          video.classList.toggle("is-active", active);
          video.dataset.segmentStart = active ? String(playbackStart) : "";
          if (active) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        });

        heroSwitches.forEach((link) => {
          const active = link.dataset.heroSwitch === activeBrand;
          link.classList.toggle("is-active", active);
          if (active) {
            link.setAttribute("aria-current", "true");
          } else {
            link.removeAttribute("aria-current");
          }
        });
        scheduleHeroFilm();
      };

      if (Math.abs(activeVideo.currentTime - playbackStart) <= 0.25) {
        startPlayback();
        return;
      }

      activeVideo.addEventListener("seeked", startPlayback, { once: true });
      try {
        activeVideo.currentTime = playbackStart;
        seekFallback = window.setTimeout(startPlayback, 1500);
      } catch {
        startPlayback();
      }
    });
  }

  if (heroFilm && "IntersectionObserver" in window) {
    const heroObserver = new IntersectionObserver(([entry]) => {
      heroFilmVisible = entry.isIntersecting;
      if (heroFilmVisible) {
        if (heroFilmReady) {
          heroVideos[heroFilmIndex]?.play().catch(() => {});
          scheduleHeroFilm();
        }
      } else {
        window.clearTimeout(heroFilmTimer);
        heroVideos.forEach((video) => video.pause());
      }
    }, { threshold: .08 });
    heroObserver.observe(heroFilm);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      window.clearTimeout(heroFilmTimer);
      heroVideos.forEach((video) => video.pause());
    } else if (heroFilmVisible && heroFilmReady) {
      heroVideos[heroFilmIndex]?.play().catch(() => {});
      scheduleHeroFilm();
    }
  });

  showHeroFilm(0);

  document.querySelectorAll(".product-preview-media").forEach((media) => {
    media.addEventListener("pointermove", (event) => {
      const bounds = media.getBoundingClientRect();
      media.style.setProperty("--zoom-x", `${((event.clientX - bounds.left) / bounds.width) * 100}%`);
      media.style.setProperty("--zoom-y", `${((event.clientY - bounds.top) / bounds.height) * 100}%`);
    });
    media.addEventListener("pointerleave", () => {
      media.style.setProperty("--zoom-x", "50%");
      media.style.setProperty("--zoom-y", "50%");
    });

    // En mÃ³vil la imagen se amplÃ­a con un gesto de pinza, siempre recortada
    // dentro de su propio recuadro. Escritorio conserva el zoom editorial.
    let touchScale = 1;
    let touchStartDistance = 0;
    let touchStartScale = 1;
    let pinching = false;
    const image = media.querySelector("img");
    const distance = (touches) => Math.hypot(
      touches[0].clientX - touches[1].clientX,
      touches[0].clientY - touches[1].clientY,
    );
    const applyTouchScale = () => {
      media.style.setProperty("--touch-scale", String(touchScale));
      media.classList.toggle("is-touch-zoomed", touchScale > 1.01);
    };
    media.addEventListener("touchstart", (event) => {
      if (!window.matchMedia("(max-width: 680px)").matches || event.touches.length !== 2) return;
      pinching = true;
      touchStartDistance = distance(event.touches);
      touchStartScale = touchScale;
    }, { passive: true });
    media.addEventListener("touchmove", (event) => {
      if (!pinching || event.touches.length !== 2) return;
      event.preventDefault();
      touchScale = Math.max(1, Math.min(2.35, touchStartScale * (distance(event.touches) / touchStartDistance)));
      applyTouchScale();
    }, { passive: false });
    media.addEventListener("touchend", (event) => {
      if (event.touches.length < 2) pinching = false;
      if (touchScale < 1.06) {
        touchScale = 1;
        applyTouchScale();
      }
    }, { passive: true });
    image?.addEventListener("dblclick", (event) => {
      if (!window.matchMedia("(max-width: 680px)").matches) return;
      event.preventDefault();
      touchScale = touchScale > 1 ? 1 : 1.7;
      applyTouchScale();
    });
    media.closest("a")?.addEventListener("click", (event) => {
      if (pinching || (window.matchMedia("(max-width: 680px)").matches && touchScale > 1.01)) event.preventDefault();
    });
  });

  const track = document.querySelector("[data-brand-track]");
  const cards = track ? [...track.children] : [];
  let carouselIndex = 0;

  function updateCarousel(nextIndex) {
    if (!track || !cards.length) return;
    carouselIndex = (nextIndex + cards.length) % cards.length;
    track.style.transform = `translateX(-${carouselIndex * 100}%)`;
    const current = document.querySelector("[data-carousel-current]");
    if (current) current.textContent = String(carouselIndex + 1).padStart(2, "0");
  }

  document.querySelector("[data-carousel-prev]")?.addEventListener("click", () => updateCarousel(carouselIndex - 1));
  document.querySelector("[data-carousel-next]")?.addEventListener("click", () => updateCarousel(carouselIndex + 1));

  const globalHeader = document.querySelector("[data-global-header]");
  const globalMenuToggle = document.querySelector("[data-global-menu-toggle]");
  const globalMegaToggle = document.querySelector(".global-mega-toggle");
  globalMenuToggle?.addEventListener("click", () => {
    const open = globalHeader?.classList.toggle("is-menu-open");
    globalMenuToggle.textContent = open ? "Cerrar" : "Menú";
  });
  globalMegaToggle?.addEventListener("click", () => {
    const open = globalHeader?.classList.toggle("is-mega-open");
    globalMegaToggle.setAttribute("aria-expanded", String(Boolean(open)));
  });

  const globalMega = document.querySelector("[data-global-mega]");
  const megaBrandGroups = [...document.querySelectorAll("[data-mega-brand]")];
  const megaImages = [...document.querySelectorAll("[data-mega-image]")];
  const megaBrands = megaImages.map((image) => image.dataset.megaImage).filter(Boolean);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let megaBrandIndex = 0;
  let megaVisualTimer = 0;

  function showMegaBrand(brand) {
    const nextIndex = megaBrands.indexOf(brand);
    if (nextIndex >= 0) megaBrandIndex = nextIndex;
    megaImages.forEach((image) => {
      image.classList.toggle("is-active", image.dataset.megaImage === brand);
    });
  }

  function startMegaVisualRotation() {
    window.clearInterval(megaVisualTimer);
    if (reduceMotion || megaBrands.length < 2) return;
    megaVisualTimer = window.setInterval(() => {
      megaBrandIndex = (megaBrandIndex + 1) % megaBrands.length;
      showMegaBrand(megaBrands[megaBrandIndex]);
    }, 3800);
  }

  megaBrandGroups.forEach((group) => {
    const brand = group.dataset.megaBrand;
    group.addEventListener("pointerenter", () => {
      window.clearInterval(megaVisualTimer);
      showMegaBrand(brand);
    });
    group.addEventListener("focusin", () => {
      window.clearInterval(megaVisualTimer);
      showMegaBrand(brand);
    });
  });
  globalMega?.addEventListener("pointerleave", startMegaVisualRotation);
  globalMega?.addEventListener("focusout", (event) => {
    if (!globalMega.contains(event.relatedTarget)) startMegaVisualRotation();
  });
  startMegaVisualRotation();

  const focusTrack = document.querySelector("[data-focus-track]");
  const focusCards = [...document.querySelectorAll("[data-focus-card]")];
  let selectedFocusCard = focusCards.find((card) => card.classList.contains("is-active")) || focusCards[0];

  function showFocusCard(card) {
    if (!card) return;
    focusCards.forEach((item) => {
      item.classList.toggle("is-active", item === card);
    });
  }

  focusCards.forEach((card) => {
    card.addEventListener("pointerenter", () => showFocusCard(card));
    card.addEventListener("focus", () => showFocusCard(card));
    card.addEventListener("click", () => {
      selectedFocusCard = card;
      showFocusCard(card);
    });
  });
  focusTrack?.addEventListener("pointerleave", () => showFocusCard(selectedFocusCard));

  function blankOrder() {
    return {
      items: [],
      specialCode: "",
      client: {
        name: "",
        company: "",
        optical: "",
        email: "",
        phone: "",
        city: "",
        country: "",
        notes: "",
      },
    };
  }

  function readOrder() {
    try {
      const parsed = window.INNOVA_ORDER_STORE.read();
      return parsed && Array.isArray(parsed.items)
        ? { ...blankOrder(), ...parsed, client: { ...blankOrder().client, ...(parsed.client || {}) } }
        : blankOrder();
    } catch {
      return blankOrder();
    }
  }

  let order = readOrder();
  const specialOrderEnabled = () => String(order.specialCode || "").trim().toUpperCase() === SPECIAL_ORDER_CODE;
  const shell = document.querySelector("[data-order-shell]");
  const itemsRoot = document.querySelector("[data-order-items]");
  const status = document.querySelector("[data-order-status]");
  let codeFeedback = "";

  function saveOrder() {
    renderOrder();
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[character]);
  }

  function groupItemsByBrand(items) {
    return items.reduce((groups, item) => {
      const brand = item.brand || "other";
      if (!groups[brand]) groups[brand] = [];
      groups[brand].push(item);
      return groups;
    }, {});
  }

  function brandTotals() {
    return Object.fromEntries(Object.entries(groupItemsByBrand(order.items)).map(([brand, items]) => [
      brand,
      items.reduce((total, item) => total + Number(item.quantity || 0), 0),
    ]));
  }

  function orderMinimumStatus() {
    const total = order.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    const missing = Math.max(0, MINIMUM_ORDER_UNITS - total);
    return { total, missing, complete: specialOrderEnabled() || missing === 0 };
  }

  function resolveOrderItemImage(item) {
    if (!item.image) return "";
    try {
      const brandBase = config.brandAssets?.[item.brand]
        || config.brands?.[item.brand]
        || window.location.origin;
      const resolved = new URL(item.image, new URL(brandBase, window.location.origin));
      const catalogIndex = resolved.pathname.indexOf("/catalog/");
      if (catalogIndex >= 0 && !resolved.pathname.startsWith("/pdf-assets/")) {
        if (item.brand === "alfred-kerbs") {
          return new URL(`/pdf-assets/alfred${resolved.pathname.slice(catalogIndex)}`, window.location.origin).href;
        }
        if (item.brand === "silhouette") {
          return new URL(`/pdf-assets/silhouette${resolved.pathname.slice(catalogIndex)}`, window.location.origin).href;
        }
      }
      return resolved.href;
    } catch {
      return item.image;
    }
  }

  function clientValidationErrors() {
    const errors = {};
    const requiredFields = ["name", "company", "optical", "city", "country"];
    requiredFields.forEach((key) => {
      if (!order.client[key].trim()) errors[key] = "Este campo es obligatorio.";
    });

    if (!order.client.email.trim()) {
      errors.email = "El correo profesional es obligatorio.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(order.client.email.trim())) {
      errors.email = "Usa un correo completo, por ejemplo nombre@empresa.com.";
    }

    if (!order.client.phone.trim()) {
      errors.phone = "El teléfono es obligatorio.";
    } else if (!/^\+\d[\d\s().-]{6,}$/.test(order.client.phone.trim())) {
      errors.phone = "Incluye +, el código del país y al menos 7 dígitos.";
    }
    return errors;
  }

  function validateClient() {
    return Object.keys(clientValidationErrors()).length === 0;
  }

  function clientIssueSummary(errors) {
    const labels = {
      name: "nombre y apellido",
      company: "empresa",
      optical: "nombre de la óptica",
      email: "correo profesional",
      phone: "teléfono",
      city: "ciudad",
      country: "país",
    };
    return Object.keys(errors).map((key) => labels[key]).join(", ");
  }

  function orderBrandSummary(brand, total, special) {
    const progress = orderMinimumStatus();
    return {
      count: `${total} ${total === 1 ? "pieza" : "piezas"}`,
      complete: progress.complete,
      percent: special ? 100 : Math.min(100, progress.total / MINIMUM_ORDER_UNITS * 100),
      note: special ? "Pedido especial · sujeto a confirmación" : "Se suma al mínimo global del pedido.",
    };
  }

  async function mutateSignedSelection(change, preserveItems = true) {
    const api=window.INNOVA_VERIFIED_ACCESS;
    if(!api?.identity() || api.identity().registrationRequired){api?.open();return false;}
    const account=api.identity();
    try { await api.validateSession(); if(api.identity()!==account)return false; order=window.INNOVA_ORDER_STORE.update(change);renderOrder(preserveItems);return true; }
    catch { if(status)status.textContent='Inicia sesión para modificar tu selección.';api.open();return false; }
  }
  window.addEventListener('innova-verified:changed',()=>{order=readOrder();renderOrder();});
  window.addEventListener('innova-verified:ready',()=>{order=readOrder();renderOrder();});
  window.addEventListener('innova-order:changed',()=>{order=readOrder();renderOrder(Boolean(document.activeElement?.matches('[data-order-quantity]')));});
  function renderOrder(preserveItems = false) {
    const special = specialOrderEnabled();
    const totalUnits = order.items.reduce((total, item) => total + Number(item.quantity || 0), 0);
    const totals = brandTotals();
    const completedBrands = Object.values(totals).filter(total => total > 0).length;
    document.querySelectorAll("[data-order-count]").forEach((node) => { node.textContent = String(totalUnits); });
    const units = document.querySelector("[data-order-units]");
    const brands = document.querySelector("[data-order-brands]");
    const brandsLabel = document.querySelector("[data-order-brands-label]");
    if (units) units.textContent = String(totalUnits);
    if (brands) brands.textContent = String(completedBrands);
    if (brandsLabel) brandsLabel.textContent = completedBrands === 1 ? "marca incluida" : "marcas incluidas";
    const progress = orderMinimumStatus();
    const verifiedIdentity=window.INNOVA_VERIFIED_ACCESS?.identity();
    const verifiedRequired=true;
    const clientErrors = verifiedIdentity ? (verifiedIdentity.registrationRequired ? {name:'Completa el registro de Mi cuenta.'} : {}) : verifiedRequired ? {name:'Inicia sesión en Mi cuenta para descargar tu PDF.'} : clientValidationErrors();
    document.querySelector('.order-client')?.toggleAttribute('hidden',verifiedRequired||Boolean(verifiedIdentity));
    const ready = order.items.length > 0 && progress.complete && Object.keys(clientErrors).length === 0;
    document.querySelector("[data-order-pdf]")?.toggleAttribute(
      "disabled",
      !ready,
    );
    const contactLink = document.querySelector("[data-order-contact]");
    if (contactLink) {
      contactLink.hidden = !ready;
      const subject = special ? `Pedido especial Innova · ${SPECIAL_ORDER_CODE}` : "Pedido profesional Innova Boutique";
      const message = `${special ? `Código: ${SPECIAL_ORDER_CODE}\n` : ""}Adjunto el PDF de mi selección para revisión comercial.\n\nDisponibilidad y condiciones sujetas a confirmación de Innova.`;
      contactLink.href = `mailto:info@innova-eyewear.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    }
    if (status) {
      const blockers = [];
      if (!order.items.length) {
        blockers.push("Añade productos a la selección.");
      } else if (!progress.complete) {
        blockers.push(`Completa ${MINIMUM_ORDER_UNITS} piezas en total.`);
      }
      if (Object.keys(clientErrors).length) {
        blockers.push(`Revisa: ${clientIssueSummary(clientErrors)}.`);
      }
      status.textContent = ready ? (special ? "Código aplicado. Pedido de cualquier cantidad listo para preparar y consultar con Innova." : "Pedido completo y listo para preparar.") : `No se puede descargar todavía. ${blockers.join(" ")}`;
      status.classList.toggle("is-ready", ready);
    }
    document.querySelectorAll("[data-client]").forEach((field) => {
      const key = field.dataset.client;
      if (document.activeElement !== field) field.value = order.client[key] || "";
      const message = clientErrors[key] || "";
      field.toggleAttribute("aria-invalid", Boolean(message));
      field.closest("label")?.classList.toggle("has-error", Boolean(message));
      const error = document.querySelector(`[data-client-error="${key}"]`);
      if (error) error.textContent = message;
    });
    const codeStatus = document.querySelector("[data-order-code-status]");
    if (codeStatus) codeStatus.textContent = special ? "Código aplicado: puedes descargar el PDF con cualquier cantidad. Pedido sujeto a confirmación de Innova." : codeFeedback || "Con un código autorizado puedes preparar un pedido de cualquier cantidad. Sujeto a confirmación comercial.";
    const codeInput = document.querySelector("[data-order-code]");
    const applyCode = document.querySelector("[data-order-code-apply]");
    const removeCode = document.querySelector("[data-order-code-remove]");
    if (codeInput) {
      codeInput.readOnly = special;
      codeInput.toggleAttribute("aria-invalid", Boolean(codeFeedback));
    }
    if (applyCode) {
      applyCode.hidden = special;
      applyCode.disabled = !special && !codeInput?.value.trim();
    }
    if (removeCode) removeCode.hidden = !special;
    const minimumNote = document.querySelector("[data-order-minimum]");
    if (minimumNote) {
      minimumNote.textContent = special ? "Pedido especial: sin mínimo de piezas. Disponibilidad y condiciones sujetas a confirmación comercial." : progress.complete
        ? `Mínimo global completado: ${progress.total} piezas`
        : `Mínimo global: ${progress.total}/${MINIMUM_ORDER_UNITS} piezas`;
      minimumNote.classList.toggle("is-complete", order.items.length > 0 && progress.complete);
    }

    if (!itemsRoot) return;
    if(verifiedRequired&&(!verifiedIdentity||verifiedIdentity.registrationRequired)){itemsRoot.replaceChildren();const message=document.createElement("p");message.textContent="Inicia sesión para ver y modificar tu selección.";const button=document.createElement("button");button.type="button";button.textContent="Crear cuenta / Iniciar sesión";button.onclick=()=>window.INNOVA_VERIFIED_ACCESS?.open();itemsRoot.append(message,button);document.querySelectorAll("[data-order-count]").forEach(node=>node.textContent="0");if(units)units.textContent="0";if(brands)brands.textContent="0";if(status)status.textContent="Inicia sesión para continuar con tu selección.";return;}
    if (preserveItems) {
      itemsRoot.querySelectorAll("[data-order-brand]").forEach((group) => {
        const summary = orderBrandSummary(group.dataset.orderBrand, totals[group.dataset.orderBrand] || 0, special);
        group.querySelector("h3 span").textContent = summary.count;
        group.querySelector(".brand-minimum").classList.toggle("is-complete", summary.complete);
        group.querySelector(".brand-minimum i").style.width = `${summary.percent}%`;
        group.querySelector(".brand-minimum small").textContent = summary.note;
      });
      return;
    }
    if (!order.items.length) {
      itemsRoot.innerHTML = `
        <div class="empty-order">
          <span>SELECCIÓN PROFESIONAL</span>
          <h3>Tu pedido multimarcas comienza en cada catálogo.</h3>
          <p>Entra en Alfred Kerbs, Balmain, Silhouette, JISCO o Akoni y añade las referencias que quieras revisar con Innova.</p>
          <a href="#marcas" data-order-close>Explorar marcas →</a>
        </div>`;
      return;
    }

    itemsRoot.innerHTML = Object.entries(groupItemsByBrand(order.items)).map(([brand, items]) => {
      const summary = orderBrandSummary(brand, totals[brand], special);
      return `
      <section class="order-brand-group" data-order-brand="${escapeHtml(brand)}">
        <h3>${escapeHtml(brandLabels[brand] || brand)} <span>${summary.count}</span></h3>
        <div class="brand-minimum ${summary.complete ? "is-complete" : ""}">
          <span><i style="width:${summary.percent}%"></i></span>
          <small>${summary.note}</small>
        </div>
        ${items.map((item) => `
          <article>
            ${item.image ? `<img src="${escapeHtml(resolveOrderItemImage(item))}" alt="">` : `<div class="order-placeholder">${escapeHtml((brandLabels[item.brand] || item.brand).slice(0, 2))}</div>`}
            <div data-no-translate translate="no"><b>${escapeHtml(item.name || item.model)}</b><span>${escapeHtml(item.sku || "")}${item.color ? ` · ${escapeHtml(item.color)}` : ""}</span></div>
            <label><span>Cantidad</span><input type="number" min="1" max="999" step="1" value="${Number(item.quantity) || 1}" data-order-quantity="${escapeHtml(item.key)}"></label>
            <button type="button" data-order-remove="${escapeHtml(item.key)}" aria-label="Quitar ${escapeHtml(item.name || item.model)}">×</button>
          </article>`).join("")}
      </section>`; }).join("");

    itemsRoot.querySelectorAll("[data-order-quantity]").forEach((input) => {
      const persistQuantity = async () => {
        if (input.value === "") return;
        const item = order.items.find((entry) => entry.key === input.dataset.orderQuantity);
        if (!item) return;
        const value = Math.max(1, Math.min(999, Math.trunc(Number(input.value)) || 1));
        await mutateSignedSelection(current => {
          const entry = current.items.find(entry => entry.key === input.dataset.orderQuantity);
          if (entry) entry.quantity = value;
        });
      };
      input.addEventListener("input", persistQuantity);
      input.addEventListener("change", async () => {
        await persistQuantity();
        saveOrder();
      });
    });
    itemsRoot.querySelectorAll("[data-order-remove]").forEach((button) => {
      button.addEventListener("click", async () => {
        await mutateSignedSelection(current => {
          current.items = current.items.filter(item => item.key !== button.dataset.orderRemove);
        }, false);
        saveOrder();
      });
    });
  }

  function setDrawer(open) {
    if (!shell) return;
    if (open) {
      order = readOrder();
      renderOrder();
    }
    shell.hidden = !open;
    document.body.classList.toggle("order-open", open);
    if (open) shell.querySelector("[data-order-close]")?.focus();
    if (!open && new URLSearchParams(location.search).has("embeddedOrder") && window.parent !== window) {
      window.parent.postMessage({ type: "innova-boutique:close-order" }, location.origin);
    }
  }

  const chatPanel = document.querySelector("[data-chat-panel]");
  const chatToggle = document.querySelector("[data-chat-toggle]");

  function setChat(open) {
    if (!chatPanel || !chatToggle) return;
    chatPanel.hidden = !open;
    chatToggle.setAttribute("aria-expanded", String(open));
  }

  chatToggle?.addEventListener("click", () => setChat(chatPanel?.hidden !== false));
  document.querySelector("[data-chat-close]")?.addEventListener("click", () => setChat(false));
  document.querySelector("[data-chat-order]")?.addEventListener("click", () => {
    setChat(false);
    setDrawer(true);
  });

  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-order-open]")) setDrawer(true);
    if (event.target.closest("[data-order-close]")) setDrawer(false);
  });

  document.querySelectorAll("[data-client]").forEach((field) => {
    const key = field.dataset.client;
    field.value = order.client[key] || "";
    field.addEventListener("input", () => {
      order = window.INNOVA_ORDER_STORE.update(current => { current.client[key] = field.value; });
      renderOrder();
    });
  });
  const specialCodeField = document.querySelector("[data-order-code]");
  if (specialCodeField) {
    specialCodeField.value = specialOrderEnabled() ? SPECIAL_ORDER_CODE : "";
    specialCodeField.addEventListener("input", () => {
      codeFeedback = "";
      document.querySelector("[data-order-code-status]").textContent = "Pulsa Aplicar para activar el código.";
      specialCodeField.removeAttribute("aria-invalid");
      document.querySelector("[data-order-code-apply]").disabled = !specialCodeField.value.trim();
    });
    const applySpecialCode = () => {
      if (specialCodeField.value.trim().toUpperCase() !== SPECIAL_ORDER_CODE) {
        codeFeedback = "Código no reconocido. Se mantiene el mínimo global de 50 piezas.";
        renderOrder();
        return;
      }
      order = window.INNOVA_ORDER_STORE.update(current => { current.specialCode = SPECIAL_ORDER_CODE; });
      specialCodeField.value = SPECIAL_ORDER_CODE;
      codeFeedback = "";
      saveOrder();
    };
    document.querySelector("[data-order-code-apply]")?.addEventListener("click", applySpecialCode);
    specialCodeField.addEventListener("keydown", (event) => {
      if (event.key === "Enter") { event.preventDefault(); applySpecialCode(); }
    });
    document.querySelector("[data-order-code-remove]")?.addEventListener("click", () => {
      order = window.INNOVA_ORDER_STORE.update(current => { current.specialCode = ""; });
      specialCodeField.value = "";
      codeFeedback = "";
      saveOrder();
      specialCodeField.focus();
    });
  }

  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    order = readOrder();
    if (specialCodeField) specialCodeField.value = specialOrderEnabled() ? SPECIAL_ORDER_CODE : "";
    codeFeedback = "";
    renderOrder();
  });

  window.addEventListener("message", (event) => {
    if (!["innova-boutique:add-item", "innova-boutique:replace-brand"].includes(event.data?.type)) return;
    if(window.INNOVA_VERIFIED_CONFIG?.enabled || window.INNOVA_CUSTOMER_ACCOUNT_DISABLED)return;
    const allowed = new Set(config.allowedOrigins || [window.location.origin]);
    if (!allowed.has(event.origin)) return;
    if (event.data.type === "innova-boutique:replace-brand") {
      const brand = String(event.data.brand || "");
      if (!brand) return;
      order = window.INNOVA_ORDER_STORE.snapshot(brand, event.data.items, event.data.client);
    } else {
      if (!event.data.item?.brand) return;
      order = window.INNOVA_ORDER_STORE.add(event.data.item);
    }
    renderOrder();
  });

  async function downloadPdf() {
    const pdfOrder = JSON.parse(JSON.stringify(order));
    if (!pdfOrder.items.length) return;
    const progress = orderMinimumStatus();
    const pdfSpecialOrder = String(pdfOrder.specialCode || "").trim().toUpperCase() === SPECIAL_ORDER_CODE;
    if (!progress.complete) {
      status.textContent = `Completa ${MINIMUM_ORDER_UNITS} piezas en total.`;
      return;
    }
    const verifiedIdentity=window.INNOVA_VERIFIED_ACCESS?.identity();
    if(window.INNOVA_VERIFIED_CONFIG?.enabled&&!verifiedIdentity){status.textContent='Inicia sesión en Mi cuenta para descargar tu PDF.';window.INNOVA_VERIFIED_ACCESS?.open();return;}
    if (verifiedIdentity?.registrationRequired || (!verifiedIdentity && !validateClient())) {
      status.textContent = `No se puede descargar todavía. Revisa: ${clientIssueSummary(clientValidationErrors())}.`;
      return;
    }
    status.textContent = "Preparando PDF…";
    try {
      // Fetch account fields only after this explicit download click, into this PDF only.
      if(verifiedIdentity)pdfOrder.client=await window.INNOVA_VERIFIED_ACCESS.ownPdfClient();
      if (!window.PDFLib) throw new Error("PDF library unavailable");
      const customerOwner = window.INNOVA_CUSTOMER_OWNER?.() || null;
      const { PDFDocument, StandardFonts, rgb } = window.PDFLib;
      const pdfDocument = await PDFDocument.create();
      const regular = await pdfDocument.embedFont(StandardFonts.Helvetica);
      const bold = await pdfDocument.embedFont(StandardFonts.HelveticaBold);
      const editorial = await pdfDocument.embedFont(StandardFonts.TimesRoman);
      const pageSize = [595.28, 841.89];
      const margin = 42;
      const black = rgb(0.08, 0.075, 0.075);
      const gray = rgb(0.43, 0.41, 0.4);
      const line = rgb(0.86, 0.85, 0.84);
      const pale = rgb(0.965, 0.968, 0.97);
      const white = rgb(1, 1, 1);
      const embeddedImages = new Map();

      function pdfText(value) {
        return String(value || "")
          .replace(/[–—]/g, "-")
          .replace(/[‘’]/g, "'")
          .replace(/[“”]/g, '"')
          .replace(/…/g, "...")
          .replace(/[^\x20-\x7E\xA0-\xFF]/g, " ");
      }

      async function embedImageFromUrl(source) {
        if (!source) return null;
        const absoluteUrl = new URL(source, window.location.href).href;
        if (embeddedImages.has(absoluteUrl)) return embeddedImages.get(absoluteUrl);
        const pending = (async () => {
          try {
            const response = await fetch(absoluteUrl, { cache: "force-cache", mode: "cors" });
            if (!response.ok) return null;
            const blob = await response.blob();
            const type = blob.type.toLowerCase();
            if (type.includes("png")) {
              return pdfDocument.embedPng(new Uint8Array(await blob.arrayBuffer()));
            }
            if (type.includes("jpeg") || type.includes("jpg")) {
              return pdfDocument.embedJpg(new Uint8Array(await blob.arrayBuffer()));
            }
            const bitmap = await createImageBitmap(blob);
            const canvas = document.createElement("canvas");
            canvas.width = bitmap.width;
            canvas.height = bitmap.height;
            const context = canvas.getContext("2d");
            context.fillStyle = "#ffffff";
            context.fillRect(0, 0, canvas.width, canvas.height);
            context.drawImage(bitmap, 0, 0);
            bitmap.close();
            const jpegBlob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
            return jpegBlob
              ? pdfDocument.embedJpg(new Uint8Array(await jpegBlob.arrayBuffer()))
              : null;
          } catch (error) {
            console.warn("PDF image omitted", absoluteUrl, error);
            return null;
          }
        })();
        embeddedImages.set(absoluteUrl, pending);
        return pending;
      }

      function drawContained(targetPage, image, x, bottom, width, height) {
        if (!image) return;
        const scale = Math.min(width / image.width, height / image.height);
        const imageWidth = image.width * scale;
        const imageHeight = image.height * scale;
        targetPage.drawImage(image, {
          x: x + (width - imageWidth) / 2,
          y: bottom + (height - imageHeight) / 2,
          width: imageWidth,
          height: imageHeight,
        });
      }

      function wrap(value, font, size, maxWidth) {
        const words = pdfText(value).split(/\s+/).filter(Boolean);
        const lines = [];
        let current = "";
        words.forEach((word) => {
          const candidate = current ? `${current} ${word}` : word;
          if (font.widthOfTextAtSize(candidate, size) <= maxWidth || !current) {
            current = candidate;
          } else {
            lines.push(current);
            current = word;
          }
        });
        if (current) lines.push(current);
        return lines;
      }

      const innovaLogo = await embedImageFromUrl("assets/innova-logo.png");
      const brandLogoSources = {
        akoni: "assets/logos/akoni-official-white.png",
        "alfred-kerbs": "assets/alfred-kerbs-logo.png",
        balmain: "assets/balmain-logo-transparent.png",
        silhouette: "assets/logos/silhouette-on-light.png",
        jisco: "assets/jisco-logo-original.png",
      };
      const brandLogos = {};
      for (const [brand, source] of Object.entries(brandLogoSources)) {
        brandLogos[brand] = await embedImageFromUrl(source);
      }

      // Optical sizing uses the visible artwork and main wordmark, rather than
      // equal canvas widths. Original files and their aspect ratios stay intact.
      const brandLogoMetrics = {
        akoni: { bounds: [228, 39, 3314, 1003], cap: 964, height: 10, dark: true },
        "alfred-kerbs": { bounds: [0, 0, 1200, 118], cap: 118, height: 8 },
        balmain: { bounds: [0, 1, 738, 216], cap: 108, height: 10 },
        silhouette: { bounds: [0, 0, 1000, 281], cap: 281, height: 18 },
        jisco: { bounds: [10, 35, 965, 649], cap: 213, height: 10 },
      };

      function brandLogoSize(brand) {
        const metrics = brandLogoMetrics[brand];
        if (!brandLogos[brand] || !metrics) {
          const label = pdfText((brandLabels[brand] || brand).toUpperCase());
          return { width: bold.widthOfTextAtSize(label, 8), height: 10, label };
        }
        const [left, top, right, bottom] = metrics.bounds;
        const scale = metrics.height / metrics.cap;
        return { width: (right - left) * scale + (metrics.dark ? 16 : 0),
          height: (bottom - top) * scale + (metrics.dark ? 12 : 0), scale, metrics };
      }

      function drawBrandLogo(brand, x, bottom, width, height) {
        const size = brandLogoSize(brand);
        const fit = Math.min(1, width / size.width, height / size.height);
        const left = x + (width - size.width * fit) / 2;
        const base = bottom + (height - size.height * fit) / 2;
        if (size.label) {
          drawText(size.label, left, base + 1 * fit, 8 * fit, bold, black);
          return;
        }
        const { metrics } = size;
        if (metrics.dark) page.drawRectangle({ x: left, y: base,
          width: size.width * fit, height: size.height * fit, color: black });
        const image = brandLogos[brand];
        const scale = size.scale * fit;
        page.drawImage(image, {
          x: left + (metrics.dark ? 8 * fit : 0) - metrics.bounds[0] * scale,
          y: base + (metrics.dark ? 6 * fit : 0) - (image.height - metrics.bounds[3]) * scale,
          width: image.width * scale, height: image.height * scale,
        });
      }

      status.textContent = "Preparando imágenes y datos del pedido…";
      const productImages = new Map();
      await Promise.all(pdfOrder.items.map(async (item) => {
        const source = resolveOrderItemImage(item);
        productImages.set(item.key, await embedImageFromUrl(source));
      }));

      let page = null;
      let y = 0;

      function drawPageHeader(targetPage) {
        drawContained(targetPage, innovaLogo, margin, 786, 118, 30);
        targetPage.drawText("INNOVA BOUTIQUE", {
          x: 230,
          y: 800,
          size: 9,
          font: bold,
          color: black,
        });
        targetPage.drawText("PEDIDO GLOBAL B2B", {
          x: 424,
          y: 799,
          size: 7,
          font: bold,
          color: gray,
        });
        targetPage.drawLine({
          start: { x: margin, y: 778 },
          end: { x: pageSize[0] - margin, y: 778 },
          thickness: 0.75,
          color: line,
        });
      }

      function newPage() {
        page = pdfDocument.addPage(pageSize);
        drawPageHeader(page);
        y = 752;
      }

      function drawText(value, x, atY, size = 9, font = regular, color = black) {
        page.drawText(pdfText(value), { x, y: atY, size, font, color });
      }

      newPage();
      drawText("PEDIDO MULTIMARCAS", margin, y, 22, bold);
      y -= 22;
      drawText(
        `INNOVA-${new Date().toISOString().slice(0, 10).replaceAll("-", "")}  ·  ${new Date().toLocaleDateString("es-ES")}`,
        margin,
        y,
        8,
        regular,
        gray,
      );
      y -= 30;

      page.drawRectangle({ x: margin, y: y - 112, width: 511, height: 112, color: pale });
      drawText("DATOS DE LA OPTICA O EMPRESA", margin + 15, y - 20, 8, bold, gray);
      const leftDetails = [
        ["Cliente", pdfOrder.client.name],
        ["Optica", pdfOrder.client.optical],
        ["Correo", pdfOrder.client.email],
      ];
      const rightDetails = [
        ["Empresa", pdfOrder.client.company],
        ["Telefono", pdfOrder.client.phone],
        ["Ubicacion", `${pdfOrder.client.city}, ${pdfOrder.client.country}`],
      ];
      leftDetails.forEach(([label, value], index) => {
        drawText(label.toUpperCase(), margin + 15, y - 42 - index * 22, 6, bold, gray);
        drawText(value, margin + 70, y - 42 - index * 22, 8, regular, black);
      });
      rightDetails.forEach(([label, value], index) => {
        drawText(label.toUpperCase(), margin + 270, y - 42 - index * 22, 6, bold, gray);
        drawText(value, margin + 327, y - 42 - index * 22, 8, regular, black);
      });
      y -= 136;

      page.drawRectangle({ x: margin, y: y - 44, width: 511, height: 44, color: white, borderColor: line, borderWidth: 0.7 });
      drawText("FIRMAS INCLUIDAS", margin + 12, y - 17, 6, bold, gray);
      const includedBrands = Object.keys(groupItemsByBrand(pdfOrder.items));
      const logoGap = 18;
      const logoSizes = includedBrands.map(brandLogoSize);
      const logosWidth = logoSizes.reduce((total, size) => total + size.width, 0)
        + logoGap * Math.max(0, includedBrands.length - 1);
      const logoFit = Math.min(1, 405 / logosWidth);
      let logoX = margin + 95 + (405 - logosWidth * logoFit) / 2;
      includedBrands.forEach((brand, index) => {
        const width = logoSizes[index].width * logoFit;
        drawBrandLogo(brand, logoX, y - 38, width, 32);
        logoX += width + logoGap * logoFit;
      });
      y -= 62;

      drawText(`TOTAL DEL PEDIDO: ${progress.total} PIEZAS. MINIMO GLOBAL: ${MINIMUM_ORDER_UNITS} PIEZAS.`, margin, y, 7.5, bold, black);
      y -= 18;
      if (pdfSpecialOrder) {
        drawText(`CODIGO DE PEDIDO ESPECIAL: ${SPECIAL_ORDER_CODE}`, margin, y, 8, bold, black);
        y -= 14;
        drawText("Cantidad abierta. Sujeto a revision y confirmacion comercial de Innova.", margin, y, 7.5, regular, gray);
        y -= 24;
      }

      if (pdfOrder.client.notes.trim()) {
        drawText("OBSERVACIONES", margin, y, 7, bold, gray);
        y -= 13;
        wrap(pdfOrder.client.notes, regular, 8, 511).slice(0, 3).forEach((noteLine) => {
          drawText(noteLine, margin, y, 8, regular, black);
          y -= 12;
        });
        y -= 12;
      }

      for (const [brand, items] of Object.entries(groupItemsByBrand(pdfOrder.items))) {
        if (y < 155) newPage();
        const brandTotal = items.reduce((total, item) => total + Number(item.quantity || 0), 0);
        page.drawRectangle({ x: margin, y: y - 38, width: 511, height: 38, color: black });
        if (brandLogos[brand]) {
          page.drawRectangle({ x: margin + 9, y: y - 31, width: 118, height: 24, color: white });
          drawBrandLogo(brand, margin + 14, y - 29, 108, 20);
        }
        drawText((brandLabels[brand] || brand).toUpperCase(), margin + 140, y - 24, 8, bold, white);
        drawText(`${brandTotal} ${brandTotal === 1 ? "PIEZA" : "PIEZAS"}  ·  ${pdfSpecialOrder ? "CODIGO ESPECIAL" : "PEDIDO GLOBAL"}`, 360, y - 23, 7, bold, white);
        y -= 50;

        for (const item of items) {
          if (y < 112) newPage();
          const cardHeight = 88;
          const cardBottom = y - cardHeight;
          page.drawRectangle({
            x: margin,
            y: cardBottom,
            width: 511,
            height: cardHeight,
            color: white,
            borderColor: line,
            borderWidth: 0.7,
          });
          page.drawRectangle({
            x: margin + 8,
            y: cardBottom + 8,
            width: 104,
            height: 72,
            color: rgb(0.985, 0.985, 0.985),
          });
          const productImage = productImages.get(item.key);
          if (productImage) {
            drawContained(page, productImage, margin + 12, cardBottom + 12, 96, 64);
          } else {
            drawText((brandLabels[item.brand] || item.brand || "IN").slice(0, 2).toUpperCase(), margin + 52, cardBottom + 31, 11, bold, gray);
          }
          if (item.brand === "jisco") {
            drawContained(page, brandLogos.jisco, margin + 61, cardBottom + 9, 46, 12);
          }
          drawText(item.name || item.model, margin + 126, cardBottom + 63, 10, bold, black);
          drawText(`${item.sku || ""}${item.color ? `  ·  ${item.color}` : ""}`, margin + 126, cardBottom + 45, 7.5, regular, gray);
          const technical = [item.material, item.measurements].filter(Boolean).join("  ·  ");
          if (technical) {
            wrap(technical, regular, 6.5, 285).slice(0, 2).forEach((technicalLine, index) => {
              drawText(technicalLine, margin + 126, cardBottom + 28 - index * 10, 6.5, regular, gray);
            });
          }
          drawText(String(item.quantity), 503, cardBottom + 48, 14, bold, black);
          drawText(Number(item.quantity) === 1 ? "PIEZA" : "PIEZAS", 493, cardBottom + 33, 6, bold, gray);
          y -= cardHeight + 8;
        }
        y -= 14;
      }

      if (y < 92) newPage();
      page.drawLine({
        start: { x: margin, y: y },
        end: { x: pageSize[0] - margin, y },
        thickness: 0.75,
        color: line,
      });
      y -= 18;
      wrap(
        "Documento preparado para revision comercial de Innova Eyewear. La disponibilidad, las condiciones comerciales y el transporte se confirmaran antes de formalizar el pedido.",
        regular,
        7.5,
        511,
      ).forEach((footerLine) => {
        drawText(footerLine, margin, y, 7.5, regular, gray);
        y -= 11;
      });

      const pages = pdfDocument.getPages();
      pages.forEach((targetPage, index) => {
        targetPage.drawLine({
          start: { x: margin, y: 34 },
          end: { x: pageSize[0] - margin, y: 34 },
          thickness: 0.5,
          color: line,
        });
        targetPage.drawText("INNOVA EYEWEAR  ·  info@innova-eyewear.com  ·  +1 (754) 270-4613", {
          x: margin,
          y: 20,
          size: 6.5,
          font: regular,
          color: gray,
        });
        targetPage.drawText(`${index + 1} / ${pages.length}`, {
          x: pageSize[0] - margin - 18,
          y: 20,
          size: 6.5,
          font: bold,
          color: gray,
        });
      });

      const bytes = await pdfDocument.save();
      const blob = new Blob([bytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const link = window.document.createElement("a");
      link.href = url;
      const companyName = (pdfOrder.client.optical || pdfOrder.client.company || "pedido")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      link.download = `innova-boutique-${companyName}-${new Date().toISOString().slice(0, 10)}.pdf`;
      window.document.body.appendChild(link);
      link.click();
      window.dispatchEvent(new CustomEvent("innova-customer:pdf", { detail: { order: pdfOrder, blob, owner: customerOwner } }));
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      status.textContent = translate("PDF descargado. Envíalo al equipo comercial de Innova Eyewear.");
    } catch (error) {
      console.error("Innova Boutique PDF generation failed", error);
      status.textContent = translate("No se pudo preparar el PDF. Inténtalo nuevamente.");
    }
  }

  document.querySelector("[data-order-pdf]")?.addEventListener("click", downloadPdf);
  window.addEventListener('innova-verified:changed',()=>{order=readOrder();renderOrder();});
  renderOrder();
  if (window.location.hash === "#pedido") setDrawer(true);
  window.addEventListener("hashchange", () => {
    if (window.location.hash === "#pedido") setDrawer(true);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && shell && !shell.hidden) setDrawer(false);
  });
})();
