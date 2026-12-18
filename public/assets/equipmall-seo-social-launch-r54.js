/* EQUIPMALL R54 — SEO Dynamique, Partage Réseaux Sociaux (OG/WhatsApp/FB/LinkedIn/X),
   Mode Ouverture Publique (Pré-API) & Conformité RGPD/UEMOA — HORIZONXPERT */
(function () {
  'use strict';
  if (window.__EQM_SEO_SOCIAL_R54__) return;
  window.__EQM_SEO_SOCIAL_R54__ = true;

  const DEFAULT_ORIGIN = (location.protocol === 'http:' || location.protocol === 'https:')
    ? (location.hostname === '127.0.0.1' || location.hostname === 'localhost'
        ? 'https://equipmall-horizonxpert.netlify.app'
        : location.origin)
    : 'https://equipmall-horizonxpert.netlify.app';

  const BRAND = {
    name: 'EQUIPMALL',
    parent: 'HORIZONXPERT',
    city: 'Lomé, Togo',
    siteUrl: DEFAULT_ORIGIN,
    ogImage: DEFAULT_ORIGIN + '/assets/og-equipmall-share.jpg',
    title: 'EQUIPMALL — Super-Marketplace Industrielle, Matériaux, Import-Export & FinTech en Afrique',
    description: 'Achetez équipements industriels, matériaux BTP, énergie solaire, matières premières et importez de Chine/Monde vers 10+ pays africains. Mode Diaspora, Paiement Escrow BCEAO & Tontines.',
    keywords: [
      'EQUIPMALL', 'HORIZONXPERT', 'marketplace Afrique', 'équipements industriels Afrique',
      'matériaux de construction Togo Lomé', 'BTP Afrique de l’Ouest', 'énergie solaire Afrique',
      'import Chine Afrique', 'achat diaspora africaine', 'livraison famille Afrique',
      'paiement sécurisé escrow BCEAO', 'tontine équipement', 'fournisseurs vérifiés Afrique',
      'B2B B2C B2G Afrique', 'engins BTP', 'groupes électrogènes', 'conteneur fret Afrique'
    ]
  };

  const SHARE_TARGETS = [
    { id: 'home', label: 'Accueil EQUIPMALL (Général)', path: '/', title: BRAND.title },
    { id: 'diaspora', label: 'Mode Diaspora (Commander pour un proche en Afrique)', path: '/?mode=diaspora', title: 'EQUIPMALL Diaspora — Commandez depuis l’Europe/USA/Canada, livré à vos proches en Afrique' },
    { id: 'equipment', label: 'Division EQUIPMENT (Engins, Solaire, Machines)', path: '/?section=equipment', title: 'EQUIPMALL Equipment — Engins BTP, Énergie Solaire & Machines Industrielles' },
    { id: 'materials', label: 'Division MATERIALS (Ciment, Fer, Acier, BTP)', path: '/?section=materials', title: 'EQUIPMALL Materials — Matériaux de Construction & Matières Premières en Gros' },
    { id: 'import', label: 'Importer ce produit pour moi (Chine / Europe / Monde)', path: '/?module=import-pour-moi', title: 'EQUIPMALL Global Trade — Service Importer pour moi & Calculateur Landed Cost' },
    { id: 'fintech', label: 'FinTech, Escrow BCEAO & Tontines d’Acquisition', path: '/?module=fintech-tontines', title: 'EQUIPMALL FinTech — Paiement Escrow Sécurisé, E-Livret & Tontines' }
  ];

  const READY_POSTS = {
    whatsapp_fr: `🚀 *Découvrez EQUIPMALL par HORIZONXPERT !*\nLa Super-Marketplace B2B · B2C · B2G pour l'Afrique et la Diaspora :\n✅ Équipements industriels, solaire, engins BTP & matériaux de construction\n✅ Service « Importer pour moi » (Chine, Europe, Monde → Afrique)\n✅ *Mode Diaspora* : commandez depuis l'étranger, livré à vos proches au Togo et dans 10+ pays africains\n✅ Paiement sécurisé Escrow, Tontines & Fournisseurs vérifiés\n\n👉 Visitez maintenant : {{URL}}\n#EQUIPMALL #HORIZONXPERT #Afrique #Togo #DiasporaAfricaine #BTP #ImportExport`,
    facebook_fr: `🌍 EQUIPMALL est désormais ouvert au public !\n\nQue vous soyez une entreprise, un artisan, une institution ou membre de la Diaspora africaine, EQUIPMALL réunit sur une seule plateforme :\n• Équipements industriels, solaires, agricoles & BTP\n• Matériaux de construction & matières premières en gros\n• Import sur mesure (Chine / Europe / Dubaï) avec estimation du coût rendu (Landed Cost)\n• Paiement sécurisé sous séquestre (Escrow), Tontines d'acquisition & Livraison locale vérifiée\n\n🔎 Testez la plateforme et demandez votre premier devis gratuit dès aujourd'hui :\n👉 {{URL}}\n\n#EQUIPMALL #HORIZONXPERT #MarketplaceAfrique #BTP #EnergieSolaire #Togo #CoteDIvoire #Senegal #Benin #DiasporaAfricaine`,
    linkedin_fr: `Nous ouvrons officiellement au public l'écosystème EQUIPMALL (HORIZONXPERT), conçu pour structurer l'approvisionnement B2B, B2C et B2G en Afrique de l'Ouest et centrale.\n\nQuatre piliers opérationnels dès aujourd'hui :\n1. EQUIPMENT & MATERIALS : accès multi-pays aux équipements industriels, solaires et matériaux BTP.\n2. GLOBAL TRADE : service « Importer pour moi » et calculateur Landed Cost (11 Incoterms).\n3. MODE DIASPORA : commande internationale sécurisée avec livraison directe au bénéficiaire local.\n4. CONFIANCE & CONFORMITÉ : architecture Escrow inspirée des standards BCEAO, vérification documentaire QR SHA-256 et accompagnement humain dédié.\n\nDécouvrez la plateforme : {{URL}}\n\n#EQUIPMALL #HORIZONXPERT #B2BAfrica #SupplyChainAfrica #TradeTech #Lome #UEMOA #AfricaTech`,
    x_en: `🚀 Meet EQUIPMALL by HORIZONXPERT — Africa's B2B/B2C/B2G Industrial, Construction Materials, Global Import & Diaspora Marketplace.\n\n✅ 10+ African markets\n✅ Diaspora-to-Home delivery\n✅ Escrow-backed procurement & Landed Cost calculator\n\nExplore now 👉 {{URL}}\n#EQUIPMALL #AfricaTech #B2BAfrica #AfricanDiaspora #SupplyChain`
  };

  function setMeta(attr, key, val) {
    if (!val) return;
    let el = document.head.querySelector(`meta[${attr}="${key}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', val);
  }

  function updateDynamicSEO(opts) {
    const title = (opts && opts.title) || BRAND.title;
    const desc = (opts && opts.description) || BRAND.description;
    const url = (opts && opts.url) || BRAND.siteUrl + '/';
    document.title = title;
    setMeta('name', 'description', desc);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', desc);
    setMeta('property', 'og:url', url);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', desc);
  }

  function buildShareUrl(path, source) {
    const base = BRAND.siteUrl.replace(/\/$/, '') + (path || '/');
    const sep = base.includes('?') ? '&' : '?';
    return `${base}${sep}utm_source=${encodeURIComponent(source)}&utm_medium=social&utm_campaign=public_launch`;
  }

  function injectStyles() {
    if (document.getElementById('eqm-r54-seo-css')) return;
    const st = document.createElement('style');
    st.id = 'eqm-r54-seo-css';
    st.textContent = `
      #eqm-r54-fab {
        position: fixed; left: 14px; bottom: 132px; z-index: 9992;
        display: inline-flex; align-items: center; gap: 7px;
        background: linear-gradient(135deg, #092E5C, #0f468a); color: #fff;
        border: 1.5px solid #F5C400; border-radius: 999px;
        padding: 9px 14px; font: 700 12.5px/1 system-ui, -apple-system, sans-serif;
        box-shadow: 0 8px 22px rgba(6,28,61,0.32); cursor: pointer;
        transition: transform .18s ease, box-shadow .18s ease;
      }
      #eqm-r54-fab:hover { transform: translateY(-2px); box-shadow: 0 10px 26px rgba(6,28,61,0.42); }
      #eqm-r54-fab .dot { width: 8px; height: 8px; border-radius: 50%; background: #16845B; box-shadow: 0 0 0 3px rgba(22,132,91,0.35); }
      #eqm-r54-modal-bg {
        position: fixed; inset: 0; z-index: 10050; background: rgba(6,28,61,0.72);
        backdrop-filter: blur(4px); display: none; align-items: center; justify-content: center; padding: 14px;
      }
      #eqm-r54-modal-bg.open { display: flex; }
      #eqm-r54-modal {
        width: 100%; max-width: 780px; max-height: 90vh; overflow-y: auto;
        background: #fff; color: #1e293b; border-radius: 18px;
        box-shadow: 0 24px 60px rgba(6,28,61,0.4); font-family: system-ui, -apple-system, sans-serif;
      }
      .eqm-r54-hdr {
        background: linear-gradient(135deg, #061C3D, #092E5C); color: #fff;
        padding: 18px 20px; display: flex; align-items: center; justify-content: space-between;
        position: sticky; top: 0; z-index: 2;
      }
      .eqm-r54-hdr h3 { margin: 0; font-size: 16px; font-weight: 800; }
      .eqm-r54-hdr small { display: block; color: #F5C400; font-size: 11.5px; margin-top: 2px; }
      .eqm-r54-close {
        background: rgba(255,255,255,0.14); color: #fff; border: 0; border-radius: 10px;
        width: 34px; height: 34px; font-size: 18px; cursor: pointer; font-weight: 700;
      }
      .eqm-r54-tabs {
        display: flex; gap: 6px; padding: 10px 16px; background: #F3F6F9;
        border-bottom: 1px solid #e2e8f0; overflow-x: auto;
      }
      .eqm-r54-tab {
        border: 1px solid #cbd5e1; background: #fff; color: #092E5C;
        padding: 7px 12px; border-radius: 999px; font-size: 12px; font-weight: 700;
        cursor: pointer; white-space: nowrap;
      }
      .eqm-r54-tab.active { background: #092E5C; color: #fff; border-color: #092E5C; }
      .eqm-r54-body { padding: 16px 20px 22px; font-size: 13.5px; line-height: 1.5; }
      .eqm-r54-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 10px; margin: 12px 0; }
      .eqm-r54-btn {
        display: flex; align-items: center; justify-content: center; gap: 7px;
        padding: 10px 12px; border-radius: 11px; border: 0; color: #fff;
        font-weight: 700; font-size: 13px; cursor: pointer; text-decoration: none;
      }
      .eqm-r54-card {
        border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px; margin-bottom: 12px; background: #f8fafc;
      }
      .eqm-r54-og-preview {
        border: 1px solid #cbd5e1; border-radius: 12px; overflow: hidden; background: #fff; max-width: 520px;
      }
      .eqm-r54-og-preview img { width: 100%; height: auto; display: block; aspect-ratio: 1200 / 630; object-fit: cover; }
      .eqm-r54-og-meta { padding: 10px 12px; }
      .eqm-r54-og-meta .dom { font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 700; }
      .eqm-r54-og-meta .ttl { font-size: 14px; font-weight: 800; color: #092E5C; margin: 3px 0; }
      .eqm-r54-og-meta .dsc { font-size: 12px; color: #475569; }
      .eqm-r54-serp { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 12px 14px; }
      .eqm-r54-serp .url { font-size: 12px; color: #16845B; }
      .eqm-r54-serp .title { font-size: 16px; color: #1a0dab; font-weight: 600; margin: 3px 0; }
      .eqm-r54-serp .desc { font-size: 12.5px; color: #4d5156; }
      .eqm-r54-post { width: 100%; min-height: 108px; border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px; font: 12.5px/1.45 system-ui, sans-serif; background: #fff; color: #0f172a; resize: vertical; }
      .eqm-r54-tag { display: inline-block; background: #e0f2fe; color: #092E5C; padding: 3px 9px; border-radius: 999px; font-size: 11.5px; font-weight: 700; margin: 2px 4px 2px 0; }
      #eqm-r54-cookie {
        position: fixed; left: 12px; right: 12px; bottom: 12px; z-index: 10040;
        background: #061C3D; color: #fff; border: 1px solid #F5C400; border-radius: 14px;
        padding: 12px 16px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
        gap: 10px; box-shadow: 0 12px 32px rgba(6,28,61,0.45); font: 12.5px/1.4 system-ui, sans-serif;
      }
      #eqm-r54-cookie button {
        border: 0; border-radius: 9px; padding: 8px 13px; font-weight: 700; font-size: 12px; cursor: pointer;
      }
      @media (max-width: 640px) {
        #eqm-r54-fab { bottom: 128px; left: 10px; padding: 8px 11px; font-size: 11.5px; }
      }
    `;
    document.head.appendChild(st);
  }

  function copyText(txt, btn) {
    const done = () => {
      if (!btn) return;
      const old = btn.textContent;
      btn.textContent = '✓ Copié !';
      setTimeout(() => { btn.textContent = old; }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(done).catch(() => {
        window.prompt('Copiez ce texte :', txt);
      });
    } else {
      window.prompt('Copiez ce texte :', txt);
    }
  }

  function renderStudioTab(container, tabId, state) {
    const target = SHARE_TARGETS.find(t => t.id === state.targetId) || SHARE_TARGETS[0];
    const shareUrl = buildShareUrl(target.path, 'direct');

    if (tabId === 'share') {
      container.innerHTML = `
        <div class="eqm-r54-card">
          <label style="display:block;font-weight:700;color:#092E5C;margin-bottom:6px;">Page ou service à partager :</label>
          <select id="eqm-r54-target-sel" style="width:100%;padding:9px 11px;border-radius:10px;border:1px solid #cbd5e1;font-size:13px;">
            ${SHARE_TARGETS.map(t => `<option value="${t.id}" ${t.id === state.targetId ? 'selected' : ''}>${t.label}</option>`).join('')}
          </select>
          <div style="margin-top:10px;display:flex;gap:8px;align-items:center;">
            <input id="eqm-r54-url-inp" readonly value="${shareUrl}" style="flex:1;padding:8px 10px;border-radius:9px;border:1px solid #cbd5e1;font-size:12px;background:#fff;color:#0f172a;">
            <button id="eqm-r54-copy-url" class="eqm-r54-btn" style="background:#092E5C;padding:8px 14px;">Copier</button>
          </div>
        </div>
        <div class="eqm-r54-grid">
          <a class="eqm-r54-btn" style="background:#25D366;" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(target.title + '\n' + buildShareUrl(target.path, 'whatsapp'))}">WhatsApp</a>
          <a class="eqm-r54-btn" style="background:#1877F2;" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(buildShareUrl(target.path, 'facebook'))}">Facebook</a>
          <a class="eqm-r54-btn" style="background:#0A66C2;" target="_blank" rel="noopener" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(buildShareUrl(target.path, 'linkedin'))}">LinkedIn</a>
          <a class="eqm-r54-btn" style="background:#0f172a;" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(target.title)}&url=${encodeURIComponent(buildShareUrl(target.path, 'x'))}">X / Twitter</a>
          <a class="eqm-r54-btn" style="background:#229ED9;" target="_blank" rel="noopener" href="https://t.me/share/url?url=${encodeURIComponent(buildShareUrl(target.path, 'telegram'))}&text=${encodeURIComponent(target.title)}">Telegram</a>
          <button id="eqm-r54-native-share" class="eqm-r54-btn" style="background:#E85B12;">Partage Mobile</button>
        </div>
        <div style="font-size:12px;color:#475569;margin-top:6px;">
          Chaque lien inclut automatiquement le suivi <code>utm_source</code> pour mesurer d'où viennent vos visiteurs (WhatsApp, Facebook, LinkedIn, X, Telegram).
        </div>
      `;
      container.querySelector('#eqm-r54-target-sel').onchange = (e) => {
        state.targetId = e.target.value;
        renderStudioTab(container, 'share', state);
      };
      container.querySelector('#eqm-r54-copy-url').onclick = (e) => copyText(shareUrl, e.target);
      container.querySelector('#eqm-r54-native-share').onclick = () => {
        if (navigator.share) {
          navigator.share({ title: target.title, text: BRAND.description, url: shareUrl }).catch(() => {});
        } else {
          copyText(shareUrl, container.querySelector('#eqm-r54-copy-url'));
        }
      };
    } else if (tabId === 'preview') {
      const encodedSite = encodeURIComponent(BRAND.siteUrl + '/');
      container.innerHTML = `
        <div class="eqm-r54-card">
          <div style="font-weight:800;color:#092E5C;margin-bottom:8px;">Aperçu Carte Réseaux Sociaux (WhatsApp · Facebook · LinkedIn · X)</div>
          <div class="eqm-r54-og-preview">
            <img src="/assets/og-equipmall-share.jpg?v=54" alt="Aperçu Open Graph EQUIPMALL 1200x630">
            <div class="eqm-r54-og-meta">
              <div class="dom">${BRAND.siteUrl.replace(/^https?:\/\//, '')}</div>
              <div class="ttl">${BRAND.title}</div>
              <div class="dsc">${BRAND.description}</div>
            </div>
          </div>
        </div>
        <div class="eqm-r54-card">
          <div style="font-weight:800;color:#092E5C;margin-bottom:8px;">Aperçu Résultat Google (SEO + Schema.org)</div>
          <div class="eqm-r54-serp">
            <div class="url">${BRAND.siteUrl}/ › marketplace › afrique-diaspora</div>
            <div class="title">${BRAND.title}</div>
            <div class="desc">${BRAND.description}</div>
          </div>
          <div style="margin-top:10px;">
            ${BRAND.keywords.slice(0, 12).map(k => `<span class="eqm-r54-tag">${k}</span>`).join('')}
          </div>
        </div>
        <div class="eqm-r54-card">
          <div style="font-weight:800;color:#092E5C;margin-bottom:8px;">Outils Officiels de Vérification & Indexation (après déploiement)</div>
          <div class="eqm-r54-grid">
            <a class="eqm-r54-btn" style="background:#1877F2;" target="_blank" rel="noopener" href="https://developers.facebook.com/tools/debug/?q=${encodedSite}">Debug Facebook/WA</a>
            <a class="eqm-r54-btn" style="background:#0A66C2;" target="_blank" rel="noopener" href="https://www.linkedin.com/post-inspector/inspect/${encodedSite}">Inspector LinkedIn</a>
            <a class="eqm-r54-btn" style="background:#16845B;" target="_blank" rel="noopener" href="https://search.google.com/test/rich-results?url=${encodedSite}">Google Rich Results</a>
            <a class="eqm-r54-btn" style="background:#092E5C;" target="_blank" rel="noopener" href="https://search.google.com/search-console">Search Console</a>
            <a class="eqm-r54-btn" style="background:#00809D;" target="_blank" rel="noopener" href="https://www.bing.com/webmasters">Bing Webmaster</a>
          </div>
        </div>
      `;
    } else if (tabId === 'posts') {
      const url = buildShareUrl('/', 'social_kit');
      const items = [
        { k: 'whatsapp_fr', label: 'WhatsApp / Statut / Groupes (FR)' },
        { k: 'facebook_fr', label: 'Publication Facebook / Page Pro (FR)' },
        { k: 'linkedin_fr', label: 'Post LinkedIn Institutionnel & B2B (FR)' },
        { k: 'x_en', label: 'X / Twitter / International Diaspora (EN)' }
      ];
      container.innerHTML = items.map(it => {
        const txt = READY_POSTS[it.k].replace(/\{\{URL\}\}/g, url);
        return `
          <div class="eqm-r54-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <strong style="color:#092E5C;">${it.label}</strong>
              <button class="eqm-r54-btn eqm-copy-post" data-key="${it.k}" style="background:#E85B12;padding:6px 12px;font-size:12px;">Copier le post</button>
            </div>
            <textarea class="eqm-r54-post" readonly>${txt}</textarea>
          </div>
        `;
      }).join('');
      container.querySelectorAll('.eqm-copy-post').forEach(btn => {
        btn.onclick = () => {
          const txt = READY_POSTS[btn.dataset.key].replace(/\{\{URL\}\}/g, url);
          copyText(txt, btn);
        };
      });
    } else {
      container.innerHTML = `
        <div class="eqm-r54-card" style="border-left:4px solid #16845B;">
          <strong style="color:#16845B;">Statut : Ouverture Publique Opérationnelle (Mode Pré-API)</strong>
          <p style="margin:6px 0 0;">
            En attendant l'activation automatique des API bancaires et PSP tiers (FedaPay live, Mobile Money API, Western Union/Ria/Gozem), le public peut déjà naviguer, comparer, demander des devis RFQ, lancer « Importer pour moi », commander en Mode Diaspora et réserver avec validation humaine + Escrow documenté.
          </p>
        </div>
        <div class="eqm-r54-card">
          <strong style="color:#092E5C;">Checklist Lancement Public Intégrée (R54)</strong>
          <ul style="margin:8px 0 0 18px;padding:0;">
            <li><strong>Vignette sociale 1200×630 (167 Ko)</strong> : aperçu riche garanti sur WhatsApp, Facebook, LinkedIn, X et Telegram.</li>
            <li><strong>SEO & Mots-Clés</strong> : balises meta FR/EN, Canonical, <code>hreflang</code>, géo-balises Lomé/Togo, <code>robots.txt</code> et <code>sitemap.xml</code> multi-pays.</li>
            <li><strong>Données Structurées Schema.org</strong> : <code>Organization</code>, <code>WebSite</code> (SearchAction), <code>OnlineStore</code> et <code>FAQPage</code>.</li>
            <li><strong>Sécurité & Performance Netlify</strong> : en-têtes <code>_headers</code> (HSTS, nosniff, cache assets) et routage <code>_redirects</code>.</li>
            <li><strong>Conformité Publique</strong> : bandeau cookies RGPD/UEMOA et mentions légales HORIZONXPERT intégrées.</li>
          </ul>
        </div>
        <div class="eqm-r54-card">
          <strong style="color:#092E5C;">Mentions Légales, CGU & Confidentialité (Résumé)</strong>
          <p style="margin:6px 0 0;font-size:12.5px;color:#334155;">
            Éditeur : <strong>HORIZONXPERT — EQUIPMALL</strong>, Lomé, Togo. Hébergement web : Netlify (HTTPS/TLS). Base de données : Supabase (RLS activé). Les fonds séquestres (Escrow), dépôts clients, tontines et dons sont strictement cantonnés selon les principes de l'Instruction BCEAO n°001-01-2024 et ne constituent jamais un chiffre d'affaires EQUIPMALL. Aucune donnée bancaire sensible (CVV, code PIN Mobile Money) n'est stockée dans le navigateur.
          </p>
        </div>
      `;
    }
  }

  function ensureModal() {
    if (document.getElementById('eqm-r54-modal-bg')) return;
    const bg = document.createElement('div');
    bg.id = 'eqm-r54-modal-bg';
    bg.innerHTML = `
      <div id="eqm-r54-modal" role="dialog" aria-modal="true" aria-label="Partage Social, SEO et Lancement Public EQUIPMALL">
        <div class="eqm-r54-hdr">
          <div>
            <h3>Partage Social, SEO & Lancement Public</h3>
            <small>EQUIPMALL by HORIZONXPERT · Vignettes OG, Google SERP & Mode Pré-API</small>
          </div>
          <button class="eqm-r54-close" id="eqm-r54-close" aria-label="Fermer">×</button>
        </div>
        <div class="eqm-r54-tabs">
          <button class="eqm-r54-tab active" data-tab="share">Partager & UTM</button>
          <button class="eqm-r54-tab" data-tab="preview">Aperçus OG & Google</button>
          <button class="eqm-r54-tab" data-tab="posts">Posts & Hashtags</button>
          <button class="eqm-r54-tab" data-tab="launch">Lancement Public & Légal</button>
        </div>
        <div class="eqm-r54-body" id="eqm-r54-body"></div>
      </div>
    `;
    document.body.appendChild(bg);

    const state = { targetId: 'home', tab: 'share' };
    const body = bg.querySelector('#eqm-r54-body');
    const switchTab = (tab) => {
      state.tab = tab;
      bg.querySelectorAll('.eqm-r54-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
      renderStudioTab(body, tab, state);
    };
    bg.querySelectorAll('.eqm-r54-tab').forEach(b => { b.onclick = () => switchTab(b.dataset.tab); });
    bg.querySelector('#eqm-r54-close').onclick = () => bg.classList.remove('open');
    bg.onclick = (e) => { if (e.target === bg) bg.classList.remove('open'); };

    window.EQM_LAUNCH = {
      brand: BRAND,
      updateDynamicSEO,
      openShareStudio: (tab) => {
        switchTab(tab || 'share');
        bg.classList.add('open');
      }
    };
  }

  function ensureFabAndConsent() {
    /* R61: Floating Partager·SEO FAB disabled (integrated cleanly in top bar & footer) */

    if (!localStorage.getItem('eqm_cookie_consent_r54')) {
      const bar = document.createElement('div');
      bar.id = 'eqm-r54-cookie';
      bar.innerHTML = `
        <div style="flex:1;min-width:220px;">
          <strong>EQUIPMALL · Confidentialité & Ouverture Publique</strong> — Nous utilisons des cookies essentiels (langue, localisation, panier, mode Diaspora) conformes RGPD/UEMOA.
        </div>
        <div style="display:flex;gap:8px;">
          <button id="eqm-ck-legal" style="background:rgba(255,255,255,0.16);color:#fff;">Mentions légales</button>
          <button id="eqm-ck-ok" style="background:#F5C400;color:#061C3D;">Accepter</button>
        </div>
      `;
      document.body.appendChild(bar);
      bar.querySelector('#eqm-ck-ok').onclick = () => {
        localStorage.setItem('eqm_cookie_consent_r54', 'accepted_' + new Date().toISOString());
        bar.remove();
      };
      bar.querySelector('#eqm-ck-legal').onclick = () => {
        window.EQM_LAUNCH && window.EQM_LAUNCH.openShareStudio('launch');
      };
    }
  }

  function applyUrlParamsSEO() {
    const p = new URLSearchParams(location.search);
    if (p.get('mode') === 'diaspora') {
      updateDynamicSEO({
        title: 'EQUIPMALL Diaspora — Commandez depuis l’étranger, livré à vos proches en Afrique',
        description: 'Achetez équipements, solaire, matériaux BTP ou produits essentiels depuis l’Europe, les USA ou le Canada avec livraison vérifiée au Togo et dans 10+ pays africains.'
      });
    } else if (p.get('section') === 'equipment') {
      updateDynamicSEO({
        title: 'EQUIPMALL Equipment — Engins BTP, Énergie Solaire & Machines Industrielles',
        description: 'Catalogue multi-pays d’équipements industriels, engins de chantier, groupes électrogènes et kits solaires avec paiement sécurisé Escrow.'
      });
    } else if (p.get('section') === 'materials') {
      updateDynamicSEO({
        title: 'EQUIPMALL Materials — Matériaux de Construction & Matières Premières en Gros',
        description: 'Ciment, fer à béton, acier, bois et matériaux BTP certifiés pour chantiers en Afrique de l’Ouest et centrale.'
      });
    }
  }

  function init() {
    injectStyles();
    ensureModal();
    ensureFabAndConsent();
    applyUrlParamsSEO();
    if (window.EQM_CORE && typeof window.EQM_CORE.registerModule === 'function') {
      window.EQM_CORE.registerModule('seo-social-launch-r54', {
        version: '54.0',
        open: (tab) => window.EQM_LAUNCH && window.EQM_LAUNCH.openShareStudio(tab),
        updateSEO: updateDynamicSEO
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
