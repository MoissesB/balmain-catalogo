(function () {
  // In an embedded catalogue the first-party wrapper is the sole writer.
  // Its hidden grandchild bridge must not replay delayed startup snapshots.
  if (window.parent !== window.top) return;
  const config = window.INNOVA_BOUTIQUE_CONFIG || {};
  const allowed = new Set(config.allowedOrigins || [window.location.origin]);

  const saveItem = item => window.INNOVA_ORDER_STORE.add(item);
  const replaceBrandItems = (brand, items, client) => window.INNOVA_ORDER_STORE.snapshot(brand, items, client);

  function notifySource(event, order) {
    event.source?.postMessage({
      type: "innova-boutique:order-updated",
      count: order.items.reduce((total, item) => total + Number(item.quantity || 0), 0),
    }, event.origin);
  }

  window.addEventListener("message", (event) => {
    if (!allowed.has(event.origin)) return;
    if (event.data?.type === "innova-boutique:add-item" && event.data.item?.brand) {
      notifySource(event, saveItem(event.data.item));
      return;
    }
    if (
      event.data?.type === "innova-boutique:replace-brand"
      && event.data.brand
      && Array.isArray(event.data.items)
    ) {
      notifySource(event, replaceBrandItems(event.data.brand, event.data.items, event.data.client));
    }
  });
})();
