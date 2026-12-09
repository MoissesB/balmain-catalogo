(function () {
  const KEY = 'innova-boutique-order-v1';
  const BACKUP_KEY = 'innova-boutique-order-recovery-v1';
  const seenSnapshots = new Set();
  function normalizeClient(client) {
    const next = client && typeof client === 'object' && !Array.isArray(client) ? { ...client } : {};
    for (const field of ['name', 'company', 'optical', 'email', 'phone', 'city', 'country', 'notes']) {
      if (typeof next[field] !== 'string') next[field] = '';
    }
    return next;
  }
  const quantity = value => Math.max(1, Math.min(9999, Math.trunc(Number(value)) || 1));
  function read() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && Array.isArray(saved.items)) return { ...saved, client: normalizeClient(saved.client) };
    } catch {}
    return { items: [], client: normalizeClient() };
  }
  function write(order) {
    order.client = normalizeClient(order.client);
    const previous = localStorage.getItem(KEY);
    const next = JSON.stringify(order);
    localStorage.setItem(KEY, next);
    if (previous && previous !== next) {
      // A bounded local recovery copy; never sent to any server.
      try {
        const history = JSON.parse(localStorage.getItem(BACKUP_KEY) || '[]');
        history.unshift({ savedAt: new Date().toISOString(), order: JSON.parse(previous) });
        localStorage.setItem(BACKUP_KEY, JSON.stringify(history.slice(0, 20)));
      } catch {}
    }
    if (window.dispatchEvent && typeof CustomEvent === 'function') window.dispatchEvent(new CustomEvent('innova-order:changed'));
    return order;
  }
  function update(change) {
    const order = read();
    change(order);
    return write(order);
  }
  function normalize(item, brand) {
    return { ...item, brand, key: String(item.key || `${brand}:${item.sku || item.productId}`), quantity: quantity(item.quantity) };
  }
  function add(item) {
    return update(order => {
      const next = normalize(item, item.brand);
      const current = order.items.find(entry => entry.key === next.key);
      if (current) current.quantity = Math.min(9999, quantity(current.quantity) + next.quantity);
      else order.items.push(next);
    });
  }
  function snapshot(brand, items, client) {
    const incoming = new Map((items || []).filter(item => item && item.brand === brand).map(item => {
      const next = normalize(item, brand);
      return [next.key, next];
    }));
    const first = !seenSnapshots.has(brand);
    // React/Vue first publish an empty state while reading their own storage.
    // This is not a request to erase an existing global selection.
    if (first && !incoming.size) return read();
    seenSnapshots.add(brand);
    return update(order => {
      const snapshots = order.catalogSnapshots || {};
      const previous = snapshots[brand] || {};
      const current = new Map(order.items.filter(item => item.brand === brand).map(item => [item.key, item]));
      const keys = new Set([...Object.keys(previous), ...incoming.keys()]);
      for (const key of keys) {
        const next = incoming.get(key);
        const existing = current.get(key);
        const before = Number(previous[key] || 0);
        if (first || !Object.keys(previous).length) {
          // Hydration/reopening can contain an older or partial snapshot.
          // Merge without deleting or reducing the authoritative global draft.
          if (!next || (before && next.quantity === before)) continue;
          if (before) {
            // A globally removed/edited line must not be resurrected on reload.
            const added = Math.max(0, next.quantity - before);
            if (added) current.set(key, { ...next, quantity: quantity(Number(existing?.quantity || 0) + added) });
          } else if (!existing) current.set(key, next);
          else current.set(key, { ...next, quantity: Math.max(quantity(existing.quantity), next.quantity) });
        } else if (next) {
          const delta = next.quantity - before;
          if (delta && (existing || delta > 0)) {
            const total = Number(existing?.quantity || 0) + delta;
            if (total > 0) current.set(key, { ...next, quantity: quantity(total) });
            else current.delete(key);
          }
        } else if (before && existing) {
          current.delete(key);
        }
      }
      order.items = [...order.items.filter(item => item.brand !== brand), ...current.values()];
      order.catalogSnapshots = { ...snapshots, [brand]: Object.fromEntries([...incoming].map(([key, item]) => [key, item.quantity])) };
      if (client && typeof client === 'object') {
        for (const [field, value] of Object.entries(client)) {
          if (typeof value === 'string' && value.trim() && !order.client[field]) order.client[field] = value;
        }
      }
    });
  }
  window.INNOVA_ORDER_STORE = { read, update, add, snapshot };
})();
