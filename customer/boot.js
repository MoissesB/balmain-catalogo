(function () {
  if (window.INNOVA_CUSTOMER_BOOT) return;
  window.INNOVA_CUSTOMER_BOOT = true;

  // Account access is disabled. This bridge preserves catalogue additions in
  // the existing browser-local selection without creating a login or session.
  window.INNOVA_CUSTOMER_ACCOUNT_DISABLED = true;
  window.INNOVA_CUSTOMER_REQUIRED = Boolean(window.INNOVA_AKONI_PILOT);
  window.INNOVA_CUSTOMER_READY = false;

  const scriptUrl = document.currentScript?.src || new URL("customer/boot.js", location.href).href;
  const storeUrl = new URL("../order-store.js", scriptUrl);
  const ready = window.INNOVA_ORDER_STORE?.add
    ? Promise.resolve()
    : new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = storeUrl.href;
        script.onload = resolve;
        script.onerror = () => reject(new Error("local_selection_unavailable"));
        document.head.append(script);
      });
  const completed = new Map();

  window.INNOVA_CUSTOMER_REQUEST_ADD = async intent => {
    await ready;
    if (window.INNOVA_AKONI_PILOT) return window.INNOVA_AKONI_PILOT.add(intent);
    if (!intent?.id || !intent.item?.brand || !intent.item?.key) throw new Error("invalid_intent");
    if (completed.has(intent.id)) return completed.get(intent.id);
    const order = window.INNOVA_ORDER_STORE.add(intent.item);
    const result = {
      id: intent.id,
      status: "added",
      count: order.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
    };
    completed.set(intent.id, result);
    if (completed.size > 500) completed.delete(completed.keys().next().value);
    return result;
  };

  ready.then(() => {
    window.INNOVA_CUSTOMER_READY = true;
    window.dispatchEvent(new Event("innova-customer:ready"));
    // Independent verified access; legacy email-only account code stays disabled.
    const verified=document.createElement('script');
    verified.src=new URL('../verified-access/boot.js?v=20261222-quotes1',scriptUrl).href;
    document.head.append(verified);
  }).catch(error => console.warn("Innova keeps account access disabled; local selection is unavailable.", error));
})();
