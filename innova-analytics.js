/* Innova Boutique GA4: top-level site only; embedded catalogues retain their own tags. */
(function () {
  "use strict";
  if (window.top !== window.self || !["innova-boutique.com", "www.innova-boutique.com"].includes(location.hostname)) return;
  if (window.INNOVA_GA4_INITIALIZED) return;
  window.INNOVA_GA4_INITIALIZED = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", "G-7HW6LQTJMN", {
    page_location: location.href,
    content_group: document.body.dataset.brand || "innova_home"
  });
  var tag = document.createElement("script");
  tag.async = true;
  tag.src = "https://www.googletagmanager.com/gtag/js?id=G-7HW6LQTJMN";
  document.head.appendChild(tag);
})();
