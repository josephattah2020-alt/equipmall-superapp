(function () {
  if (window.__EQM_TRUST_R81__) return;
  window.__EQM_TRUST_R81__ = true;
  var DOCS = {
    legal: { t: 'Mentions Legales — HORIZONXPERT', b: '<p><b>Editeur :</b> HORIZONXPERT (Proprietaire et exploitant d\'EQUIPMALL), Carrefour 4e zone, Didogome Wessome, Lome, Togo.</p><p><b>N° RCCM :</b> TG-LFW-01-2025-A10-00914 | <b>NIF :</b> 1002020014</p><p><b>Contact :</b> horizonxpert1@gmail.com | +228 92 36 67 89</p>' },
    cgv: { t: 'CGV & Regles B2B', b: '<ul><li><b>COD Capitale :</b> Paiement a la livraison en capitale.</li><li><b>Province (10 %) :</b> Acompte 10 % pour envoi par autocar.</li><li><b>B2B/B2G :</b> Proforma & Lettre d\'Intention (LOI).</li></ul>' },
    privacy: { t: 'Confidentialite', b: '<p>Donnees utilisees uniquement pour vos commandes et devis HORIZONXPERT.</p>' },
    investor: { t: 'EQUIPMALL V6 — Investisseurs', b: '<p>766+ offres, 3 pays pilotes, 46 marques officielles, 12 langues hors ligne.</p>' }
  };
  function openDoc(key) {
    var d = DOCS[key] || DOCS.legal, m = document.getElementById('eqm-trust-modal');
    if (!m) { m = document.createElement('div'); m.id = 'eqm-trust-modal'; m.style.cssText = 'position:fixed;inset:0;z-index:9998;background:rgba(15,23,42,.72);display:flex;align-items:center;justify-content:center;padding:14px'; m.onclick = function (e) { if (e.target === m) m.style.display = 'none'; }; document.body.appendChild(m); }
    var tabs = [['legal','Mentions Legales'],['cgv','CGV & B2B'],['privacy','Confidentialite'],['investor','Investisseurs']].map(function (x) {
      var a = x[0] === key; return '<button type="button" data-tdoc="' + x[0] + '" style="padding:5px 10px;border-radius:999px;border:1px solid ' + (a?'#0F172A':'#CBD5E1') + ';background:' + (a?'#0F172A':'#fff') + ';color:' + (a?'#fff':'#334155') + ';font-size:12px;cursor:pointer">' + x[1] + '</button>';
    }).join('');
    m.innerHTML = '<div style="background:#fff;color:#0F172A;max-width:720px;width:100%;max-height:88vh;overflow-y:auto;border-radius:16px;padding:20px;font-family:system-ui,sans-serif"><div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #E2E8F0;padding-bottom:10px;margin-bottom:12px"><h3 style="margin:0;font-size:17px">' + d.t + '</h3><button type="button" id="eqm-tm-x" style="border:1px solid #CBD5E1;background:#fff;border-radius:8px;padding:5px 11px;cursor:pointer;font-weight:700">Fermer</button></div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">' + tabs + '</div><div style="font-size:14px;line-height:1.6;color:#334155">' + d.b + '</div></div>';
    m.style.display = 'flex';
    document.getElementById('eqm-tm-x').onclick = function () { m.style.display = 'none'; };
    m.querySelectorAll('[data-tdoc]').forEach(function (b) { b.onclick = function () { openDoc(b.getAttribute('data-tdoc')); }; });
  }
  function injectProofBar() {
    var ft = document.querySelector('footer'); if (!ft || document.getElementById('eqm-pilot-proof-bar')) return;
    var sec = document.createElement('section'); sec.id = 'eqm-pilot-proof-bar';
    sec.style.cssText = 'max-width:1200px;margin:20px auto 0;padding:18px 16px;background:linear-gradient(135deg,#0F172A,#1E293B);color:#fff;border-radius:16px 16px 0 0;font-family:system-ui,sans-serif';
    var kpis = [['766+','Offres catalogue natif'],['3 Pays Pilotes','Togo · Senegal · Mali'],['46 Marques','Logos 100 % officiels'],['COD / 10% / LOI','Regles terrain verifiees']].map(function (k) {
      return '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:10px;padding:10px 12px"><div style="font-size:16px;font-weight:800;color:#FF4500">' + k[0] + '</div><div style="font-size:12px;color:#CBD5E1">' + k[1] + '</div></div>';
    }).join('');
    sec.innerHTML = '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px"><div><div style="font-size:11px;font-weight:700;color:#FF4500;text-transform:uppercase">HORIZONXPERT · PREUVES PILOTES & GARANTIES</div><h3 style="margin:2px 0 0;font-size:17px">Un ecosysteme commercial verifie pour l\'Afrique de l\'Ouest</h3></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" data-open-doc="cgv" style="background:#FF4500;color:#0F172A;border:0;border-radius:8px;padding:7px 12px;font-weight:700;font-size:12px;cursor:pointer">CGV & B2B</button><button type="button" data-open-doc="investor" style="background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.22);border-radius:8px;padding:7px 12px;font-weight:600;font-size:12px;cursor:pointer">Investisseurs</button><button type="button" data-open-doc="legal" style="background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.22);border-radius:8px;padding:7px 12px;font-weight:600;font-size:12px;cursor:pointer">Mentions Legales</button></div></div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px">' + kpis + '</div>';
    ft.parentNode.insertBefore(sec, ft);
    sec.querySelectorAll('[data-open-doc]').forEach(function (b) { b.onclick = function () { openDoc(b.getAttribute('data-open-doc')); }; });
  }
  window.EQM_OPEN_DOC = openDoc;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectProofBar); else injectProofBar();
  setTimeout(injectProofBar, 1200);

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-action="choose-plan"]');
    if (!b) return;
    var plan = b.getAttribute('data-plan') || '';
    if (!plan || plan === 'Gratuit' || plan === 'Enterprise') return;
    var acc = null;
    try { acc = JSON.parse(localStorage.getItem('eqm_account') || 'null'); } catch (_) {}
    if (!acc) return;
    var msg = encodeURIComponent('Bonjour EQUIPMALL, je souhaite activer le plan ' + plan + ' (' + (b.getAttribute('data-kind') || 'seller') + ') pour ' + (acc.email || '') + '.');
    setTimeout(function () {
      if (confirm('Mode Pilote : quotas ' + plan + ' actifs en test local.\n\nPour une activation réelle, ouvrir WhatsApp ?')) {
        window.location.href = 'https://wa.me/22892366789?text=' + msg;
      }
    }, 150);
  });

})();
