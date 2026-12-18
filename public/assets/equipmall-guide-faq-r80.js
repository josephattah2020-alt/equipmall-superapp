(function () {
  if (window.__EQM_GUIDE_R80__) return;
  window.__EQM_GUIDE_R80__ = true;
  var DATA = null, curScene = 0, timer = null, catFilter = 'Tous';

  function loadData() {
    if (DATA) return Promise.resolve(DATA);
    return fetch('/data/equipmall_guide_faq.json?v=80')
      .then(function (r) { return r.json(); })
      .then(function (d) { DATA = d; return d; });
  }

  function injectStyles() {
    if (document.getElementById('eqm-guide-r80-css')) return;
    var st = document.createElement('style');
    st.id = 'eqm-guide-r80-css';
    st.textContent =
      '#eqm-guide-modal{position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,.72);display:none;align-items:center;justify-content:center;padding:12px;backdrop-filter:blur(4px)}' +
      '#eqm-guide-box{background:#fff;color:#0F172A;width:100%;max-width:920px;max-height:92vh;overflow-y:auto;border-radius:18px;box-shadow:0 24px 60px rgba(0,0,0,.35);padding:20px;font-family:system-ui,-apple-system,sans-serif}' +
      '.eqm-g-head{display:flex;justify-content:space-between;align-items:center;gap:10px;border-bottom:1px solid #E2E8F0;padding-bottom:12px;margin-bottom:16px}' +
      '.eqm-g-player{background:linear-gradient(135deg,#0F172A,#1E293B);color:#fff;border-radius:14px;padding:18px;margin-bottom:16px}' +
      '.eqm-g-tabs{display:flex;gap:8px;overflow-x:auto;padding:8px 0}' +
      '.eqm-g-tab{border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:#E2E8F0;padding:6px 12px;border-radius:999px;font-size:12px;cursor:pointer;white-space:nowrap}' +
      '.eqm-g-tab.active{background:#F59E0B;color:#0F172A;border-color:#F59E0B;font-weight:700}' +
      '.eqm-g-faq{border:1px solid #E2E8F0;border-radius:12px;margin-bottom:8px;overflow:hidden}' +
      '.eqm-g-faq button{width:100%;text-align:left;background:#F8FAFC;border:0;padding:12px 14px;font-weight:600;color:#0F172A;cursor:pointer;display:flex;justify-content:space-between;align-items:center}' +
      '.eqm-g-faq .ans{display:none;padding:12px 14px;font-size:13.5px;line-height:1.5;color:#334155;background:#fff;border-top:1px solid #E2E8F0}' +
      '.eqm-g-faq.open .ans{display:block}' +
      '#eqm-guide-fab{position:fixed;left:14px;bottom:76px;z-index:990;background:#0F172A;color:#fff;border:1px solid rgba(255,255,255,.2);border-radius:999px;padding:5px 9px;font-size:11px;opacity:.9;font-weight:700;box-shadow:0 8px 20px rgba(15,23,42,.28);cursor:pointer;display:flex;align-items:center;gap:6px}';
    document.head.appendChild(st);
  }

  function renderModal(d) {
    var box = document.getElementById('eqm-guide-box');
    var sc = d.scenes[curScene] || d.scenes[0];
    var qEl = document.getElementById('eqm-faq-q');
    var q = qEl ? qEl.value.trim().toLowerCase() : '';
    var cats = ['Tous'].concat(Array.from(new Set(d.faq.map(function (x) { return x.cat; }))));
    var faqs = d.faq.filter(function (x) {
      return (catFilter === 'Tous' || x.cat === catFilter) &&
        (!q || x.q.toLowerCase().indexOf(q) >= 0 || x.a.toLowerCase().indexOf(q) >= 0);
    });
    box.innerHTML =
      '<div class="eqm-g-head"><div><div style="font-size:11px;font-weight:700;color:#D97706;text-transform:uppercase">Centre d\'aide EQUIPMALL</div>' +
      '<h2 style="margin:2px 0;font-size:18px">' + d.title + '</h2></div>' +
      '<button type="button" id="eqm-g-close" style="border:1px solid #CBD5E1;background:#fff;border-radius:10px;padding:6px 12px;font-weight:700;cursor:pointer">Fermer</button></div>' +
      '<div class="eqm-g-player">' +
      '<video id="eqm-tuto-vid" controls playsinline style="width:100%;max-height:260px;border-radius:10px;background:#020617;display:none" src="' + d.video_url + '"></video>' +
      '<div id="eqm-tuto-sim"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
      '<span style="background:#F59E0B;color:#0F172A;font-weight:800;font-size:11px;padding:3px 9px;border-radius:999px">' + sc.time + ' · ' + sc.tag + '</span>' +
      '<button type="button" id="eqm-sim-play" style="background:rgba(255,255,255,.14);color:#fff;border:0;border-radius:8px;padding:5px 10px;font-size:12px;cursor:pointer">' + (timer ? 'Pause' : 'Lecture auto') + '</button></div>' +
      '<h3 style="margin:10px 0 6px;font-size:17px;color:#fff">' + sc.title + '</h3>' +
      '<p style="margin:0;font-size:13.5px;line-height:1.5;color:#CBD5E1">' + sc.desc + '</p></div>' +
      '<div class="eqm-g-tabs">' + d.scenes.map(function (s, i) {
        return '<button type="button" class="eqm-g-tab ' + (i === curScene ? 'active' : '') + '" data-sc="' + i + '">' + s.tag + '</button>';
      }).join('') + '</div></div>' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px">' +
      '<h3 style="margin:0;font-size:16px">Questions frequentes (FAQ)</h3>' +
      '<input id="eqm-faq-q" value="' + q.replace(/"/g, '&quot;') + '" placeholder="Rechercher dans la FAQ..." style="padding:7px 12px;border:1px solid #CBD5E1;border-radius:10px;font-size:13px;min-width:210px"></div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">' + cats.map(function (c) {
        var act = c === catFilter;
        return '<button type="button" data-cat="' + c + '" style="padding:5px 11px;border-radius:999px;border:1px solid ' + (act ? '#0F172A' : '#CBD5E1') + ';background:' + (act ? '#0F172A' : '#fff') + ';color:' + (act ? '#fff' : '#334155') + ';font-size:12px;cursor:pointer">' + c + '</button>';
      }).join('') + '</div>' +
      faqs.map(function (f) {
        return '<div class="eqm-g-faq"><button type="button"><span>' + f.q + '</span><span>+</span></button><div class="ans">' + f.a + '</div></div>';
      }).join('');

    var v = document.getElementById('eqm-tuto-vid');
    v.onloadeddata = function () { v.style.display = 'block'; };
    document.getElementById('eqm-g-close').onclick = closeGuide;
    document.getElementById('eqm-sim-play').onclick = function () {
      if (timer) { clearInterval(timer); timer = null; renderModal(d); }
      else { timer = setInterval(function () { curScene = (curScene + 1) % d.scenes.length; renderModal(d); }, 4500); renderModal(d); }
    };
    box.querySelectorAll('[data-sc]').forEach(function (b) {
      b.onclick = function () { curScene = +b.getAttribute('data-sc'); renderModal(d); };
    });
    box.querySelectorAll('[data-cat]').forEach(function (b) {
      b.onclick = function () { catFilter = b.getAttribute('data-cat'); renderModal(d); };
    });
    box.querySelectorAll('.eqm-g-faq button').forEach(function (b) {
      b.onclick = function () { b.parentNode.classList.toggle('open'); };
    });
    var inp = document.getElementById('eqm-faq-q');
    inp.oninput = function () { renderModal(d); document.getElementById('eqm-faq-q').focus(); };
  }

  function openGuide() {
    injectStyles();
    var m = document.getElementById('eqm-guide-modal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'eqm-guide-modal';
      m.innerHTML = '<div id="eqm-guide-box"></div>';
      m.onclick = function (e) { if (e.target === m) closeGuide(); };
      document.body.appendChild(m);
    }
    m.style.display = 'flex';
    loadData().then(renderModal);
  }

  function closeGuide() {
    if (timer) { clearInterval(timer); timer = null; }
    var m = document.getElementById('eqm-guide-modal');
    if (m) m.style.display = 'none';
  }

  function init() {
    injectStyles();
    if (!document.getElementById('eqm-guide-fab')) {
      var fab = document.createElement('button');
      fab.id = 'eqm-guide-fab';
      fab.type = 'button';
      fab.innerHTML = '? Guide';
      fab.onclick = openGuide;
      document.body.appendChild(fab);
    }
    if (location.hash === '#/guide' || location.hash === '#/faq') openGuide();
  }

  window.addEventListener('hashchange', function () {
    if (location.hash === '#/guide' || location.hash === '#/faq') openGuide();
  });
  window.EQM_OPEN_GUIDE = openGuide;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
