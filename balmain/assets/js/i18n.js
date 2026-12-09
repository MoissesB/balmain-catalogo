(function () {
  const languages = ["es", "en", "fr"];
  const storedLang = localStorage.getItem("balmain-lang");
  const state = {
    lang: window.INNOVA_LANGUAGE?.locale || (languages.includes(storedLang) ? storedLang : "es"),
  };

  function datasetKey(prefix, lang) {
    return `${prefix}${lang.charAt(0).toUpperCase()}${lang.slice(1)}`;
  }

  function current() {
    return state.lang;
  }

  function pick(value) {
    if (!value) return "";
    if (typeof value === "string") return value;
    return value[state.lang] || value.es || value.en || value.fr || "";
  }

  const attributeCopy = {
    "Navegación principal": ["Main navigation", "Navigation principale"],
    "Navegación global de Innova Boutique": ["Innova Boutique global navigation", "Navigation globale Innova Boutique"],
    "Volver a Innova Boutique": ["Back to Innova Boutique", "Retour à Innova Boutique"],
    "BALMAIN Eyewear inicio": ["Balmain Eyewear home", "Accueil Balmain Eyewear"],
    "Abrir buscador": ["Open search", "Ouvrir la recherche"],
    "Selector de idioma": ["Choose language", "Choisir la langue"],
    "Desplazamiento de nueva colección": ["Browse the new collection", "Parcourir la nouvelle collection"],
    "Modelos anteriores": ["Previous models", "Modèles précédents"],
    "Modelos siguientes": ["Next models", "Modèles suivants"]
  };
  const attributeSources = new WeakMap();
  function applyStatic(root = document) {
    root.querySelectorAll("[aria-label]").forEach(element => {
      const current = element.getAttribute("aria-label");
      const old = attributeSources.get(element);
      const source = old && current === old.rendered ? old.source : current;
      const translated = attributeCopy[source]?.[state.lang === "en" ? 0 : 1];
      const rendered = state.lang === "es" || !translated ? source : translated;
      attributeSources.set(element, {source, rendered});
      if (current !== rendered) element.setAttribute("aria-label", rendered);
    });
    document.documentElement.lang = state.lang;
    root.querySelectorAll("[data-text-es], [data-text-en], [data-text-fr]").forEach((node) => {
      const value = node.dataset[datasetKey("text", state.lang)] || node.dataset.textEs || node.dataset.textEn || node.dataset.textFr;
      if (typeof value === "string") node.textContent = value;
    });
    root.querySelectorAll("[data-text-placeholder-es], [data-text-placeholder-en], [data-text-placeholder-fr]").forEach((node) => {
      const value =
        node.dataset[datasetKey("textPlaceholder", state.lang)] ||
        node.dataset.textPlaceholderEs ||
        node.dataset.textPlaceholderEn ||
        node.dataset.textPlaceholderFr;
      if (typeof value === "string") node.setAttribute("placeholder", value);
    });
    root.querySelectorAll("[data-lang-option]").forEach((button) => {
      button.classList.toggle("active", button.dataset.langOption === state.lang);
    });
  }

  function setLang(lang) {
    if (!languages.includes(lang)) return;
    state.lang = lang;
    localStorage.setItem("balmain-lang", lang);
    window.INNOVA_LANGUAGE?.set(lang);
    applyStatic();
    window.dispatchEvent(new CustomEvent("balmain:languagechange", { detail: { lang } }));
  }

  window.BalmainI18n = { current, pick, applyStatic, setLang };
})();
