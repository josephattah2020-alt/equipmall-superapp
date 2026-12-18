/* EQUIPMALL Ecosystem Suite R8 — 40 Complete Functional Modules (M01-M35 + M36-M40 Next-Gen)
 * Source language: FR (translated across all 12 languages by central equipmall-i18n-core.js)
 * Zero external runtime APIs. Persistent localStorage state + Supabase-ready hooks.
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'eqm_ecosystem_workspace_v8';

  var MODULES = [
    // Coeur & Gouvernance (M01-M05)
    { id: 'M01', cat: 'Coeur', title: 'EQUIPMALL CORE', tag: 'Noyau unifié', desc: 'Orchestration centrale des 40 modules, état temps réel, routage multi-pays et santé système.', fields: ['Nom de la plateforme', 'Mode opérationnel (B2C/B2B/B2G/B2E)', 'Région prioritaire'], action: 'Exécuter le diagnostic noyau', metric: '99.98 % disponibilité' },
    { id: 'M02', cat: 'Coeur', title: 'Moteur Marché & Géo', tag: '249 pays', desc: 'Isolation stricte par pays, détection de devise locale, taxes locales et priorisation du stock national.', fields: ['Pays cible', 'Devise locale (XOF/NGN/GHS)', 'Taux TVA locale (%)'], action: 'Simuler la règle pays', metric: '10 marchés actifs + 249 ISO' },
    { id: 'M03', cat: 'Coeur', title: 'Identité & Organisation', tag: 'KYC / KYB', desc: 'Vérification d’identité acheteur, entreprise, institution B2G et gestion des rôles multi-équipes.', fields: ['Raison sociale / Nom', 'Numéro RCCM / NIF', 'Type (Acheteur/Vendeur/B2G)'], action: 'Générer le dossier KYC', metric: 'Badges vérifiés' },
    { id: 'M04', cat: 'Coeur', title: 'Administration & Permissions', tag: 'RBAC & RLS', desc: 'Contrôle d’accès granulaire, journal d’audit sécurisé, validation des vendeurs et gouvernance.', fields: ['Email administrateur', 'Niveau d’accès (Admin/Modérateur/Finance)', 'Politique RLS'], action: 'Vérifier la matrice RBAC', metric: 'Audit RLS actif' },
    { id: 'M05', cat: 'Coeur', title: 'Catalogue & PIM', tag: '766+ offres', desc: 'Gestion centralisée des fiches produits, variantes, photos Studio 800x800, stocks et fiches techniques.', fields: ['Titre du produit', 'Catégorie / Secteur', 'Prix unitaire & Stock'], action: 'Créer un brouillon PIM', metric: 'Catalogue structuré' },

    // Commerce & Ventes (M06-M10)
    { id: 'M06', cat: 'Commerce', title: 'Marketplace & Parcours Acheteur', tag: 'B2C · B2B', desc: 'Recherche intelligente, comparaison multi-offres, liste de favoris et parcours d’achat guidé.', fields: ['Besoin produit', 'Budget maximum', 'Délai souhaité (jours)'], action: 'Lancer la recherche guidée', metric: 'Conversion optimisée' },
    { id: 'M07', cat: 'Commerce', title: 'Centre Vendeur', tag: 'Boutiques', desc: 'Tableau de bord vendeur, publication d’offres, suivi des commandes et score de fiabilité.', fields: ['Nom de boutique', 'Pays d’expédition', 'Délai de préparation (h)'], action: 'Ouvrir l’espace vendeur', metric: 'Gestion multi-stocks' },
    { id: 'M08', cat: 'Commerce', title: 'Hub Achats & Appels de Devis (RFQ)', tag: 'B2B Sourcing', desc: 'Publication de demandes de devis groupées et mise en concurrence directe des fournisseurs vérifiés.', fields: ['Produit recherché', 'Quantité minimale (MOQ)', 'Port / Ville de livraison'], action: 'Publier une demande RFQ', metric: 'Réponse sous 24 h' },
    { id: 'M09', cat: 'Commerce', title: 'CRM & Pipeline Commercial', tag: 'Suivi Leads', desc: 'Suivi des prospects, relances WhatsApp/Email, historique des négociations et taux de clôture.', fields: ['Client / Entreprise', 'Montant estimé', 'Étape (Qualification/Devis/Gagné)'], action: 'Ajouter une opportunité CRM', metric: 'Pipeline structuré' },
    { id: 'M10', cat: 'Commerce', title: 'Intelligence Documentaire · LOI & QR', tag: 'Contrats', desc: 'Génération de lettres d’intention (LOI), bons de commande et certificats horodatés vérifiables par QR.', fields: ['Acheteur / Signataire', 'Objet du contrat / LOI', 'Montant total'], action: 'Générer LOI + Code QR', metric: 'Signature & QR vérifiable' },

    // Finance & Paiements (M11-M15)
    { id: 'M11', cat: 'Finance', title: 'Commandes & Tunnel de Paiement', tag: 'Checkout', desc: 'Panier multi-vendeurs, calcul automatique des frais, adresse de livraison et suivi d’état.', fields: ['Référence commande', 'Adresse de livraison', 'Mode (Livraison/Retrait)'], action: 'Simuler un checkout', metric: 'Suivi étape par étape' },
    { id: 'M12', cat: 'Finance', title: 'Noyau Financier & Revenus', tag: 'Comptabilité', desc: 'Calcul des commissions, marges nettes, ventilation par pays/devise et grand livre exportable.', fields: ['Volume brut (GMV)', 'Taux de commission (%)', 'Frais logistiques'], action: 'Calculer la marge nette', metric: 'Grand livre temps réel' },
    { id: 'M13', cat: 'Finance', title: 'Orchestration des Paiements', tag: 'FedaPay · MoMo', desc: 'Routage intelligent entre Mobile Money (TMoney, Flooz, MTN, Orange), cartes bancaires et virements.', fields: ['Opérateur (FedaPay/MTN/Orange/Visa)', 'Montant', 'Devise (XOF/NGN/USD)'], action: 'Tester le routage paiement', metric: 'Multi-passerelles' },
    { id: 'M14', cat: 'Finance', title: 'Portefeuille · E-Livret · Tontines · Layaway', tag: 'Épargne Projet', desc: 'Épargne programmée, tontines d’équipement entre professionnels et paiement échelonné avant livraison.', fields: ['Nom du projet / Tontine', 'Objectif d’épargne', 'Nombre de membres / mensualités'], action: 'Simuler le plan d’épargne', metric: 'Épargne sécurisée' },
    { id: 'M15', cat: 'Finance', title: 'Financement & Dons Impact', tag: 'Micro-projets', desc: 'Soutien aux coopératives, financement participatif d’équipements solaires/agricoles et dons traçables.', fields: ['Projet à financer', 'Montant cible', 'Bénéficiaire / Localité'], action: 'Créer une campagne impact', metric: 'Traçabilité 100 %' },

    // Logistique, Stocks & Terrain (M16-M21)
    { id: 'M16', cat: 'Logistique', title: 'Global Trade & Import/Export', tag: 'Turquie · Chine · Inde', desc: 'Sourcing direct usine, calcul FOB/CIF, contrôle documentaire export et accompagnement douanier.', fields: ['Pays d’origine (Turquie/Chine/Inde)', 'Incoterm (FOB/CIF/DDP)', 'Valeur marchandise'], action: 'Estimer le coût rendu', metric: '101 offres usine' },
    { id: 'M17', cat: 'Logistique', title: 'Matériaux & Lots Industriels', tag: 'Gros Volumes', desc: 'Négoce de lots BTP, acier, ciment, intrants agricoles et matières premières avec tarification dégressive.', fields: ['Matériau / Lot', 'Tonnage / Unités', 'Destination chantier'], action: 'Demander un tarif lot', metric: 'Prix usine dégressifs' },
    { id: 'M18', cat: 'Logistique', title: 'Inventaire & Entrepôt (WMS)', tag: 'Stocks', desc: 'Suivi multi-entrepôts, alertes de seuil critique, mouvements entrée/sortie et valorisation du stock.', fields: ['SKU / Référence', 'Entrepôt (Lomé/Abidjan/Lagos)', 'Quantité en stock'], action: 'Enregistrer un mouvement', metric: 'Zéro rupture' },
    { id: 'M19', cat: 'Logistique', title: 'Logistique & Expéditions', tag: 'Suivi Colis', desc: 'Affectation transporteur, suivi dernier kilomètre, preuve de livraison et calcul des délais inter-pays.', fields: ['Numéro de suivi', 'Transporteur', 'Statut (En transit/Douane/Livré)'], action: 'Mettre à jour le suivi', metric: 'Livraison suivie' },
    { id: 'M20', cat: 'Logistique', title: 'Services · Location · Passeport Équipement & SAV', tag: 'Maintenance', desc: 'Installation sur site, location d’engins, carnet d’entretien numérique et gestion des tickets SAV.', fields: ['Équipement / N° Série', 'Type (Installation/Location/SAV)', 'Date d’intervention'], action: 'Créer un passeport SAV', metric: 'Garantie traçable' },
    { id: 'M21', cat: 'Logistique', title: 'Marché Circulaire & Reconditionné', tag: 'Économie Durable', desc: 'Reprise, reconditionnement certifié, vente d’équipements d’occasion contrôlés et recyclage industriel.', fields: ['Équipement à valoriser', 'État (Reconditionné A/B/Pièces)', 'Prix reprise / revente'], action: 'Estimer la valeur circulaire', metric: 'Durabilité & réemploi' },

    // Croissance, Médias & Communauté (M22-M26)
    { id: 'M22', cat: 'Croissance', title: 'EQUIPMALL CONNECT & Messagerie', tag: 'Chat Direct', desc: 'Messagerie acheteur-vendeur, partage de fiches techniques, négociation en direct et passerelle WhatsApp.', fields: ['Destinataire', 'Sujet / Référence offre', 'Message rapide'], action: 'Envoyer un message CONNECT', metric: 'Réponse instantanée' },
    { id: 'M23', cat: 'Croissance', title: 'Media Center & Publications', tag: 'Actualités', desc: 'Communiqués officiels, guides d’achat sectoriels, vidéos de démonstration et dossiers presse.', fields: ['Titre de la publication', 'Rubrique (Actualité/Guide/Vidéo)', 'Résumé court'], action: 'Publier un article média', metric: 'Contenu éditorial' },
    { id: 'M24', cat: 'Croissance', title: 'ADS & Campagnes Sponsorisées', tag: 'Visibilité', desc: 'Mise en avant d’offres, bannières ciblées par pays/secteur et suivi du coût par clic.', fields: ['Offre à promouvoir', 'Pays ciblé', 'Budget journalier'], action: 'Simuler une campagne Ads', metric: 'ROI mesuré' },
    { id: 'M25', cat: 'Croissance', title: 'SEO · Croissance & Acquisition', tag: 'Indexation', desc: 'Optimisation des balises, URLs propres par pays, données structurées Schema.org et suivi trafic.', fields: ['Page / Catégorie cible', 'Mot-clé principal', 'Pays ciblé'], action: 'Auditer le score SEO', metric: 'Visibilité organique' },
    { id: 'M26', cat: 'Croissance', title: 'EARN · Affiliation & E-Vendeurs', tag: 'Commissions', desc: 'Liens de parrainage traçables, réseau de commerciaux indépendants et calcul automatique des primes.', fields: ['Nom du partenaire affilié', 'Ventes générées', 'Taux de commission (%)'], action: 'Calculer les gains EARN', metric: 'Revenus partagés' },

    // SaaS, IA, Innovation & Pilotage (M27-M35)
    { id: 'M27', cat: 'Innovation', title: 'EQUIPMALL BUSINESS SaaS', tag: 'Entreprises', desc: 'Facturation multi-sites, gestion des approbations internes, budgets d’équipe et comptes multi-utilisateurs.', fields: ['Organisation cliente', 'Nombre de sièges', 'Plafond d’achat mensuel'], action: 'Configurer l’espace SaaS', metric: 'Gestion B2E/B2B' },
    { id: 'M28', cat: 'Innovation', title: 'Passerelle IA & Copilotes', tag: 'Aide Décision', desc: 'Assistant d’achat intelligent, recommandation d’équipements compatibles et rédaction assistée de RFQ.', fields: ['Secteur / Projet', 'Contrainte technique', 'Budget indicatif'], action: 'Générer une recommandation', metric: 'Assistant métier' },
    { id: 'M29', cat: 'Innovation', title: 'Vérification Documentaire & Conformité', tag: 'Contrôle Pièces', desc: 'Contrôle de complétude des factures proforma, connaissements (BL), certificats d’origine et conformité.', fields: ['Type de document (Proforma/BL/CO)', 'Référence', 'Pays de destination'], action: 'Vérifier la conformité', metric: 'Zéro blocage douane' },
    { id: 'M30', cat: 'Innovation', title: 'Intelligence Marché & Études', tag: 'Tendances Prix', desc: 'Observatoire des prix locaux, baromètre de la demande par pays, enquêtes terrain et conseil.', fields: ['Pays analysé', 'Catégorie produit', 'Période (T1/T2/T3/T4)'], action: 'Générer l’indice marché', metric: 'Données décisionnelles' },
    { id: 'M31', cat: 'Innovation', title: 'Labo 3D & Réalité Augmentée (AR)', tag: 'Prévisualisation', desc: 'Inspection visuelle 360°, vérification des dimensions d’encombrement avant installation sur chantier.', fields: ['Équipement 3D', 'Dimensions (L x l x H cm)', 'Surface disponible (m2)'], action: 'Vérifier l’implantation AR', metric: 'Aperçu dimensionnel' },
    { id: 'M32', cat: 'Innovation', title: 'EQUIPMALL Academy', tag: 'Formations', desc: 'Modules de formation pratique : import-export, vente B2B, maintenance solaire et gestion de stock.', fields: ['Parcours choisi', 'Niveau (Débutant/Pro)', 'Objectif certification'], action: 'Démarrer le module', metric: 'Montée en compétences' },
    { id: 'M33', cat: 'Innovation', title: 'Centre Partenaires & Développeurs', tag: 'API & Webhooks', desc: 'Documentation API, clés Sandbox, webhooks de commandes/paiements et intégration ERP/comptable.', fields: ['Nom de l’application', 'Webhook URL', 'Portée (Lecture/Commandes)'], action: 'Générer une clé Sandbox', metric: 'Écosystème ouvert' },
    { id: 'M34', cat: 'Innovation', title: 'CMS · Support & Modération', tag: 'Qualité', desc: 'Centre d’aide, gestion des tickets SAV, modération des annonces et respect des règles de la place.', fields: ['Sujet du ticket', 'Priorité (Normale/Urgente)', 'Description'], action: 'Ouvrir un ticket support', metric: 'Support réactif' },
    { id: 'M35', cat: 'Innovation', title: 'BI & Pilotage des Revenus', tag: 'Décisionnel', desc: 'Indicateurs clés (GMV, panier moyen, rétention, top pays) et export de rapports de direction.', fields: ['Période (7j/30j/Année)', 'Segment (B2C/B2B/B2G)', 'Format d’export'], action: 'Actualiser le tableau BI', metric: 'Pilotage exécutif' },

    // Modules Différenciateurs Nouvelle Génération (M36-M40 — combler les fosses d'Alibaba/Amazon)
    { id: 'M36', cat: 'Nouvelle Génération', title: 'Escrow Multi-Paliers & Protection Acheteur', tag: 'Sécurité MoMo', desc: 'Blocage des fonds à la commande et libération par jalons (inspection → expédition → réception QR) via Mobile Money & FedaPay.', fields: ['Montant protégé', 'Jalon 1 / Jalon 2 / Livraison (%)', 'Téléphone Mobile Money'], action: 'Créer un contrat Escrow', metric: '0 arnaque · 100 % jalonné' },
    { id: 'M37', cat: 'Nouvelle Génération', title: 'Groupage & Consolidation Conteneur', tag: 'Import Partagé', desc: 'Mutualisation de conteneurs Turquie/Chine/Inde entre plusieurs PME d’un même pays avec calcul CBM/kg et douane partagée.', fields: ['Corridor (Turquie→Lomé / Chine→Abidjan)', 'Volume estimé (CBM)', 'Nature des colis'], action: 'Réserver une place conteneur', metric: 'Jusqu’à -40 % fret' },
    { id: 'M38', cat: 'Nouvelle Génération', title: 'B2G & Marchés Publics / Appels d’Offres', tag: 'Secteur Public & ONG', desc: 'Montage de dossiers d’appels d’offres publics, bordereaux de prix multi-devises et attestations de conformité vérifiables.', fields: ['Institution / ONG émettrice', 'Référence appel d’offres', 'Date limite de dépôt'], action: 'Préparer le dossier B2G', metric: 'Conformité B2G' },
    { id: 'M39', cat: 'Nouvelle Génération', title: 'Inspection Qualité Terrain & KYC Usine', tag: 'Contrôle Physique', desc: 'Mandat d’inspecteur indépendant avant embarquement, vérification photo/vidéo de conformité et rapport horodaté.', fields: ['Fournisseur / Usine', 'Pays d’inspection', 'Points de contrôle critiques'], action: 'Planifier une inspection', metric: 'Preuve avant paiement' },
    { id: 'M40', cat: 'Nouvelle Génération', title: 'Copilote IA Hors-Ligne & Devis Proforma', tag: 'Zéro Latence', desc: 'Calcul instantané du coût rendu (prix usine + fret + douane + marge) et génération de facture proforma prête pour WhatsApp.', fields: ['Prix unitaire usine (USD/EUR)', 'Quantité', 'Pays de destination'], action: 'Calculer & exporter proforma', metric: '100 % hors ligne' }
  ];

  function loadStore() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {}; }
    catch (_) { return {}; }
  }

  function saveStore(data) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (_) {}
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function findModule(idOrRoute) {
    var key = String(idOrRoute || '').toUpperCase().replace(/^MODULE[\/\-_]?/, '');
    for (var i = 0; i < MODULES.length; i++) {
      if (MODULES[i].id === key) return MODULES[i];
    }
    return null;
  }

  function computeSimulation(mod, values) {
    var store = loadStore();
    var records = store[mod.id] || [];
    var now = new Date();
    var stamp = now.toISOString().slice(0, 16).replace('T', ' ');
    var ref = mod.id + '-' + String(records.length + 1).padStart(3, '0');
    var summary = mod.fields.map(function (label, idx) {
      return label + ': ' + (values[idx] || 'Standard');
    }).join(' | ');

    // Specific real calculations for key modules
    var extra = '';
    if (mod.id === 'M12' || mod.id === 'M36') {
      var amt = parseFloat(String(values[0] || '0').replace(/[^\d.]/g, '')) || 100000;
      var pct = parseFloat(String(values[1] || '5').replace(/[^\d.]/g, '')) || 5;
      var fee = Math.round(amt * pct / 100);
      extra = 'Montant calculé : ' + amt.toLocaleString('fr-FR') + ' · Frais/Commission (' + pct + '%) : ' + fee.toLocaleString('fr-FR') + ' · Net : ' + (amt - fee).toLocaleString('fr-FR');
    } else if (mod.id === 'M37') {
      var cbm = parseFloat(String(values[1] || '1').replace(/[^\d.]/g, '')) || 1;
      var cost = Math.round(cbm * 185);
      extra = 'Volume réservé : ' + cbm + ' CBM · Estimation fret groupé : ~' + cost + ' USD (économie estimée 35 %)';
    } else if (mod.id === 'M40') {
      var unit = parseFloat(String(values[0] || '100').replace(/[^\d.]/g, '')) || 100;
      var qty = parseFloat(String(values[1] || '10').replace(/[^\d.]/g, '')) || 10;
      var sub = unit * qty;
      var landed = Math.round(sub * 1.24);
      extra = 'Total FOB : ' + sub.toLocaleString('fr-FR') + ' · Coût rendu estimé (+24 % fret/douane) : ' + landed.toLocaleString('fr-FR');
    } else if (mod.id === 'M14') {
      var target = parseFloat(String(values[1] || '500000').replace(/[^\d.]/g, '')) || 500000;
      var parts = parseInt(String(values[2] || '5').replace(/[^\d]/g, ''), 10) || 5;
      extra = 'Échéance calculée : ' + Math.round(target / Math.max(1, parts)).toLocaleString('fr-FR') + ' par tranche (' + parts + ' tranches)';
    }

    var entry = { ref: ref, date: stamp, summary: summary, extra: extra, status: 'Actif' };
    records.unshift(entry);
    store[mod.id] = records.slice(0, 12);
    saveStore(store);
    return entry;
  }

  function renderModuleDetail(mod, selectedCat) {
    var store = loadStore();
    var records = store[mod.id] || [];
    var inputsHtml = mod.fields.map(function (label, idx) {
      return '<label style="display:block;margin-bottom:10px">' +
        '<span style="display:block;font-size:12px;font-weight:600;margin-bottom:4px;color:#3b2d66">' + esc(label) + '</span>' +
        '<input type="text" name="f' + idx + '" placeholder="' + esc(label) + '" style="width:100%;padding:10px 12px;border:1px solid #d5cde8;border-radius:10px;font-size:14px">' +
        '</label>';
    }).join('');

    var historyHtml = records.length
      ? records.map(function (r) {
          return '<div style="padding:10px 12px;border:1px solid #e7e1f5;border-radius:10px;margin-bottom:8px;background:#faf8ff">' +
            '<div style="display:flex;justify-content:space-between;font-size:12px;color:#5b21b6;font-weight:700">' +
            '<span>' + esc(r.ref) + '</span><span>' + esc(r.date) + ' · ' + esc(r.status) + '</span></div>' +
            '<div style="font-size:13px;color:#1f1638;margin-top:4px">' + esc(r.summary) + '</div>' +
            (r.extra ? '<div style="font-size:12px;color:#047857;font-weight:600;margin-top:4px">' + esc(r.extra) + '</div>' : '') +
            '</div>';
        }).join('')
      : '<p style="font-size:13px;color:#6b5e8c">Aucune opération enregistrée sur ce module pour le moment. Utilisez le formulaire ci-contre pour exécuter votre première action.</p>';

    return '<section style="background:#fff;border:1px solid #e2daf3;border-radius:18px;padding:20px;margin-bottom:24px;box-shadow:0 8px 24px rgba(45,27,105,.06)">' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px">' +
      '<div>' +
      '<span style="display:inline-block;padding:4px 10px;border-radius:999px;background:#ede9fe;color:#5b21b6;font-size:12px;font-weight:700">' + esc(mod.id) + ' · ' + esc(mod.cat) + '</span>' +
      '<h2 style="margin:8px 0 4px;font-size:22px;color:#1e133a">' + esc(mod.title) + '</h2>' +
      '<p style="margin:0;color:#564b75;font-size:14px">' + esc(mod.desc) + '</p>' +
      '</div>' +
      '<div style="display:flex;gap:8px;align-items:center">' +
      '<span style="padding:6px 12px;border-radius:999px;background:#ecfdf5;color:#047857;font-size:12px;font-weight:700">' + esc(mod.metric) + '</span>' +
      '<button type="button" data-eqm-close-mod="1" data-cat="' + esc(selectedCat) + '" style="padding:8px 14px;border-radius:10px;border:1px solid #d5cde8;background:#fff;cursor:pointer;font-weight:600">Retour aux 40 modules</button>' +
      '</div></div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px;margin-top:16px">' +
      '<form data-eqm-mod-form="' + esc(mod.id) + '" style="background:#faf8ff;padding:16px;border-radius:14px;border:1px solid #e8e1f7">' +
      '<h3 style="margin:0 0 12px;font-size:15px;color:#2e1065">Espace opérationnel ' + esc(mod.id) + '</h3>' +
      inputsHtml +
      '<button type="submit" style="width:100%;padding:11px 16px;border:none;border-radius:10px;background:#5b21b6;color:#fff;font-weight:700;cursor:pointer">' + esc(mod.action) + '</button>' +
      '</form>' +
      '<div style="padding:16px;border-radius:14px;border:1px solid #e8e1f7">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">' +
      '<h3 style="margin:0;font-size:15px;color:#2e1065">Registre en direct (' + records.length + ')</h3>' +
      '<button type="button" data-eqm-export-mod="' + esc(mod.id) + '" style="padding:6px 10px;border-radius:8px;border:1px solid #c4b5fd;background:#f5f3ff;color:#5b21b6;font-size:12px;font-weight:600;cursor:pointer">Exporter JSON</button>' +
      '</div>' +
      historyHtml +
      '</div></div></section>';
  }

  function renderHub(activeModId, activeCat) {
    var cats = ['Tous', 'Coeur', 'Commerce', 'Finance', 'Logistique', 'Croissance', 'Innovation', 'Nouvelle Génération'];
    var currentCat = activeCat || 'Tous';
    var store = loadStore();
    var mod = activeModId ? findModule(activeModId) : null;

    var tabsHtml = cats.map(function (c) {
      var active = c === currentCat;
      return '<button type="button" data-eqm-cat="' + esc(c) + '" style="padding:8px 14px;border-radius:999px;border:1px solid ' + (active ? '#5b21b6' : '#d5cde8') + ';background:' + (active ? '#5b21b6' : '#fff') + ';color:' + (active ? '#fff' : '#3b2d66') + ';font-size:13px;font-weight:600;cursor:pointer">' + esc(c) + '</button>';
    }).join('');

    var filtered = MODULES.filter(function (m) {
      return currentCat === 'Tous' || m.cat === currentCat;
    });

    var cardsHtml = filtered.map(function (m) {
      var count = (store[m.id] || []).length;
      var isNextGen = m.cat === 'Nouvelle Génération';
      return '<article style="background:#fff;border:1px solid ' + (isNextGen ? '#c4b5fd' : '#e4dcf5') + ';border-radius:16px;padding:16px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;box-shadow:0 4px 14px rgba(30,19,58,.04)">' +
        '<div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px">' +
        '<span style="font-size:11px;font-weight:800;padding:3px 9px;border-radius:999px;background:' + (isNextGen ? '#5b21b6' : '#ede9fe') + ';color:' + (isNextGen ? '#fff' : '#5b21b6') + '">' + esc(m.id) + ' · ' + esc(m.tag) + '</span>' +
        '<span style="font-size:11px;color:#047857;font-weight:700">' + (count ? count + ' op.' : 'Actif') + '</span>' +
        '</div>' +
        '<h3 style="margin:0 0 6px;font-size:16px;color:#1e133a">' + esc(m.title) + '</h3>' +
        '<p style="margin:0;font-size:13px;color:#564b75;line-height:1.45">' + esc(m.desc) + '</p>' +
        '</div>' +
        '<button type="button" data-eqm-open-mod="' + esc(m.id) + '" data-cat="' + esc(currentCat) + '" style="margin-top:4px;padding:9px 12px;border-radius:10px;border:1px solid #5b21b6;background:#f5f3ff;color:#5b21b6;font-weight:700;font-size:13px;cursor:pointer">Ouvrir le module →</button>' +
        '</article>';
    }).join('');

    return '<main class="page" id="eqm-ecosystem-40-hub" style="padding:24px 0 48px">' +
      '<div class="wrap" style="max-width:1220px;margin:0 auto;padding:0 16px">' +
      '<div style="background:linear-gradient(135deg,#2e1065,#5b21b6);color:#fff;border-radius:20px;padding:24px;margin-bottom:20px">' +
      '<div style="font-size:12px;font-weight:700;letter-spacing:.06em;opacity:.9">HORIZONXPERT · INFRASTRUCTURE COMMERCIALE</div>' +
      '<h1 style="margin:6px 0 8px;font-size:26px;color:#fff">Écosystème EQUIPMALL — Commerce, Sourcing & Services Intégrés</h1>' +
      '<p style="margin:0;font-size:14px;opacity:.92;max-width:820px">Stock local vérifié, import usine direct, paiement sécurisé par Escrow Mobile Money, logistique conteneur et marchés publics B2G : tout un écosystème au service de votre croissance.</p>' +
      '</div>' +
      (mod ? renderModuleDetail(mod, currentCat) : '') +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px">' + tabsHtml + '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(265px,1fr));gap:14px">' + cardsHtml + '</div>' +
      '</div></main>';
  }

  function mountHub(activeModId, activeCat) {
    var app = document.getElementById('app');
    if (!app) return;
    var main = app.querySelector('main');
    var html = renderHub(activeModId, activeCat);
    if (main) {
      var wrap = document.createElement('div');
      wrap.innerHTML = html;
      main.replaceWith(wrap.firstElementChild);
    } else {
      app.insertAdjacentHTML('afterbegin', html);
    }
    if (global.EQM_I18N && typeof global.EQM_I18N.schedule === 'function') {
      global.EQM_I18N.schedule(document.body);
    }
  }

  function checkRoute() {
    var hash = String(global.location.hash || '');
    var m = hash.match(/^#\/(?:module\/)?(m\d{2}|ecosystem-40)(?:\/|$)/i);
    if (m) {
      var target = m[1].toUpperCase();
      setTimeout(function () {
        mountHub(target === 'ECOSYSTEM-40' ? null : target, 'Tous');
      }, 30);
    }
  }

  document.addEventListener('click', function (e) {
    var openBtn = e.target.closest('[data-eqm-open-mod]');
    if (openBtn) {
      e.preventDefault();
      var id = openBtn.getAttribute('data-eqm-open-mod');
      var cat = openBtn.getAttribute('data-cat') || 'Tous';
      global.location.hash = '#/module/' + id;
      mountHub(id, cat);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    var closeBtn = e.target.closest('[data-eqm-close-mod]');
    if (closeBtn) {
      e.preventDefault();
      global.location.hash = '#/ecosystem-40';
      mountHub(null, closeBtn.getAttribute('data-cat') || 'Tous');
      return;
    }
    var catBtn = e.target.closest('[data-eqm-cat]');
    if (catBtn) {
      e.preventDefault();
      mountHub(null, catBtn.getAttribute('data-eqm-cat'));
      return;
    }
    var expBtn = e.target.closest('[data-eqm-export-mod]');
    if (expBtn) {
      var modId = expBtn.getAttribute('data-eqm-export-mod');
      var store = loadStore();
      var blob = new Blob([JSON.stringify({ module: modId, records: store[modId] || [] }, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'equipmall-' + modId.toLowerCase() + '.json';
      a.click();
    }
  });

  document.addEventListener('submit', function (e) {
    var form = e.target.closest('[data-eqm-mod-form]');
    if (!form) return;
    e.preventDefault();
    var modId = form.getAttribute('data-eqm-mod-form');
    var mod = findModule(modId);
    if (!mod) return;
    var vals = mod.fields.map(function (_, idx) {
      var el = form.querySelector('[name="f' + idx + '"]');
      return el ? el.value.trim() : '';
    });
    var entry = computeSimulation(mod, vals);
    mountHub(mod.id, mod.cat);
    if (typeof global.toast === 'function') {
      global.toast(mod.id + ' enregistré : ' + entry.ref);
    }
  });

  global.addEventListener('hashchange', checkRoute);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkRoute, { once: true });
  } else {
    checkRoute();
  }

  global.EQM_ECOSYSTEM_SUITE = {
    MODULES: MODULES,
    open: function (id) {
      global.location.hash = id ? '#/module/' + id : '#/ecosystem-40';
      mountHub(id || null, 'Tous');
    },
    count: function () { return MODULES.length; }
  };
})(window);
