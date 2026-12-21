(function (root) {
  'use strict';
  const clone = value => JSON.parse(JSON.stringify(value));
  const validMode = value => value === 'b2c' ? 'b2c' : 'b2b';
  function create(env) {
    const brand = env.brand || 'akoni';
    const isProduct = env.isProduct || (route => /^\/(?:modelo|producto)\/[^/?]+/.test(route) || /^\/catalogo\/[^/?]+/.test(route) || /^\/producto\.html\?/.test(route));
    let context = { mode: 'b2b', route: '/' }, timer, pending, queue = Promise.resolve();
    const running = new Map();
    const dismissed = new Set(), completed = new Set();
    const productKey = () => brand === 'balmain' ? 'balmain:'+new URLSearchParams(context.route.split('?')[1]||'').get('slug') : context.route.split('?')[0].split('/').slice(0, 3).join('/');
    const owner = () => { const user = env.identity(); return user && !user.registrationRequired ? user.email : null; };
    function cancel() { pending = null; }
    function schedule() {
      env.clear(timer); timer = null;
      if (context.mode !== 'b2b' || owner() || !isProduct(context.route) || dismissed.has(productKey())) return;
      const key = productKey();
      const attempt = () => {
        if (context.mode === 'b2b' && !owner() && productKey() === key) {
          if(env.invite()===false){timer=env.schedule(attempt,1000);return;}
          dismissed.add(key);
        }
      };
      timer = env.schedule(attempt, 3000);
    }
    function setContext(next) {
      const previousProduct = productKey();
      const changed = context.route !== next.route || context.mode !== validMode(next.mode);
      if (changed) { cancel(); env.hideInvitation(); }
      context = { route: String(next.route || '/'), mode: validMode(next.mode) };
      if(changed && previousProduct !== productKey())dismissed.delete(productKey());
      if (changed || !timer) schedule();
    }
    async function commit(task) {
      if (running.has(task.intent.id)) return running.get(task.intent.id);
      const account = owner(), route = context.route;
      if (!account || context.mode !== 'b2b') return { status: 'cancelled' };
      if (task.owner && task.owner !== account) return { status: 'cancelled' };
      task.owner = account;
      const promise = queue.catch(() => {}).then(async () => {
        await env.authorize();
        if (owner() !== account || context.mode !== 'b2b' || context.route !== route) return { status: 'cancelled' };
        if (completed.has(task.intent.id)) return { status: 'already_added' };
        const result = await env.commit(clone(task.intent));
        completed.add(task.intent.id);
        if (completed.size > 200) completed.delete(completed.values().next().value);
        if (pending === task) pending = null;
        env.added?.();
        return result;
      }).finally(() => { running.delete(task.intent.id); });
      queue = promise;
      running.set(task.intent.id, promise);
      return promise;
    }
    async function request(intent) {
      if (context.mode !== 'b2b') return { status: 'cancelled' };
      if (!intent?.id || intent.item?.brand !== brand || !intent.item.key) throw new Error('invalid_intent');
      if (completed.has(intent.id)) return { status: 'already_added' };
      if (!owner()) {
        pending = { intent: clone(intent), route: context.route };
        env.clear(timer); dismissed.add(productKey()); env.hideInvitation(); env.openAccess();
        return { status: 'pending' };
      }
      return commit({ intent: clone(intent), route: context.route });
    }
    async function authChanged() {
      schedule();
      if (!owner()) return;
      env.hideInvitation();
      const task = pending;
      if (task?.owner && task.owner !== owner()) { cancel(); return; }
      if (task && task.route === context.route && context.mode === 'b2b') return commit(task);
    }
    return { setContext, request, authChanged, cancel, dismiss: () => { dismissed.add(productKey()); env.clear(timer); env.hideInvitation(); } };
  }
  const api = { create, validMode };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.INNOVA_AKONI_CORE = api;
})(typeof window === 'object' ? window : globalThis);
