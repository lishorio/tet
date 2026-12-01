(() => {
  'use strict';
  const key = 'texturefloor_analytics_consent_v1';
  const duration = 180 * 24 * 60 * 60 * 1000;
  const banner = document.getElementById('cookie-banner');
  const settings = document.getElementById('cookie-settings');
  const accept = document.getElementById('cookie-accept');
  const reject = document.getElementById('cookie-reject');
  let started = false;
  let allowed = false;
  window.textureAnalyticsAllowed = false;
  window.disableYaCounter114797211 = true;
  function readChoice() {
    try {
      const record = JSON.parse(localStorage.getItem(key));
      if (record && ['yes','no'].includes(record.choice) && Number.isFinite(record.time) && Date.now() >= record.time && Date.now() - record.time < duration) return record.choice;
    } catch (_) {}
    return null;
  }
  function remember(choice) {
    try { localStorage.setItem(key, JSON.stringify({choice, time: Date.now()})); } catch (_) {}
  }
  function startAnalytics() {
    if (started || !allowed) return;
    started = true;
    window.disableYaCounter114797211 = false;
    window.textureAnalyticsAllowed = true;
    window.ym = window.ym || function() { (window.ym.a = window.ym.a || []).push(arguments); };
    window.ym.l = Date.now();
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://mc.yandex.ru/metrika/tag.js?id=114797211';
    document.head.appendChild(tag);
    window.ym(114797211, 'init', {ssr:true, webvisor:false, clickmap:true, referrer:document.referrer, url:location.href, accurateTrackBounce:true, trackLinks:true});
  }
  function hideBanner() {
    if (banner) banner.hidden = true;
  }
  function showBanner(focus) {
    if (!banner) return;
    banner.hidden = false;
    if (focus) reject?.focus();
  }
  function choose(choice) {
    remember(choice);
    allowed = choice === 'yes';
    hideBanner();
    if (allowed) { startAnalytics(); return; }
    window.textureAnalyticsAllowed = false;
    window.disableYaCounter114797211 = true;
    if (started) {
      // A new document prevents an already loaded counter from continuing to run.
      // Previously transmitted data and third-party cookies are not erased by this.
      location.reload();
    }
  }
  accept?.addEventListener('click', () => choose('yes'));
  reject?.addEventListener('click', () => choose('no'));
  settings?.addEventListener('click', () => showBanner(true));
  const choice = readChoice();
  allowed = choice === 'yes';
  if (allowed) startAnalytics();
  if (!choice || location.hash === '#cookie-settings') showBanner(false);
  window.addEventListener('storage', e => {
    if (e.key !== key && e.key !== null) return;
    const next = readChoice();
    if (started && next !== 'yes') {
      window.textureAnalyticsAllowed = false;
      window.disableYaCounter114797211 = true;
      location.reload();
    } else if (next === 'yes') {
      allowed = true; hideBanner(); startAnalytics();
    } else if (next === 'no') {
      allowed = false; hideBanner();
    } else showBanner(false);
  });
  // The map is a separate, optional third-party service. No network request before the user's click.
  const map = document.getElementById('store-map');
  const placeholder = document.getElementById('map-placeholder');
  document.getElementById('load-store-map')?.addEventListener('click', () => {
    if (!map || !map.dataset.src) return;
    map.src = map.dataset.src;
    map.hidden = false;
    if (placeholder) placeholder.hidden = true;
  });
})();
