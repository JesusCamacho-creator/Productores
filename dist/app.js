(() => {
  'use strict';
  const PIXEL_ID = '1922084565843594';
  const products = {
    'punto-de-quiebre': { id: 'punto-de-quiebre', name: 'Punto de Quiebre', value: 9.90 },
    'komvii-partners': { id: 'komvii-partners', name: 'Komvii Partners', value: 297 }
  };
  const product = document.body.dataset.product === 'komvii-partners'
    ? products['komvii-partners'] : products['punto-de-quiebre'];
  const isTest = new URLSearchParams(location.search).get('meta_test') === '1';
  let tracking = false;
  let pixelLoaded = false;
  let viewTracked = false;

  function cookie(name) {
    return document.cookie.split('; ').find(value => value.startsWith(name + '='))?.slice(name.length + 1) || '';
  }
  function loadPixel() {
    if (pixelLoaded) return;
    pixelLoaded = true;
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', PIXEL_ID);
    window.fbq('consent', 'grant');
  }
  function track(name) {
    if (!tracking) return;
    const eventId = `pdq_${crypto.randomUUID()}`;
    const customData = name === 'PageView' || name === 'Contact' ? {} : {
      content_name: product.name, content_ids: [product.id],
      content_type: 'product', currency: 'USD', value: product.value,
      ...(name === 'InitiateCheckout' ? { num_items: 1 } : {})
    };
    window.fbq('track', name, customData, { eventID: eventId });
    const payload = { event_name: name, event_id: eventId, event_source_url: location.origin + location.pathname,
      fbp: cookie('_fbp'), fbc: cookie('_fbc'), test: isTest };
    fetch('/.netlify/functions/meta-events', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload), keepalive: true, credentials: 'same-origin' })
      .then(response => response.json()).then(result => {
        if (isTest) console.info(`[${product.name} · Meta test]`, name, result);
      }).catch(() => {});
  }
  function startTracking() {
    if (tracking) return;
    tracking = true;
    loadPixel();
    window.fbq('consent', 'grant');
    const fbclid = new URLSearchParams(location.search).get('fbclid');
    if (fbclid && /^[A-Za-z0-9_.-]{1,500}$/.test(fbclid) && !cookie('_fbc')) {
      document.cookie = `_fbc=fb.1.${Date.now()}.${fbclid}; Max-Age=7776000; path=/; SameSite=Lax; Secure`;
    }
    track('PageView');
    const offer = document.querySelector('[data-track-offer]') || document.getElementById('acceso');
    if (!offer) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting) && !viewTracked && tracking) {
        viewTracked = true;
        track('ViewContent');
        observer.disconnect();
      }
    }, { threshold: 0.15 });
    observer.observe(offer);
  }
  document.querySelectorAll('.checkout').forEach(link => link.addEventListener('click', () => track('InitiateCheckout')));
  document.querySelectorAll('.whatsapp').forEach(link => link.addEventListener('click', () => track('Contact')));
  document.querySelectorAll('[data-open-dialog]').forEach(button => button.addEventListener('click', () => {
    document.getElementById(`${button.dataset.openDialog}-dialog`).showModal();
  }));
  document.querySelectorAll('.legal-dialog').forEach(dialog => {
    dialog.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target === dialog) {
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    }});
  });
  function propagateCheckoutParams() {
    const allowed = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id', 'fbclid', 'gclid'];
    const current = new URLSearchParams(location.search);
    let stored = {};
    try { stored = JSON.parse(sessionStorage.getItem('pdq_utm_v1') || '{}'); } catch {}
    const merged = { ...stored };
    for (const key of allowed) {
      const val = current.get(key);
      if (val) merged[key] = val.slice(0, 500);
    }
    try {
      if (Object.keys(merged).length) sessionStorage.setItem('pdq_utm_v1', JSON.stringify(merged));
    } catch {}
    if (!Object.keys(merged).length) return;
    document.querySelectorAll('a.checkout, a[href*="app.komvii.com/checkout"]').forEach(link => {
      try {
        const url = new URL(link.href);
        for (const [key, val] of Object.entries(merged)) {
          if (key !== 'src' && val) url.searchParams.set(key, val);
        }
        link.href = url.toString();
      } catch {}
    });
  }
  propagateCheckoutParams();
  document.getElementById('year').textContent = new Date().getFullYear();
  startTracking();
})();
