(function () {
  const ORDER_STORAGE_KEY = "innova-boutique-order-v1";
  const body = document.body;
  const brand = body.dataset.brand || "";
  const source = body.dataset.source || "";
  const frame = document.querySelector("[data-brand-frame]");
  const loader = document.querySelector("[data-brand-loader]");
  let orderOverlay = document.querySelector("[data-brand-order-overlay]");
  let orderFrame = document.querySelector("[data-brand-order-frame]");
  if (!frame || !source) return;

  if (!orderOverlay) {
    orderOverlay = document.createElement("div");
    orderOverlay.className = "brand-order-overlay";
    orderOverlay.dataset.brandOrderOverlay = "";
    orderOverlay.hidden = true;
    orderOverlay.innerHTML = '<button class="brand-order-close" type="button" data-brand-order-close aria-label="Cerrar selección">×</button><iframe class="brand-order-frame" data-brand-order-frame title="Mi selección de Innova Boutique" allowtransparency="true"></iframe>';
    document.body.appendChild(orderOverlay);
    orderFrame = orderOverlay.querySelector("[data-brand-order-frame]");
  }

  const dock = document.createElement("div");
  dock.id = "brand-catalog-dock";
  dock.className = "brand-catalog-dock";
  dock.innerHTML = `
    <div class="brand-catalog-dock__help">
      <button class="brand-catalog-dock__help-trigger" type="button" aria-expanded="false" aria-controls="brand-buying-help"><span><small>COMPRA PROFESIONAL</small><b>Cómo comprar</b></span><i aria-hidden="true">?</i></button>
      <aside class="brand-catalog-dock__help-panel" id="brand-buying-help" hidden>
        <strong>Cómo preparar tu selección</strong>
        <p>Elige modelos, acabados y cantidades en cualquiera de las cinco marcas. Revisa el pedido global y descarga el PDF para contactar a Innova.</p>
        <p>Disponibilidad y condiciones sujetas a confirmación comercial.</p>
        <a href="${location.origin}/#seleccion" target="_top">Ver el proceso de compra →</a>
      </aside>
    </div>
    <nav class="brand-catalog-dock__brands" aria-label="Cambiar catálogo de marca">
      <a href="${location.origin}/akoni/" aria-label="Abrir Akoni"><strong class="brand-catalog-dock__akoni">AKONI</strong></a>
      <a href="${location.origin}/silhouette/" aria-label="Abrir Silhouette"><img src="${location.origin}/assets/logos/silhouette-on-light.png" alt="Silhouette"></a>
      <a href="${location.origin}/balmain/" aria-label="Abrir Balmain Eyewear"><img src="${location.origin}/assets/balmain-logo-transparent.png" alt="Balmain"></a>
      <a href="${location.origin}/jisco/" aria-label="Abrir JISCO"><img src="${location.origin}/assets/jisco-logo-original.png" alt="JISCO"></a>
      <a href="${location.origin}/alfred-kerbs/" aria-label="Abrir Alfred Kerbs"><img src="${location.origin}/assets/alfred-kerbs-logo.png" alt="Alfred Kerbs"></a>
    </nav>
    <button class="brand-catalog-dock__order" type="button" aria-label="Abrir mi selección"><span>MI SELECCIÓN</span><b data-brand-order-count>0</b></button>`;
  document.body.appendChild(dock);
  const dockToggle = document.createElement("button");
  dockToggle.className = "brand-catalog-dock__toggle";
  dockToggle.type = "button";
  dockToggle.setAttribute("aria-controls", dock.id);
  document.body.appendChild(dockToggle);
  const dockPreferenceKey = "innova-brand-dock-collapsed-v1";
  let dockCollapsed = false;
  let brandModalOpen = false;
  let akoniMode = "b2b";
  let akoniPersonalCount = 0;
  let akoniLanguage = window.INNOVA_LANGUAGE.locale;
  const akoniDockCopy = {
    es: {trade:"COMPRA PROFESIONAL",browse:"CATÁLOGO ABIERTO",help:"Cómo comprar",optician:"Visita tu óptica",title:"Cómo preparar tu selección",body:"Elige modelos, acabados y cantidades de cualquiera de las cinco marcas. Revisa el pedido global y descarga el PDF para contactar a Innova.",availability:"Disponibilidad y condiciones sujetas a confirmación comercial.",visitorTitle:"Encuentra tus próximas gafas",visitorBody:"Explora los modelos y consulta su disponibilidad en una óptica cercana. Innova atiende pedidos exclusivamente de profesionales de la óptica.",process:"Ver el proceso de compra →",selection:"MI SELECCIÓN",open:"Abrir mi selección",close:"Cerrar selección",brands:"Cambiar catálogo de marca",brandOpen:"Abrir",show:"Mostrar barra de marcas y selección",hide:"Ocultar barra de marcas y selección"},
    en: {trade:"FOR OPTICAL PROFESSIONALS",browse:"EXPLORE THE COLLECTION",help:"How to order",optician:"Ask your optician",title:"Put together your selection",body:"Choose models, finishes and quantities from any of the five brands. Review your combined order and download the PDF to send your enquiry to Innova.",availability:"Please contact Innova to confirm availability and commercial terms.",visitorTitle:"Find your next pair of glasses",visitorBody:"Explore the frames and ask your local optician about availability. Innova supplies optical professionals exclusively.",process:"How to place a trade enquiry →",selection:"MY SELECTION",open:"Open my selection",close:"Close selection",brands:"Switch brand catalogue",brandOpen:"Open",show:"Show brands and selection bar",hide:"Hide brands and selection bar"},
    fr: {trade:"ESPACE PROFESSIONNEL",browse:"DÉCOUVRIR LA COLLECTION",help:"Comment commander",optician:"Votre opticien",title:"Préparez votre sélection",body:"Choisissez vos modèles, finitions et quantités parmi les cinq marques. Vérifiez votre commande multimarque, puis téléchargez le PDF pour adresser votre demande à Innova.",availability:"La disponibilité et les conditions commerciales sont à confirmer auprès d’Innova.",visitorTitle:"Trouvez vos prochaines lunettes",visitorBody:"Découvrez les montures et renseignez-vous sur leur disponibilité auprès de votre opticien. Innova fournit exclusivement les professionnels de l’optique.",process:"Comment préparer une demande professionnelle →",selection:"MA SÉLECTION",open:"Ouvrir ma sélection",close:"Fermer la sélection",brands:"Changer de catalogue de marque",brandOpen:"Ouvrir",show:"Afficher la barre des marques et de sélection",hide:"Masquer la barre des marques et de sélection"}
  };
  try { dockCollapsed = localStorage.getItem(dockPreferenceKey) === "1"; } catch {}
  function updateDockVisibility() {
    dock.hidden = dockCollapsed || brandModalOpen;
    dockToggle.hidden = brandModalOpen;
    dockToggle.setAttribute("aria-expanded", String(!dockCollapsed));
    dockToggle.setAttribute("aria-label", akoniDockCopy[akoniLanguage][dockCollapsed ? "show" : "hide"]);
    dockToggle.textContent = dockCollapsed ? "↑" : "↓";
    dockToggle.classList.toggle("is-collapsed", dockCollapsed);
  }
  dockToggle.addEventListener("click", () => {
    dockCollapsed = !dockCollapsed;
    if (dockCollapsed) {
      const panel = dock.querySelector(".brand-catalog-dock__help-panel");
      panel.hidden = true;
      dock.querySelector(".brand-catalog-dock__help-trigger").setAttribute("aria-expanded", "false");
    }
    try { localStorage.setItem(dockPreferenceKey, dockCollapsed ? "1" : "0"); } catch {}
    updateDockVisibility();
  });
  updateDockVisibility();
  const dockBrandPath = brand;
  const currentBrand = dock.querySelector(`.brand-catalog-dock__brands a[href="${location.origin}/${dockBrandPath}/"]`);
  currentBrand?.setAttribute("aria-current", "page");
  const helpTrigger = dock.querySelector(".brand-catalog-dock__help-trigger");
  const helpPanel = dock.querySelector(".brand-catalog-dock__help-panel");
  helpTrigger.addEventListener("click", () => {
    helpPanel.hidden = !helpPanel.hidden;
    helpTrigger.setAttribute("aria-expanded", String(!helpPanel.hidden));
  });
  dock.querySelector(".brand-catalog-dock__order").addEventListener("click", () => {
    if (brand === "akoni" && akoniMode === "b2c") return;
    showOrder();
  });

  const sourceUrl = new URL(source);
  const sourceOrigin = sourceUrl.origin;

  function currentRoute() {
    const value = decodeURIComponent(window.location.hash.replace(/^#/, ""));
    return value.startsWith("/") ? value : "/";
  }

  function targetUrl(route) {
    const versions = {jisco:"20261209-customer-live2",akoni:"20261209-customer-live2",silhouette:"20261209-customer-live2"};
    const url = new URL(brand === "alfred-kerbs" ? route.replace(/^\/+/, "") : "", source.replace(/\/+$/, "/"));
    if (versions[brand]) { url.searchParams.set("v", versions[brand]); url.hash = route; }
    url.searchParams.set("customerAccess", "1");
    if (window.INNOVA_BRAND_PILOT) {
      new URLSearchParams(location.search).forEach((value, key) => url.searchParams.set(key, value));
      if (!url.searchParams.has("mode")) url.searchParams.set("mode", "b2b");
    }
    return window.INNOVA_LANGUAGE.url(url.href);
  }

  function showRoute() {
    const target = targetUrl(currentRoute());
    if (frame.dataset.target === target) return;
    frame.dataset.target = target;
    frame.src = target;
  }

  function readGlobalOrder() {
    try {
      const saved = JSON.parse(localStorage.getItem(ORDER_STORAGE_KEY) || "null");
      return saved && Array.isArray(saved.items) ? saved : { items: [], client: {} };
    } catch {
      return { items: [], client: {} };
    }
  }

  function updateOrderCount() {
    const count = window.INNOVA_BRAND_PILOT && !window.INNOVA_VERIFIED_ACCESS?.identity() ? 0 : brand === "akoni" && akoniMode === "b2c"
      ? akoniPersonalCount
      : readGlobalOrder().items.reduce((total, item) => total + Number(item.quantity || 0), 0);
    dock.querySelector("[data-brand-order-count]").textContent = String(count);
    if(window.INNOVA_CUSTOMER_REQUIRED)frame.contentWindow?.postMessage({type:"innova-customer:count",count},sourceOrigin);
  }
  updateOrderCount();
  window.addEventListener("storage", updateOrderCount);
    window.addEventListener("innova-verified:changed", updateOrderCount);
    window.addEventListener("innova-verified:ready", updateOrderCount);

  function saveBrandOrder(payload) {
    if (window.INNOVA_CUSTOMER_REQUIRED || (window.INNOVA_BRAND_PILOT)) return;
    const order = window.INNOVA_ORDER_STORE.snapshot(brand, payload.items, payload.client);
    updateOrderCount();
    frame.contentWindow?.postMessage({
      type: "innova-boutique:order-updated",
      count: order.items.reduce((total, item) => total + Number(item.quantity || 0), 0),
    }, sourceOrigin);
  }

  frame.addEventListener("load", () => {
    let destination;
    try { destination = new URL(frame.contentWindow.location.href); } catch {}
    if (destination?.origin === window.location.origin && /^https?:$/.test(destination.protocol)) {
      window.location.assign(destination.href);
      return;
    }
    loader?.classList.add("is-hidden");
  });
  function showOrder() {
    if (window.INNOVA_BRAND_PILOT) { window.INNOVA_AKONI_PILOT.openSelection(); return; }
    if (!orderOverlay || !orderFrame) return;
    orderOverlay.hidden = false;
    const orderUrl = window.INNOVA_LANGUAGE.url(`${location.origin}/?embeddedOrder=1&v=20261209-customer-live2#pedido`);
    if (orderFrame.src !== orderUrl) orderFrame.src = orderUrl;
    else orderFrame.contentWindow?.location.reload();
  }
  function hideOrder() {
    if (orderOverlay) orderOverlay.hidden = true;
    frame.contentWindow?.focus();
  }
  orderOverlay?.querySelector("[data-brand-order-close]")?.addEventListener("click", hideOrder);
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && orderOverlay && !orderOverlay.hidden) hideOrder();
  });
  window.addEventListener("hashchange", () => {
    showRoute();
    window.INNOVA_META_PIXEL?.trackPageView();
  });
  window.addEventListener("message", (event) => {
    if (event.source === orderFrame?.contentWindow && event.origin === location.origin && event.data?.type === "innova-boutique:close-order") {
      hideOrder();
      return;
    }
    if (event.source !== frame.contentWindow || event.origin !== sourceOrigin) return;
    if (event.data?.type === "innova-customer:capabilities") {
      frame.contentWindow?.postMessage({type:"innova-customer:capabilities",ready:Boolean(window.INNOVA_CUSTOMER_READY),count:window.INNOVA_BRAND_PILOT&&!window.INNOVA_VERIFIED_ACCESS?.identity()?0:readGlobalOrder().items.reduce((s,i)=>s+Number(i.quantity||0),0)},sourceOrigin);
      return;
    }
    if (event.data?.type === "innova-customer:add" && event.data.item?.brand === brand) {
      const {id,item}=event.data;
      const done=result=>{updateOrderCount();frame.contentWindow?.postMessage({type:"innova-customer:add-result",id,...result},sourceOrigin);};
      if(!window.INNOVA_CUSTOMER_REQUEST_ADD){done({error:"customer_access_unavailable"});return;}
      window.INNOVA_CUSTOMER_REQUEST_ADD({id,item}).then(done,()=>done({error:"customer_access_failed"}));
      return;
    }
    if (event.data?.type === "innova:catalog-language" && ["es", "en", "fr"].includes(event.data.lang)) {
      window.INNOVA_LANGUAGE.set(event.data.lang, false);
      akoniLanguage = event.data.lang;
      updateDockVisibility();
      return;
    }
    if (event.data?.type === "innova-boutique:open-order") {
      showOrder();
      return;
    }
    if (event.data?.type === "innova-boutique:akoni-mode" && brand === "akoni") {
      akoniMode = event.data.mode === "b2c" ? "b2c" : "b2b";
      akoniLanguage = ["es", "en", "fr"].includes(event.data.lang) ? event.data.lang : "es";
      window.INNOVA_LANGUAGE.set(akoniLanguage, false);
      const words = akoniDockCopy[akoniLanguage];
      document.documentElement.lang = akoniLanguage;
      akoniPersonalCount = 0;
      const help = dock.querySelector(".brand-catalog-dock__help-trigger");
      help.querySelector("small").textContent = akoniMode === "b2c" ? words.browse : words.trade;
      help.querySelector("b").textContent = akoniMode === "b2c" ? words.optician : words.help;
      helpPanel.querySelector("strong").textContent = akoniMode === "b2c" ? words.visitorTitle : words.title;
      helpPanel.querySelectorAll("p")[0].textContent = akoniMode === "b2c" ? words.visitorBody : words.body;
      helpPanel.querySelectorAll("p")[1].textContent = words.availability;
      helpPanel.querySelector("a").textContent = words.process;
      helpPanel.querySelector("a").hidden = akoniMode === "b2c";
      dock.querySelector(".brand-catalog-dock__order span").textContent = words.selection;
      dock.querySelector(".brand-catalog-dock__order").setAttribute("aria-label", words.open);
      dock.querySelector("nav").setAttribute("aria-label", words.brands);
      dock.querySelectorAll("nav a").forEach(link => link.setAttribute("aria-label", `${words.brandOpen} ${link.querySelector("img")?.alt || "Akoni"}`));
      orderOverlay.querySelector("[data-brand-order-close]").setAttribute("aria-label", words.close);
      dock.querySelector(".brand-catalog-dock__order").hidden = akoniMode === "b2c";
      updateOrderCount();
      updateDockVisibility();
      return;
    }
    if (event.data?.type === "innova-boutique:modal-state" && event.data.brand === brand) {
      brandModalOpen = Boolean(event.data.open);
      updateDockVisibility();
      return;
    }
    if (event.data?.type === "innova-boutique:open-order" && ["jisco", "akoni"].includes(brand)) {
      showOrder();
      return;
    }
    if (event.data?.type === "innova-boutique:replace-brand" && event.data.brand === brand) {
      saveBrandOrder(event.data);
      return;
    }
    if (event.data?.type === "innova-boutique:add-item" && event.data.item?.brand === brand) {
      if(window.INNOVA_CUSTOMER_REQUIRED || (window.INNOVA_BRAND_PILOT)){window.INNOVA_CUSTOMER_REQUEST_ADD?.({id:crypto.randomUUID(),item:event.data.item}).then(updateOrderCount).catch(() => {});return;}
      window.INNOVA_ORDER_STORE.add(event.data.item);
      updateOrderCount();
      return;
    }
    if (event.data?.type === "innova-brand-route" && event.data.brand === brand) {
      const route = String(event.data.route || "/");
      let normalized = route.startsWith("/") ? route : `/${route}`;
      if(window.INNOVA_BRAND_PILOT && normalized.includes('?')){
        const parts=normalized.split('?'), params=new URLSearchParams(parts.slice(1).join('?'));
        for(const key of [...params.keys()])if(['mode','lang','customerAccess','v','fbclid','gclid','msclkid'].includes(key)||key.startsWith('utm_'))params.delete(key);
        normalized=parts[0]+(params.size?'?'+params:'');
      }
      if (["jisco", "akoni"].includes(brand) && typeof event.data.title === "string" && event.data.title.length < 180) document.title = event.data.title;
      if (currentRoute() !== normalized) {
        window.history.replaceState(null, "", `#${encodeURI(normalized)}`);
        window.INNOVA_META_PIXEL?.trackPageView();
      }
    }
  });
  showRoute();
})();
