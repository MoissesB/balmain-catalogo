(() => {
  'use strict';
  const brand=document.body.dataset.brand;
  const brandName=({akoni:'AKONI',silhouette:'Silhouette',balmain:'Balmain',jisco:'JISCO','alfred-kerbs':'Alfred Kerbs'})[brand];
  if(!brandName)return;
  const frame = document.querySelector('[data-brand-frame]');
  const sourceOrigin = new URL(document.body.dataset.source || location.origin).origin;
  let mode = new URLSearchParams(location.search).get('mode') === 'b2c' ? 'b2c' : 'b2b';
  let lang = window.INNOVA_LANGUAGE.locale;
  const text = {
    es: { title: 'Una colección para tu óptica.', intro: 'Crea tu cuenta o inicia sesión para preparar una cotización sin compromiso y evaluar la distribución de AKONI con Innova.', signup: 'Crear cuenta', login: 'Iniciar sesión', browse: 'Seguir mirando', close: 'Cerrar', help: 'Cómo comprar', helpTitle: 'Exclusivo para ópticas', steps: ['Crea tu cuenta o inicia sesión.', 'Elige modelos, colores y cantidades.', 'Prepara tu solicitud de cotización sin compromiso.', 'Innova te contactará por teléfono, WhatsApp o correo para evaluar la distribución y revisar disponibilidad y condiciones.'], noPayment: 'Esta web no realiza cobros ni confirma una compra.', selection: 'Mi selección', empty: 'Aún no has añadido referencias.', send: 'Enviar solicitud con PDF', review: 'Vista previa: el envío está desactivado. No se generarán solicitudes ni correos.', formal: 'Pedido formal: la condición vigente es de 50 piezas. Su aplicación a una cotización está pendiente de definición comercial.', added: 'Referencia añadida a tu selección.', failed: 'No se pudo validar la sesión. Tu selección se conserva; vuelve a iniciar sesión.', remove: 'Quitar', qty: 'Cantidad', optical: 'Solicitud profesional · AKONI', footer: 'Cotización sin compromiso · Atención de Innova', loading: 'Preparando el acceso…' },
    en: { title: 'A collection for your optical practice.', intro: 'Create an account or sign in to prepare a no-obligation quotation and discuss becoming an AKONI stockist with Innova.', signup: 'Create account', login: 'Sign in', browse: 'Keep browsing', close: 'Close', help: 'How to order', helpTitle: 'For optical professionals only', steps: ['Create an account or sign in.', 'Choose models, colours and quantities.', 'Prepare your no-obligation quotation request.', 'Innova will contact you by phone, WhatsApp or email to discuss distribution, availability and terms.'], noPayment: 'This website does not take payments or confirm a purchase.', selection: 'My selection', empty: 'You have not added any frames yet.', send: 'Send request with PDF', review: 'Preview: sending is disabled. No requests or emails will be created.', formal: 'Formal orders: the current condition is 50 pieces. Its application to a quotation remains a commercial decision.', added: 'Frame added to your selection.', failed: 'Your session could not be validated. Your selection is kept; please sign in again.', remove: 'Remove', qty: 'Quantity', optical: 'Professional enquiry · AKONI', footer: 'No-obligation quotation · Innova support', loading: 'Preparing sign-in…' },
    fr: { title: 'Une collection pour votre magasin.', intro: 'Créez un compte ou connectez-vous pour préparer un devis sans engagement et étudier la distribution d’AKONI avec Innova.', signup: 'Créer un compte', login: 'Se connecter', browse: 'Continuer à explorer', close: 'Fermer', help: 'Comment commander', helpTitle: 'Réservé aux professionnels de l’optique', steps: ['Créez un compte ou connectez-vous.', 'Choisissez les modèles, couleurs et quantités.', 'Préparez votre demande de devis sans engagement.', 'Innova vous contactera par téléphone, WhatsApp ou e-mail pour étudier la distribution, la disponibilité et les conditions.'], noPayment: 'Ce site ne prend aucun paiement et ne confirme aucun achat.', selection: 'Ma sélection', empty: 'Vous n’avez pas encore ajouté de référence.', send: 'Envoyer la demande avec PDF', review: 'Aperçu : l’envoi est désactivé. Aucune demande ni aucun e-mail ne sera créé.', formal: 'Commande ferme : la condition actuelle est de 50 pièces. Son application à un devis reste à définir commercialement.', added: 'Référence ajoutée à votre sélection.', failed: 'La session n’a pas pu être validée. Votre sélection est conservée ; reconnectez-vous.', remove: 'Retirer', qty: 'Quantité', optical: 'Demande professionnelle · AKONI', footer: 'Devis sans engagement · Accompagnement Innova', loading: 'Préparation de la connexion…' }
  };
  const t = key => {if(key==='review'&&!window.INNOVA_REVIEW_ONLY)return ({es:'La solicitud en línea con PDF aún no está activada. Contacta con Innova para continuar.',en:'Online requests with PDF are not active yet. Please contact Innova to continue.',fr:'La demande en ligne avec PDF n’est pas encore activée. Contactez Innova pour continuer.'})[lang]||'Contacta con Innova.';const value=(text[lang] || text.es)[key];return typeof value==='string'?value.replaceAll('AKONI',brandName):value;};
  const el = (tag, content, attrs = {}) => {
    const node = document.createElement(tag); if (content) node.textContent = content;
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value)); return node;
  };
  const invitation = el('dialog', null, { class: 'akoni-invite', 'aria-labelledby': 'akoni-invite-title' });
  const help = el('dialog', null, { class: 'akoni-help', 'aria-labelledby': 'akoni-help-title' });
  const selection = el('dialog', null, { class: 'akoni-selection', 'aria-labelledby': 'akoni-selection-title' });
  const helpButton = el('button', null, { class: 'akoni-help-button', type: 'button' });
  const notice = el('p', null, { class: 'akoni-pilot-status', role: 'status' });
  document.body.append(invitation, help, selection, helpButton, notice);
  function closeButton(dialog) {
    const button = el('button', '×', { class: 'akoni-dialog-close', type: 'button', 'aria-label': t('close') });
    button.onclick = () => dialog.close(); return button;
  }
  function identity() { return window.INNOVA_VERIFIED_ACCESS?.identity() || null; }
  function message(value) { notice.textContent = value; clearTimeout(message.timer); message.timer = setTimeout(() => { notice.textContent = ''; }, 4500); }
  function openAccess(view) {
    invitation.close();
    const api = window.INNOVA_VERIFIED_ACCESS;
    if (!api) { message(t('loading')); return; }
    api.open(view);
  }
  function renderInvitation() {
    invitation.replaceChildren(closeButton(invitation), el('p', brandName+' · INNOVA', { class: 'akoni-eyebrow' }), el('h2', t('title'), { id: 'akoni-invite-title' }), el('p', t('intro')));
    const actions = el('div', null, { class: 'akoni-invite-actions' });
    for (const [label, view] of [['signup', 'signup'], ['login', 'login']]) {
      const button = el('button', t(label), { type: 'button', class: view === 'signup' ? 'akoni-primary' : 'akoni-secondary' });
      button.onclick = () => openAccess(view); actions.append(button);
    }
    const browse = el('button', t('browse'), { type: 'button', class: 'akoni-text-button' });
    browse.onclick = () => gate.dismiss();
    invitation.append(actions, browse, el('p', t('noPayment'), { class: 'akoni-small' }));
  }
  function renderHelp() {
    helpButton.textContent = t('help');
    const steps = el('ol'); t('steps').forEach(step => steps.append(el('li', step)));
    help.replaceChildren(closeButton(help), el('h2', t('helpTitle'), { id: 'akoni-help-title' }), steps, el('p', t('noPayment')), el('p', t('formal'), { class: 'akoni-small' }));
  }
  function renderSelection() {
    selection.replaceChildren(closeButton(selection), el('p', t('optical'), { class: 'akoni-eyebrow' }), el('h2', t('selection'), { id: 'akoni-selection-title' }));
    const order = window.INNOVA_ORDER_STORE.read();
    if (!order.items.length) selection.append(el('p', t('empty')));
    for (const item of order.items) {
      const row = el('article', null, { class: 'akoni-selection-row' });
      if (item.image) row.append(el('img', null, { src: item.image, alt: item.name }));
      const info = el('div'); info.append(el('strong', item.name || item.model), el('p', [item.sku, item.color].filter(Boolean).join(' · ')), el('p', `${t('qty')}: ${item.quantity}`)); row.append(info); selection.append(row);
    }
    selection.append(el('p', t('formal'), { class: 'akoni-small' }), el('p', t('noPayment')));
    if(window.INNOVA_QUOTE_UI)selection.append(window.INNOVA_QUOTE_UI.createButton());
    else selection.append(el('button', t('send'), { type: 'button', disabled: '', class: 'akoni-primary' }), el('p', t('review'), { class: 'akoni-small' }));
  }
  const gate = window.INNOVA_AKONI_CORE.create({
    brand, identity, schedule: (callback, delay) => window.setTimeout(callback, delay), clear: timer => window.clearTimeout(timer),
    authorize: async () => {
      const api = window.INNOVA_VERIFIED_ACCESS;
      if (!api?.validateSession) throw new Error('session_validation_unavailable');
      return api.validateSession();
    },
    invite: () => { if (document.querySelector('dialog[open]')) return false; renderInvitation(); if (!invitation.open) invitation.showModal(); return true; },
    hideInvitation: () => invitation.close(),
    openAccess: () => openAccess('choice'),
    commit: intent => {
      const order = window.INNOVA_ORDER_STORE.add(intent.item);
      const count = order.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
      frame?.contentWindow?.postMessage({ type: 'innova-customer:count', count }, sourceOrigin);
      dispatchEvent(new Event('storage')); return { id: intent.id, status: 'added', count };
    },
    added: () => message(t('added'))
  });
  const currentRoute=()=>brand==='balmain'?location.pathname.replace(/^\/balmain/,'')+location.search:(location.hash.slice(1)||'/');
  function context(route = currentRoute()) {
    document.body.dataset.akoniMode = mode; document.body.dataset.pilotBrand = brand; helpButton.hidden = mode !== 'b2b';
    document.querySelectorAll('.brand-catalog-dock__brands a').forEach(link => {
      const url = new URL(link.href);
      new URLSearchParams(location.search).forEach((value, key) => { if (['lang','gclid','fbclid','msclkid'].includes(key) || key.startsWith('utm_')) url.searchParams.set(key, value); });
      url.searchParams.set('mode', mode); link.href = url.href;
    });
    if (mode === 'b2c') { invitation.close(); help.close(); selection.close(); }
    gate.setContext({ mode, route });
  }
  window.INNOVA_BRAND_PILOT = window.INNOVA_AKONI_PILOT = {
    add: intent => gate.request(intent).catch(error => { message(t('failed')); throw error; }),
    openSelection: async () => {
      if (mode !== 'b2b') return;
      if (!identity() || identity().registrationRequired) { openAccess('choice'); return; }
      const owner = identity();
      try { await window.INNOVA_VERIFIED_ACCESS.validateSession(); }
      catch { selection.close(); message(t('failed')); openAccess('login'); return; }
      if (identity() !== owner || mode !== 'b2b') return;
      renderSelection(); if (!selection.open) selection.showModal();
    }
  };
  helpButton.onclick = () => { renderHelp(); help.showModal(); };
  invitation.addEventListener('cancel', () => gate.dismiss());
  addEventListener('innova-verified:closed', () => { if (!identity() || identity().registrationRequired) gate.cancel(); });
  addEventListener('innova-verified:changed', () => { selection.close(); gate.authChanged().catch(() => message(t('failed'))); });
  addEventListener('message', event => {
    if (event.source !== frame?.contentWindow || event.origin !== sourceOrigin) return;
    const data = event.data;
    if (data?.type === 'innova-boutique:akoni-mode' || (data?.type === 'innova-boutique:brand-mode' && data.brand===brand)) {
      mode = data.mode === 'b2c' ? 'b2c' : 'b2b';
      const url = new URL(location.href); url.searchParams.set('mode', mode); history.replaceState(null, '', url);
      if (['es', 'en', 'fr'].includes(data.lang)) lang = data.lang;
      renderHelp(); context();
    }
    if (data?.type === 'innova-brand-route' && data.brand === brand) context(String(data.route || '/'));
  });
  addEventListener('hashchange', () => context());
  addEventListener('innova-pilot:route',()=>{lang=window.INNOVA_LANGUAGE.locale;renderHelp();context();});
  renderHelp(); context();
})();
