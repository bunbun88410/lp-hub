(() => {
  'use strict';
  // 級を選ぶと、申込ボタン・LINEに入る文・料金の並びが変わる。?g=1 か #plan-1 で開くと、その級が選ばれた状態になる
  const $ = s => [...document.querySelectorAll(s)], params = new URLSearchParams(location.search);
  const clean = s => (s || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60);
  // 入口の印：これまでのページ（boki-integrated-runtime.js）と同じ決まり・同じ保存キー
  function readReferrer() {
    try {
      if (!document.referrer) return '';
      const h = new URL(document.referrer).hostname.toLowerCase().replace(/^www\./, '');
      if (/(^|\.)sujilab\.net$/.test(h)) return '';
      const rules = [[/^t\.co$/, 'x-tco'], [/(^|\.)(x|twitter)\.com$/, 'x-web'], [/(^|\.)(youtube\.com|youtu\.be)$/, 'youtube'], [/(^|\.)(line\.me|lin\.ee)$/, 'line'], [/(^|\.)ukkarihachibee\.com$/, 'blog'], [/(^|\.)note\.com$/, 'note'], [/(^|\.)google\.[a-z.]+$/, 'google'], [/(^|\.)yahoo\.(co\.jp|com)$/, 'yahoo'], [/(^|\.)bing\.com$/, 'bing'], [/(^|\.)(chatgpt\.com|openai\.com)$/, 'chatgpt'], [/(^|\.)amazon\.(co\.jp|com)$/, 'kindle']];
      return rules.find(([p]) => p.test(h))?.[1] || clean('ref-' + h.replace(/\./g, '_'));
    } catch (_) { return ''; }
  }
  let ref = params.get('utm_source') ? clean([params.get('utm_source'), params.get('utm_medium')].filter(Boolean).join('-')) : readReferrer();
  try { if (ref) sessionStorage.setItem('entry_ref', ref); else ref = clean(sessionStorage.getItem('entry_ref')); } catch (_) {}
  $('.payment-link').forEach(a => { const u = new URL(a.href); if (ref) u.searchParams.set('client_reference_id', ref); a.href = u.toString(); });
  const production = /(^|\.)sujilab\.net$/.test(location.hostname);
  const event = (name, fields) => { if (production && typeof window.gtag === 'function') window.gtag('event', name, { ...fields, entry_ref: ref || 'direct', lp: 'ad1' }); };

  const phone = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent), hashGrade = () => (location.hash.match(/^#plan-([123])$/) || [])[1];
  let g = hashGrade() || params.get('g') || '';
  if (!['1', '2', '3'].includes(g)) g = '';
  function draw() {
    const msg = g ? g + '級伴走 無料面談 希望' : '伴走 無料面談 希望';
    $('.pick button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.g === g)));
    $('[data-card]').forEach(c => { const on = c.dataset.card === g; c.classList.toggle('on', on); c.querySelector('.sel').hidden = !on; if (on) c.parentElement.prepend(c); });
    $('[data-only]').forEach(d => { d.hidden = !!g && d.dataset.only !== g; });
    $('[data-msg]').forEach(x => { x.textContent = msg; });
    $('[data-line]').forEach(a => {
      a.textContent = (g ? g + '級の' : '') + '無料30分面談をLINEで申し込む';
      a.href = phone ? 'https://line.me/R/oaMessage/%40407uukcm/?' + encodeURIComponent(msg) : 'https://lin.ee/wDWTB5b';
    });
  }
  $('.pick button').forEach(b => b.addEventListener('click', () => { g = b.dataset.g; draw(); document.getElementById('live').textContent = g + '級を選びました。申込ボタンと料金が' + g + '級になりました。'; event('boki_grade_select', { grade: 'boki' + g }); }));
  addEventListener('hashchange', () => { const n = hashGrade(); if (n) { g = n; draw(); } jump(); });
  draw();
  // #plan-2 や #refund で来た時：その場所まで動かし、折りたたみなら開く
  function jump() { const t = location.hash && document.getElementById(location.hash.slice(1)); if (t) { if (t.tagName === 'DETAILS') t.open = true; t.scrollIntoView(); } }
  jump();
  $('[data-line]').forEach(a => a.addEventListener('click', () => event('boki_consult_click', { grade: g ? 'boki' + g : 'none', place: a.dataset.place })));
  $('[data-fallback]').forEach(a => a.addEventListener('click', () => event('boki_consult_click', { grade: g ? 'boki' + g : 'none', place: 'fallback' })));
  $('.payment-link').forEach(a => a.addEventListener('click', () => event('boki_checkout_click', { grade: a.dataset.grade, plan: a.dataset.plan })));
  // 画面の中に申込ボタンが無い時だけ、下の固定ボタンを出す
  const fix = document.getElementById('fix'), seen = new Set();
  if ('IntersectionObserver' in window) {
    const o = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); fix.hidden = seen.size > 0; });
    $('.btn').filter(b => !fix.contains(b)).forEach(b => o.observe(b));
  } else fix.hidden = false;
})();
