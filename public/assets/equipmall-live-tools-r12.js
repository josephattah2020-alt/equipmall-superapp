/* EQUIPMALL Live Tools R13 — Connected to Multi-LLM Server Gateway (ChatGPT, DeepSeek, Claude, Grok, Qwen)
 * Calls /.netlify/functions/ai-copilot when deployed on Netlify; falls back cleanly to local analysis in offline mode.
 */
(function (global) {
  'use strict';

  var TOOLS = {
    'AI Buying Assistant': {
      title: 'Assistant d’Achat Industriel IA',
      fields: [
        { id: 'need', label: 'Équipement ou besoin recherché', ph: 'Ex. Ligne complète de boulangerie / machine à fabriquer le pain' },
        { id: 'qty', label: 'Quantité / Capacité', ph: 'Ex. 1 ligne (500 pains/heure)' },
        { id: 'budget', label: 'Budget cible', ph: 'Ex. 10 000 000 XOF' }
      ],
      btn: 'Générer l’étude & cahier des charges IA',
      prompt: function (v) {
        return 'Rédige un cahier des charges industriel complet pour : ' + (v.need || 'équipement professionnel') +
          '. Quantité/Capacité : ' + (v.qty || '1') + '. Budget : ' + (v.budget || 'à optimiser') +
          '. Donne : 1) Spécifications techniques recommandées (puissance kW, matériaux inox, capacité), 2) Équipements annexes indispensables, 3) Estimation coût FOB Turquie/Chine vs local, 4) Checklist contrôle qualité avant paiement Escrow.';
      },
      fallback: function (v) {
        return 'CAHIER DES CHARGES (Mode local hors-ligne) — ' + (v.need || 'Équipement pro') + '\n' +
          '• Quantité : ' + (v.qty || '1') + ' | Budget : ' + (v.budget || 'À coter') + '\n' +
          '• Exigences : Fiche technique certifiée, puissance électrique adaptée au réseau local, garantie 12 mois, kit pièces d’usure inclus.\n' +
          '• Connectez une clé API (DeepSeek/OpenAI/Claude/Grok/Qwen) sur Netlify pour activer l’analyse IA approfondie.';
      }
    },
    'Product Content Studio': {
      title: 'Studio Fiche Produit & SEO IA',
      fields: [
        { id: 'name', label: 'Nom du produit', ph: 'Ex. Kit Solaire Hybride 5 kW' },
        { id: 'specs', label: 'Points forts / Spécifications', ph: 'Ex. Batterie Lithium 10 kWh, onduleur MPPT' }
      ],
      btn: 'Générer la fiche commerciale IA',
      prompt: function (v) {
        return 'Crée une fiche produit e-commerce B2B/B2C haut de gamme pour "' + (v.name || 'Équipement') +
          '" avec caractéristiques : ' + (v.specs || 'standards pro') +
          '. Inclus : Titre accrocheur, bénéfices clients, tableau technique, arguments de réassurance et 8 mots-clés SEO.';
      },
      fallback: function (v) {
        var n = v.name || 'Équipement professionnel';
        return 'FICHE PRODUIT (Mode local) — ' + n + '\n' + (v.specs || 'Haute performance professionnelle, garantie et SAV EQUIPMALL.');
      }
    },
    'Visual Search': {
      title: 'Recherche Visuelle & Catalogue',
      fields: [{ id: 'kw', label: 'Décrivez la pièce, marque ou référence', ph: 'Ex. solaire, pompe, groupe, boulangerie' }],
      fileInput: true,
      btn: 'Rechercher dans le catalogue',
      fallback: function (v) {
        var q = (v.kw || '').toLowerCase().trim();
        var list = Array.isArray(global.products) ? global.products : [];
        var matches = list.filter(function (p) {
          return !q || ((p.name || '') + ' ' + (p.cat || '') + ' ' + (p.sector || '')).toLowerCase().indexOf(q) >= 0;
        }).slice(0, 6);
        if (!matches.length) return 'Aucune offre locale exacte pour "' + (v.kw || '') + '". Utilisez le Hub RFQ (M08) pour sourcer en usine.';
        return 'OFFRES TROUVÉES (' + matches.length + ') :\n' + matches.map(function (p, i) {
          return (i + 1) + '. ' + (p.name || p.title) + ' — ' + (p.price || '') + ' ' + (p.currency || '') + ' (' + (p.country || '') + ')';
        }).join('\n');
      }
    },
    'Document Intelligence': {
      title: 'Analyseur Proforma & Documents IA',
      fields: [{ id: 'doc', label: 'Texte facture proforma / packing list', ph: 'Collez les lignes, prix et incoterms', area: true }],
      btn: 'Analyser le document avec l’IA',
      prompt: function (v) {
        return 'Audite cette facture proforma / document commercial, vérifie la cohérence des montants, l’Incoterm, les risques cachés et les clauses à ajouter pour protéger l’acheteur :\n' + (v.doc || '');
      },
      fallback: function (v) {
        var txt = v.doc || '';
        var nums = txt.match(/\d[\d\s.,]*\s*(?:USD|EUR|XOF|NGN|GHS|FCFA|\$|€)?/gi) || [];
        return 'ANALYSE LOCALE :\n• Montants repérés : ' + (nums.slice(0, 8).join(' · ') || 'Aucun') + '\n• Vérifiez Incoterm (FOB/CIF/DDP) et paiement Escrow.';
      }
    },
    'Translation Studio': {
      title: 'Studio de Traduction 12 Langues',
      fields: [
        { id: 'src', label: 'Texte technique ou commercial (FR)', ph: 'Ex. Disponible localement · Garantie 12 mois' },
        { id: 'lang', label: 'Langue cible (en, es, pt, ar, de, tr, zh-CN, hi, ru, ja, he)', ph: 'en' }
      ],
      btn: 'Traduire',
      fallback: function (v) {
        var lang = (v.lang || 'en').trim();
        var text = v.src || 'Disponible localement';
        return (global.EQM_I18N && global.EQM_I18N.translate) ? global.EQM_I18N.translate(text, lang) : text;
      }
    },
    'Market Intelligence': {
      title: 'Observatoire Prix & Marché',
      fields: [{ id: 'cat', label: 'Secteur ou mot-clé', ph: 'Ex. solaire, énergie, bâtiment' }],
      btn: 'Analyser le marché en direct',
      fallback: function (v) {
        var q = (v.cat || '').toLowerCase().trim();
        var list = (Array.isArray(global.products) ? global.products : []).filter(function (p) {
          return !q || ((p.name || '') + ' ' + (p.cat || '') + ' ' + (p.sector || '')).toLowerCase().indexOf(q) >= 0;
        });
        var prices = list.map(function (p) { return Number(p.price) || 0; }).filter(function (n) { return n > 0; }).sort(function (a, b) { return a - b; });
        return 'CATALOGUE EN DIRECT : ' + list.length + ' offres · Min ' + (prices[0] || 0).toLocaleString('fr-FR') + ' · Max ' + (prices[prices.length - 1] || 0).toLocaleString('fr-FR');
      }
    },
    '3D / AR Lab': {
      title: 'Calculateur d’Implantation 3D / AR',
      fields: [
        { id: 'dims', label: 'Dimensions L x l x H (cm)', ph: 'Ex. 220 x 110 x 145' },
        { id: 'room', label: 'Surface disponible (m²)', ph: 'Ex. 12' }
      ],
      btn: 'Vérifier l’implantation',
      fallback: function (v) {
        var parts = String(v.dims || '200x100x120').match(/\d+(?:[.,]\d+)?/g) || [200, 100, 120];
        var L = (parseFloat(parts[0]) || 200) / 100, l = (parseFloat(parts[1]) || 100) / 100, H = (parseFloat(parts[2]) || 120) / 100;
        var fp = +(L * l).toFixed(2), avail = parseFloat(String(v.room || '12').replace(',', '.')) || 12;
        return 'Emprise : ' + fp + ' m² · Volume : ' + (L * l * H).toFixed(2) + ' m³ · ' + (avail >= fp * 1.4 ? 'CONFORME sur ' + avail + ' m²' : 'Espace trop juste');
      }
    },
    'Automation Studio': {
      title: 'Automatisation & Alertes Métier',
      fields: [
        { id: 'rule', label: 'Règle automatique', ph: 'Ex. Alerte seuil stock < 5 unités' },
        { id: 'channel', label: 'Canal', ph: 'Ex. WhatsApp + Tableau de bord' }
      ],
      btn: 'Activer la règle',
      fallback: function (v) {
        var key = 'eqm_automation_rules_v12';
        var rules = [];
        try { rules = JSON.parse(localStorage.getItem(key) || '[]'); } catch (_) {}
        rules.unshift({ rule: v.rule || 'Alerte stock', channel: v.channel || 'WhatsApp', date: new Date().toISOString().slice(0, 16) });
        try { localStorage.setItem(key, JSON.stringify(rules.slice(0, 20))); } catch (_) {}
        return 'Règle enregistrée (' + rules.length + ' active(s)) : ' + (v.rule || 'Alerte stock');
      }
    },
    'AI Support Assistant': {
      title: 'Assistant Support IA',
      fields: [{ id: 'q', label: 'Votre question', ph: 'Ex. Comment lancer une commande groupée depuis la Turquie ?', area: true }],
      btn: 'Demander à l’IA',
      prompt: function (v) { return 'Réponds en tant que support expert EQUIPMALL à : ' + (v.q || ''); },
      fallback: function () {
        return 'Support EQUIPMALL 7j/7 : WhatsApp +228 92 36 67 89 · horizonxpert1@gmail.com. Escrow Mobile Money & groupage conteneur actifs.';
      }
    }
  };

  function getContext() {
    var ms = document.getElementById('market-select');
    var cs = document.getElementById('currency-select');
    return {
      lang: (global.EQM_I18N && global.EQM_I18N.getLang) ? global.EQM_I18N.getLang() : 'fr',
      country: ms ? ms.value : 'Togo',
      currency: cs ? cs.value : 'XOF'
    };
  }

  function openLiveToolModal(toolName) {
    var cfg = TOOLS[toolName];
    if (!cfg) return false;

    var providerSelect = cfg.prompt
      ? '<label style="display:block;margin-bottom:10px">' +
          '<span style="display:block;font-size:12px;font-weight:700;color:#3b2d66;margin-bottom:4px">Moteur IA (Passerelle Serveur)</span>' +
          '<select id="eqm-lt-provider" style="width:100%;padding:9px 11px;border:1px solid #d1d5db;border-radius:9px;font-size:13.5px;background:#fff">' +
            '<option value="auto">Auto (Meilleur modèle disponible)</option>' +
            '<option value="deepseek">DeepSeek</option>' +
            '<option value="openai">ChatGPT (OpenAI)</option>' +
            '<option value="claude">Claude (Anthropic)</option>' +
            '<option value="qwen">Qwen</option>' +
            '<option value="grok">Grok (xAI)</option>' +
          '</select>' +
        '</label>'
      : '';

    var fieldsHtml = providerSelect + cfg.fields.map(function (f) {
      var ctrl = f.area
        ? '<textarea id="eqm-lt-' + f.id + '" rows="3" placeholder="' + f.ph + '" style="width:100%;padding:9px 11px;border:1px solid #d1d5db;border-radius:9px;font-size:13.5px"></textarea>'
        : '<input type="text" id="eqm-lt-' + f.id + '" placeholder="' + f.ph + '" style="width:100%;padding:9px 11px;border:1px solid #d1d5db;border-radius:9px;font-size:13.5px">';
      return '<label style="display:block;margin-bottom:10px">' +
        '<span style="display:block;font-size:12px;font-weight:700;color:#3b2d66;margin-bottom:4px">' + f.label + '</span>' + ctrl +
        '</label>';
    }).join('');

    var body =
      '<div id="eqm-live-tool-wrap">' +
        fieldsHtml +
        '<button type="button" id="eqm-lt-run" style="width:100%;padding:11px 16px;border:none;border-radius:10px;background:#5b21b6;color:#fff;font-weight:700;cursor:pointer;font-size:14px">' + cfg.btn + '</button>' +
        '<pre id="eqm-lt-out" style="margin-top:12px;padding:12px;border-radius:10px;background:#f5f3ff;border:1px solid #ddd6fe;color:#1e133a;font-family:inherit;font-size:13px;white-space:pre-wrap;max-height:280px;overflow:auto;display:none"></pre>' +
      '</div>';

    if (typeof global.openModal === 'function') global.openModal(cfg.title, body);

    setTimeout(function () {
      var runBtn = document.getElementById('eqm-lt-run');
      var outEl = document.getElementById('eqm-lt-out');
      if (!runBtn || !outEl) return;

      runBtn.addEventListener('click', function () {
        var vals = {};
        cfg.fields.forEach(function (f) {
          var el = document.getElementById('eqm-lt-' + f.id);
          vals[f.id] = el ? el.value : '';
        });

        if (!cfg.prompt) {
          outEl.textContent = cfg.fallback(vals);
          outEl.style.display = 'block';
          return;
        }

        var provEl = document.getElementById('eqm-lt-provider');
        var provider = provEl ? provEl.value : 'auto';
        outEl.textContent = 'Génération IA en cours...';
        outEl.style.display = 'block';

        fetch('/.netlify/functions/ai-copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tool: toolName,
            provider: provider,
            prompt: cfg.prompt(vals),
            context: getContext()
          })
        })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
          .then(function (res) {
            if (res.ok && res.data && res.data.content) {
              outEl.textContent = '[' + (res.data.provider || 'IA') + ']\n\n' + res.data.content;
            } else {
              outEl.textContent = cfg.fallback(vals) + (res.data && res.data.error ? '\n\n(' + res.data.error + ')' : '');
            }
          })
          .catch(function () {
            outEl.textContent = cfg.fallback(vals);
          });
      });
    }, 30);
    return true;
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-action="ai-tool"]');
    if (!btn) return;
    var name = btn.getAttribute('data-tool') || '';
    if (TOOLS[name]) {
      e.preventDefault();
      e.stopImmediatePropagation();
      openLiveToolModal(name);
    }
  }, true);

  global.EQM_LIVE_TOOLS = { TOOLS: TOOLS, open: openLiveToolModal };
})(window);
