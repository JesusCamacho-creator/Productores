(() => {
  'use strict';
  const PIXEL_ID = '1922084565843594';
  const products = {
    'punto-de-quiebre': { id: 'punto-de-quiebre', name: 'Punto de Quiebre', value: 9.90 },
    'komvii-partners': { id: 'komvii-partners', name: 'Komvii Partners', value: 297 },
    'productores-premium': { id: 'productores-premium', name: 'Productores Premium', value: 15 }
  };
  const product = products[document.body.dataset.product] || products['punto-de-quiebre'];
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
  function startKomviiAnalytics() {
    try {
      if (navigator.webdriver) return;
      const ua = (navigator.userAgent || '').toLowerCase();
      if (/bot|crawler|spider|headlesschrome|lighthouse|facebookexternalhit|facebot|meta-externalagent|whatsapp|telegrambot/.test(ua)) return;
      const trackUrl = 'https://dashboard.komvii-afiliados.com/api/track?token=whk_1f571d9e731b419c8ec48dda63592ec0&funnel=producers';

      function detectDevice() {
        if (/ipad|tablet|playbook|silk/.test(ua) || (/android/.test(ua) && !/mobile/.test(ua)) || (/macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'tablet';
        if (/mobi|iphone|ipod|android|blackberry|iemobile|opera mini/.test(ua) || ((navigator.maxTouchPoints || 0) > 0 && window.innerWidth < 768)) return 'mobile';
        return 'desktop';
      }

      function caracasDay() {
        try {
          return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Caracas', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
        } catch {
          return new Date().toLocaleDateString('en-CA');
        }
      }

      const memStore = {};
      function getFlag(k) {
        try { return localStorage.getItem(k); } catch {
          try { return sessionStorage.getItem(k); } catch { return memStore[k] || null; }
        }
      }
      function setFlag(k, v) {
        try { localStorage.setItem(k, v); } catch {
          try { sessionStorage.setItem(k, v); } catch { memStore[k] = v; }
        }
      }

      function postEvent(payload, preferBeacon) {
        const body = JSON.stringify(payload);
        if (preferBeacon && navigator.sendBeacon) {
          try {
            if (navigator.sendBeacon(trackUrl, new Blob([body], { type: 'text/plain;charset=UTF-8' }))) return;
          } catch {}
        }
        fetch(trackUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body,
          keepalive: true
        }).catch(() => {});
      }

      function init() {
        const dev = detectDevice();
        let currentPage = window.location.pathname || '/';
        let visibleMs = 0;
        let visibleSince = document.visibilityState === 'hidden' ? null : Date.now();
        let sentFirstSample = false;
        let sentUnder30 = false;
        let upgradedOver30 = false;
        let flushedSec = 0;
        let lastCheckoutAt = 0;

        function sendPageView(page) {
          const now = Date.now();
          const prev = window.__kvLastPv;
          if (prev && prev.page === page && now - prev.ts < 2000) return;
          window.__kvLastPv = { page, ts: now };

          const day = caracasDay();
          const uKey = 'kv_u_producers_' + day;
          const pKey = 'kv_p_producers_' + page + '_' + day;
          const isNew = !getFlag(uKey);
          const isPageNew = !getFlag(pKey);
          if (isNew) setFlag(uKey, '1');
          if (isPageNew) setFlag(pKey, '1');

          postEvent({
            event: 'pageview',
            page,
            referrer: document.referrer || '',
            query: window.location.search || '',
            unique: isNew,
            pageUnique: isPageNew,
            device: dev,
            funnel: 'producers'
          }, false);
        }

        function flushEngagement(preferBeacon) {
          const now = Date.now();
          if (visibleSince !== null) {
            visibleMs += Math.max(0, now - visibleSince);
            visibleSince = document.visibilityState === 'hidden' ? null : now;
          }
          const totalSec = Math.min(3600, Math.round(visibleMs / 1000));
          const delta = Math.max(0, totalSec - flushedSec);
          if (!sentFirstSample && totalSec === 0 && !preferBeacon) return;
          if (sentFirstSample && delta < 1 && !(sentUnder30 && !upgradedOver30 && totalSec >= 30)) return;

          const isFirst = !sentFirstSample;
          const isUpgrade = !isFirst && sentUnder30 && !upgradedOver30 && totalSec >= 30;
          sentFirstSample = true;
          if (isFirst && totalSec < 30) sentUnder30 = true;
          if (isUpgrade) upgradedOver30 = true;
          flushedSec = totalSec;

          postEvent({
            event: 'engagement',
            page: currentPage,
            device: dev,
            durationSeconds: totalSec,
            deltaSeconds: delta,
            under30s: totalSec < 30,
            isFirstSample: isFirst,
            upgradedOver30s: isUpgrade,
            funnel: 'producers'
          }, preferBeacon);
        }

        function onRouteChange() {
          const nextPage = window.location.pathname || '/';
          if (nextPage === currentPage) return;
          flushEngagement(true);
          currentPage = nextPage;
          visibleMs = 0;
          visibleSince = document.visibilityState === 'hidden' ? null : Date.now();
          sentFirstSample = false;
          sentUnder30 = false;
          upgradedOver30 = false;
          flushedSec = 0;
          sendPageView(currentPage);
        }

        sendPageView(currentPage);

        const timer = window.setInterval(() => {
          if (document.visibilityState !== 'hidden') flushEngagement(false);
        }, 30000);

        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'hidden') {
            flushEngagement(true);
          } else {
            visibleSince = Date.now();
          }
        });
        window.addEventListener('pagehide', () => {
          window.clearInterval(timer);
          flushEngagement(true);
        });
        window.addEventListener('popstate', onRouteChange);

        if (!window.__kvHistoryHooked) {
          window.__kvHistoryHooked = true;
          const origPush = history.pushState;
          const origReplace = history.replaceState;
          history.pushState = function() {
            origPush.apply(this, arguments);
            window.dispatchEvent(new Event('kv:routechange'));
          };
          history.replaceState = function() {
            origReplace.apply(this, arguments);
            window.dispatchEvent(new Event('kv:routechange'));
          };
        }
        window.addEventListener('kv:routechange', onRouteChange);

        function sendCheckout() {
          const now = Date.now();
          if (now - lastCheckoutAt < 1500) return;
          lastCheckoutAt = now;
          postEvent({ event: 'checkout_initiated', page: currentPage, device: dev, funnel: 'producers' }, true);
        }
        window.trackKomviiCheckout = sendCheckout;
        document.addEventListener('click', event => {
          const target = event.target && event.target.closest ? event.target.closest('[data-track-checkout]') : null;
          if (target) sendCheckout();
        });
      }

      if (document.prerendering) {
        document.addEventListener('prerenderingchange', init, { once: true });
      } else {
        init();
      }
    } catch {}
  }
  propagateCheckoutParams();
  document.getElementById('year').textContent = new Date().getFullYear();
  startTracking();
  startKomviiAnalytics();
})();
