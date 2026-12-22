import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';

const STUDIO_TABS = [
  ['forms', 'Form Builder (CRUD)'],
  ['rules', 'Rules Engine (SI/ALORS)'],
  ['workflows', 'Workflow Builder'],
  ['documents', 'Document Studio (PDF)'],
  ['cms', 'CMS & Landing Pages'],
  ['ai_gov', 'AI Governance'],
  ['global_cfg', 'Config Globale & MFA'],
  ['tasks_notifs', 'Tâches & Notifications'],
  ['recette_20', 'Recette REC-001→020'],
];

export default function AdminPremiumStudiosV14({ initialStudio = 'forms', darkMode = false }) {
  const [studio, setStudio] = useState(initialStudio);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  // Data states
  const [forms, setForms] = useState([]);
  const [rules, setRules] = useState([]);
  const [workflows, setWorkflows] = useState([]);
  const [docs, setDocs] = useState([]);
  const [pages, setPages] = useState([]);
  const [aiPolicies, setAiPolicies] = useState([]);
  const [configs, setConfigs] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [notifs, setNotifs] = useState([]);
  const [recette, setRecette] = useState(null);

  // Form Builder creator
  const [newFormKey, setNewFormKey] = useState('');
  const [newFormTitle, setNewFormTitle] = useState('');
  const [newFormTarget, setNewFormTarget] = useState('product_publish');
  const [newFormCountry, setNewFormCountry] = useState('TG');
  const [newFormFields, setNewFormFields] = useState('Marque:text:oui, Modèle:text:oui, Prix indicatif:number:non');

  // Rules Engine creator
  const [newRuleKey, setNewRuleKey] = useState('');
  const [newRuleTitle, setNewRuleTitle] = useState('');
  const [newRuleDomain, setNewRuleDomain] = useState('publication');
  const [newRuleCond, setNewRuleCond] = useState('{"country":"TG","marketplace":"industrial"}');
  const [newRuleAct, setNewRuleAct] = useState('["require_specs","route_to_moderation"]');

  // Workflow creator
  const [newWfKey, setNewWfKey] = useState('');
  const [newWfTitle, setNewWfTitle] = useState('');
  const [newWfTrigger, setNewWfTrigger] = useState('listing_submitted');
  const [newWfSteps, setNewWfSteps] = useState('Vérification KYB, Contrôle qualité, Validation humaine, Publication');

  // Document Studio creator
  const [docType, setDocType] = useState('proforma');
  const [docTitle, setDocTitle] = useState('');
  const [docClient, setDocClient] = useState('');
  const [docOrg, setDocOrg] = useState('');
  const [docCountry, setDocCountry] = useState('TG');
  const [docItemLabel, setDocItemLabel] = useState('Équipement industriel / Fourniture');
  const [docQty, setDocQty] = useState('1');
  const [docUnitPrice, setDocUnitPrice] = useState('250000');
  const [docTaxPct, setDocTaxPct] = useState('18');
  const [docTerms, setDocTerms] = useState('Validité 15 jours · Livraison selon incoterm convenu · EQUIPMALL / HORIZONXPERT');

  // CMS Landing Page creator
  const [pageSlug, setPageSlug] = useState('');
  const [pageTitle, setPageTitle] = useState('');
  const [pageType, setPageType] = useState('landing');
  const [pageCountry, setPageCountry] = useState('TG');
  const [pageSeoTitle, setPageSeoTitle] = useState('');
  const [pageMetaDesc, setPageMetaDesc] = useState('');
  const [pageHeroText, setPageHeroText] = useState('');

  // Task creator
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDomain, setTaskDomain] = useState('D');
  const [taskPriority, setTaskPriority] = useState('high');
  const [taskAssignee, setTaskAssignee] = useState('');

  useEffect(() => {
    setStudio(initialStudio);
  }, [initialStudio]);

  const cardStyle = {
    background: darkMode ? '#1e293b' : '#ffffff',
    color: darkMode ? '#f1f5f9' : '#0f172a',
    border: `1px solid ${darkMode ? '#334155' : '#e2e8f0'}`,
    borderRadius: 12,
    padding: 16,
  };

  const inputStyle = {
    padding: '8px 10px',
    borderRadius: 6,
    border: `1px solid ${darkMode ? '#475569' : '#cbd5e1'}`,
    background: darkMode ? '#0f172a' : '#fff',
    color: darkMode ? '#f8fafc' : '#0f172a',
    fontSize: 13,
  };

  async function loadAll() {
    setLoading(true);
    try {
      const [fRes, rRes, wRes, dRes, pRes, aRes, cRes, tRes, nRes] = await Promise.all([
        supabase.from('admin_dynamic_forms').select('*').order('form_key'),
        supabase.from('admin_business_rules').select('*').order('priority'),
        supabase.from('admin_workflows').select('*').order('workflow_key'),
        supabase.from('business_documents').select('*').order('created_at', { ascending: false }).limit(30),
        supabase.from('cms_landing_pages').select('*').order('updated_at', { ascending: false }).limit(30),
        supabase.from('ai_governance_policies').select('*').order('policy_key'),
        supabase.from('platform_global_config').select('*').order('category'),
        supabase.from('admin_tasks').select('*').order('created_at', { ascending: false }).limit(40),
        supabase.from('admin_notifications').select('*').order('created_at', { ascending: false }).limit(30),
      ]);
      if (fRes.data) setForms(fRes.data);
      if (rRes.data) setRules(rRes.data);
      if (wRes.data) setWorkflows(wRes.data);
      if (dRes.data) setDocs(dRes.data);
      if (pRes.data) setPages(pRes.data);
      if (aRes.data) setAiPolicies(aRes.data);
      if (cRes.data) setConfigs(cRes.data);
      if (tRes.data) setTasks(tRes.data);
      if (nRes.data) setNotifs(nRes.data);
    } catch (e) {
      setMsg(`Erreur chargement V14.0 : ${e?.message || e}`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function saveForm(e) {
    e.preventDefault();
    if (!newFormKey.trim() || !newFormTitle.trim()) return;
    const fields = newFormFields.split(',').map((item, idx) => {
      const [label, type = 'text', req = 'non'] = item.split(':').map((x) => x.trim());
      return { name: `field_${idx + 1}`, label, type, required: req.toLowerCase() === 'oui' };
    });
    const { error } = await supabase.from('admin_dynamic_forms').upsert({
      form_key: newFormKey.trim().toLowerCase().replace(/\s+/g, '_'),
      title: newFormTitle.trim(),
      target_type: newFormTarget,
      country_scope: newFormCountry,
      fields_schema: fields,
      is_published: true,
      updated_at: new Date().toISOString(),
    });
    if (error) setMsg(`Erreur Form Builder : ${error.message}`);
    else {
      setNewFormKey('');
      setNewFormTitle('');
      setMsg('Formulaire dynamique enregistré et publié dans Supabase.');
      loadAll();
    }
  }

  async function saveRule(e) {
    e.preventDefault();
    if (!newRuleKey.trim() || !newRuleTitle.trim()) return;
    let condObj = {};
    let actArr = [];
    try {
      condObj = JSON.parse(newRuleCond);
      actArr = JSON.parse(newRuleAct);
    } catch {
      setMsg('JSON invalide dans Conditions ou Actions.');
      return;
    }
    const { error } = await supabase.from('admin_business_rules').upsert({
      rule_key: newRuleKey.trim().toLowerCase().replace(/\s+/g, '_'),
      title: newRuleTitle.trim(),
      domain: newRuleDomain,
      conditions: condObj,
      actions: actArr,
      is_active: true,
      updated_at: new Date().toISOString(),
    });
    if (error) setMsg(`Erreur Rules Engine : ${error.message}`);
    else {
      setNewRuleKey('');
      setNewRuleTitle('');
      setMsg('Règle métier SI/ALORS enregistrée et activée.');
      loadAll();
    }
  }

  async function saveWorkflow(e) {
    e.preventDefault();
    if (!newWfKey.trim() || !newWfTitle.trim()) return;
    const steps = newWfSteps.split(',').map((s) => s.trim()).filter(Boolean);
    const { error } = await supabase.from('admin_workflows').upsert({
      workflow_key: newWfKey.trim().toLowerCase().replace(/\s+/g, '_'),
      title: newWfTitle.trim(),
      process_type: 'custom',
      trigger_event: newWfTrigger.trim(),
      steps,
      is_active: true,
      updated_at: new Date().toISOString(),
    });
    if (error) setMsg(`Erreur Workflow : ${error.message}`);
    else {
      setNewWfKey('');
      setNewWfTitle('');
      setMsg('Workflow versionné sauvegardé dans Supabase.');
      loadAll();
    }
  }

  async function createDocument(e) {
    e.preventDefault();
    if (!docTitle.trim() || !docClient.trim()) return;
    const qty = Number(docQty) || 1;
    const unit = Number(docUnitPrice) || 0;
    const subtotal = qty * unit;
    const tax = Math.round((subtotal * (Number(docTaxPct) || 0)) / 100);
    const total = subtotal + tax;
    const docNum = `EQM-${docType.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-6)}`;
    const { error } = await supabase.from('business_documents').insert({
      doc_number: docNum,
      doc_type: docType,
      title: docTitle.trim(),
      client_name: docClient.trim(),
      client_org: docOrg.trim() || null,
      country_code: docCountry,
      currency: 'XOF',
      items: [{ label: docItemLabel, qty, unit_price: unit, total: subtotal }],
      subtotal,
      tax_amount: tax,
      total_amount: total,
      commercial_terms: docTerms,
      provenance: 'direct_owned',
      status: 'validated',
    });
    if (error) setMsg(`Erreur Document Studio : ${error.message}`);
    else {
      setDocTitle('');
      setDocClient('');
      setMsg(`Document ${docNum} généré et archivé dans Supabase.`);
      loadAll();
    }
  }

  function printDocumentPdf(doc) {
    const w = window.open('', '_blank', 'width=840,height=920');
    if (!w) return;
    const itemsHtml = (Array.isArray(doc.items) ? doc.items : [])
      .map((it) => `<tr><td>${it.label}</td><td style="text-align:right">${it.qty}</td><td style="text-align:right">${Number(it.unit_price).toLocaleString()} ${doc.currency}</td><td style="text-align:right"><strong>${Number(it.total).toLocaleString()} ${doc.currency}</strong></td></tr>`)
      .join('');
    w.document.write(`<!doctype html><html><head><title>${doc.doc_number}</title><style>body{font-family:Arial,sans-serif;padding:32px;color:#0f172a}table{width:100%;border-collapse:collapse;margin:20px 0}th,td{border:1px solid #cbd5e1;padding:10px;text-align:left}th{background:#f1f5f9}.hdr{display:flex;justify-content:space-between;border-bottom:2px solid #0f172a;padding-bottom:14px}</style></head><body><div class="hdr"><div><h1 style="margin:0">EQUIPMALL · HORIZONXPERT</h1><div style="font-size:12px">RCCM TG-LFW-01-2025-A10-00914 · NIF 1002020014 · Lomé, Togo<br/>Tél/WhatsApp : +228 92 36 67 89 / +223 70 07 75 81 · horizonxpert1@gmail.com</div></div><div style="text-align:right"><div style="font-size:18px;font-weight:700">${doc.doc_type.toUpperCase()}</div><div>N° ${doc.doc_number}</div><div>Date : ${new Date(doc.created_at).toLocaleDateString('fr-FR')}</div></div></div><h2>${doc.title}</h2><p><strong>Client :</strong> ${doc.client_name} ${doc.client_org ? `(${doc.client_org})` : ''} · <strong>Pays :</strong> ${doc.country_code} · <strong>Registre :</strong> ${doc.provenance}</p><table><thead><tr><th>Désignation</th><th>Qté</th><th>Prix unitaire</th><th>Total</th></tr></thead><tbody>${itemsHtml}</tbody></table><div style="text-align:right;font-size:15px"><div>Sous-total : ${Number(doc.subtotal).toLocaleString()} ${doc.currency}</div><div>Taxes : ${Number(doc.tax_amount).toLocaleString()} ${doc.currency}</div><div style="font-size:18px;font-weight:700;margin-top:6px">TOTAL TTC : ${Number(doc.total_amount).toLocaleString()} ${doc.currency}</div></div><p style="margin-top:24px;font-size:12px;color:#475569">${doc.commercial_terms || ''}</p><script>window.print();</script></body></html>`);
    w.document.close();
  }

  async function saveCmsPage(e) {
    e.preventDefault();
    if (!pageSlug.trim() || !pageTitle.trim()) return;
    const { error } = await supabase.from('cms_landing_pages').upsert({
      slug: pageSlug.trim().toLowerCase().replace(/\s+/g, '-'),
      title: pageTitle.trim(),
      page_type: pageType,
      country_scope: pageCountry,
      seo_title: pageSeoTitle.trim() || pageTitle.trim(),
      meta_description: pageMetaDesc.trim(),
      blocks: [{ type: 'hero', heading: pageTitle.trim(), body: pageHeroText.trim() }],
      status: 'published',
      published_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    if (error) setMsg(`Erreur CMS : ${error.message}`);
    else {
      setPageSlug('');
      setPageTitle('');
      setMsg('Page CMS / Landing Page publiée dans Supabase.');
      loadAll();
    }
  }

  async function toggleAiPolicy(pol) {
    const { error } = await supabase
      .from('ai_governance_policies')
      .update({ is_enabled: !pol.is_enabled, updated_at: new Date().toISOString() })
      .eq('policy_key', pol.policy_key);
    if (error) setMsg(`Erreur IA Governance : ${error.message}`);
    else loadAll();
  }

  async function updateConfigValue(cfg, newVal) {
    const { error } = await supabase
      .from('platform_global_config')
      .update({ value_text: newVal, version: (cfg.version || 1) + 1, updated_at: new Date().toISOString() })
      .eq('config_key', cfg.config_key);
    if (error) setMsg(`Erreur Config : ${error.message}`);
    else {
      setMsg(`Paramètre "${cfg.label}" mis à jour (v${(cfg.version || 1) + 1}).`);
      loadAll();
    }
  }

  async function addTask(e) {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    const { error } = await supabase.from('admin_tasks').insert({
      title: taskTitle.trim(),
      domain: taskDomain,
      priority: taskPriority,
      assigned_to: taskAssignee.trim() || 'Équipe EQUIPMALL',
      status: 'todo',
    });
    if (error) setMsg(`Erreur tâche : ${error.message}`);
    else {
      setTaskTitle('');
      setTaskAssignee('');
      loadAll();
    }
  }

  async function updateTaskStatus(task, status) {
    await supabase.from('admin_tasks').update({ status, updated_at: new Date().toISOString() }).eq('id', task.id);
    loadAll();
  }

  async function runRecette20() {
    setLoading(true);
    setMsg('');
    const { data, error } = await supabase.rpc('admin_run_recette_v14');
    setLoading(false);
    if (error) setMsg(`Erreur Recette V14.0 : ${error.message}`);
    else setRecette(data);
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ background: 'linear-gradient(135deg,#0f172a,#1e3a8a)', color: '#fff', padding: 16, borderRadius: 12 }}>
        <div style={{ fontSize: 11, opacity: 0.8, letterSpacing: 1, textTransform: 'uppercase' }}>
          EQUIPMALL Control Center V14.0 · Studios Premium Complets (100 % Supabase)
        </div>
        <h2 style={{ margin: '4px 0 10px', fontSize: 19 }}>
          Éditeurs No-Code · Document Studio PDF · CMS · IA Governance · Recette 20/20
        </h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {STUDIO_TABS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setStudio(id)}
              style={{
                padding: '7px 11px',
                borderRadius: 8,
                border: '1px solid rgba(255,255,255,0.22)',
                background: studio === id ? '#f97316' : 'rgba(255,255,255,0.1)',
                color: '#fff',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: 12,
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {msg && (
        <div style={{ padding: 10, borderRadius: 8, background: '#dbeafe', color: '#1e3a8a', fontSize: 13 }}>
          {msg}
        </div>
      )}

      {studio === 'forms' && (
        <div style={{ display: 'grid', gap: 14 }}>
          <form onSubmit={saveForm} style={{ ...cardStyle, display: 'grid', gap: 10 }}>
            <h3 style={{ margin: 0, fontSize: 15 }}>Créer / Modifier un Formulaire Dynamique</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 }}>
              <input style={inputStyle} value={newFormKey} onChange={(e) => setNewFormKey(e.target.value)} placeholder="Clé (ex: rental_request_tg)" required />
              <input style={inputStyle} value={newFormTitle} onChange={(e) => setNewFormTitle(e.target.value)} placeholder="Titre du formulaire" required />
              <select style={inputStyle} value={newFormTarget} onChange={(e) => setNewFormTarget(e.target.value)}>
                <option value="product_publish">Publication produit</option>
                <option value="service_publish">Publication service</option>
                <option value="seller_onboarding">Inscription vendeur KYB</option>
                <option value="rfq">Demande de devis RFQ</option>
                <option value="rental">Location / Leasing</option>
              </select>
              <input style={inputStyle} value={newFormCountry} onChange={(e) => setNewFormCountry(e.target.value)} placeholder="Pays (TG, ML, *)" />
            </div>
            <input style={inputStyle} value={newFormFields} onChange={(e) => setNewFormFields(e.target.value)} placeholder="Champs (Libellé:type:oui/non séparés par virgules)" />
            <div><button type="submit" style={{ padding: '8px 14px', borderRadius: 8, border: 0, background: '#2563eb', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>Enregistrer & Publier Formulaire</button></div>
          </form>
          <div style={cardStyle}>
            <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>Formulaires actifs ({forms.length})</h3>
            {forms.map((f) => (
              <div key={f.form_key} style={{ padding: 10, borderBottom: '1px solid #e2e8f0' }}>
                <strong>{f.title}</strong> <span style={{ fontSize: 12, opacity: 0.7 }}>({f.form_key} · {f.target_type} · {f.country_scope})</span>
                <div style={{ fontSize: 12, marginTop: 4 }}>{(Array.isArray(f.fields_schema) ? f.fields_schema : []).map((x) => `${x.label}${x.required ? '*' : ''}`).join(' · ')}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {studio === 'rules' && (
        <div style={{ display: 'grid', gap: 14 }}>
          <form onSubmit={saveRule} style={{ ...cardStyle, display: 'grid', gap: 10 }}>
            <h3 style={{ margin: 0, fontSize: 15 }}>Créer une Règle Métier SI / ALORS</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 }}>
              <input style={inputStyle} value={newRuleKey} onChange={(e) => setNewRuleKey(e.target.value)} placeholder="Clé règle" required />
              <input style={inputStyle} value={newRuleTitle} onChange={(e) => setNewRuleTitle(e.target.value)} placeholder="Description règle" required />
              <select style={inputStyle} value={newRuleDomain} onChange={(e) => setNewRuleDomain(e.target.value)}>
                <option value="publication">Publication</option>
                <option value="pricing">Tarification</option>
                <option value="moderation">Modération</option>
                <option value="logistics">Logistique</option>
              </select>
            </div>
            <input style={inputStyle} value={newRuleCond} onChange={(e) => setNewRuleCond(e.target.value)} placeholder='Conditions JSON' />
            <input style={inputStyle} value={newRuleAct} onChange={(e) => setNewRuleAct(e.target.value)} placeholder='Actions JSON' />
            <div><button type="submit" style={{ padding: '8px 14px', borderRadius: 8, border: 0, background: '#2563eb', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>Activer Règle SI/ALORS</button></div>
          </form>
          <div style={cardStyle}>
            <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>Règles enregistrées ({rules.length})</h3>
            {rules.map((r) => (
              <div key={r.rule_key} style={{ padding: 10, borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong>{r.title}</strong> ({r.domain})
                  <div style={{ fontSize: 12, opacity: 0.75 }}>SI {JSON.stringify(r.conditions)} → ALORS {JSON.stringify(r.actions)}</div>
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, color: r.is_active ? '#16a34a' : '#64748b' }}>{r.is_active ? 'ACTIVE' : 'OFF'}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {studio === 'workflows' && (
        <div style={{ display: 'grid', gap: 14 }}>
          <form onSubmit={saveWorkflow} style={{ ...cardStyle, display: 'grid', gap: 10 }}>
            <h3 style={{ margin: 0, fontSize: 15 }}>Créer un Workflow Versionné</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 }}>
              <input style={inputStyle} value={newWfKey} onChange={(e) => setNewWfKey(e.target.value)} placeholder="Clé workflow" required />
              <input style={inputStyle} value={newWfTitle} onChange={(e) => setNewWfTitle(e.target.value)} placeholder="Nom du circuit" required />
              <input style={inputStyle} value={newWfTrigger} onChange={(e) => setNewWfTrigger(e.target.value)} placeholder="Déclencheur" />
            </div>
            <input style={inputStyle} value={newWfSteps} onChange={(e) => setNewWfSteps(e.target.value)} placeholder="Étapes séparées par virgules" />
            <div><button type="submit" style={{ padding: '8px 14px', borderRadius: 8, border: 0, background: '#2563eb', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>Sauvegarder Workflow</button></div>
          </form>
          <div style={cardStyle}>
            <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>Circuits de validation ({workflows.length})</h3>
            {workflows.map((w) => (
              <div key={w.workflow_key} style={{ padding: 10, borderBottom: '1px solid #e2e8f0' }}>
                <strong>{w.title}</strong> <span style={{ fontSize: 12, opacity: 0.7 }}>({w.trigger_event} · v{w.version})</span>
                <div style={{ fontSize: 12, marginTop: 4 }}>{(Array.isArray(w.steps) ? w.steps : []).join(' → ')}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {studio === 'documents' && (
        <div style={{ display: 'grid', gap: 14 }}>
          <form onSubmit={createDocument} style={{ ...cardStyle, display: 'grid', gap: 10 }}>
            <h3 style={{ margin: 0, fontSize: 15 }}>Business Document Studio (Devis · Proforma · Contrat · Export PDF)</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8 }}>
              <select style={inputStyle} value={docType} onChange={(e) => setDocType(e.target.value)}>
                <option value="proforma">Facture Proforma</option>
                <option value="quote">Devis Commercial</option>
                <option value="purchase_order">Bon de Commande</option>
                <option value="contract">Contrat Commercial</option>
                <option value="technical_sheet">Fiche Technique</option>
              </select>
              <input style={inputStyle} value={docTitle} onChange={(e) => setDocTitle(e.target.value)} placeholder="Objet du document" required />
              <input style={inputStyle} value={docClient} onChange={(e) => setDocClient(e.target.value)} placeholder="Nom client / acheteur" required />
              <input style={inputStyle} value={docOrg} onChange={(e) => setDocOrg(e.target.value)} placeholder="Entreprise / Organisation" />
              <input style={inputStyle} value={docCountry} onChange={(e) => setDocCountry(e.target.value)} placeholder="Pays (TG, ML...)" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: 8 }}>
              <input style={inputStyle} value={docItemLabel} onChange={(e) => setDocItemLabel(e.target.value)} placeholder="Désignation article" />
              <input style={inputStyle} type="number" value={docQty} onChange={(e) => setDocQty(e.target.value)} placeholder="Qté" />
              <input style={inputStyle} type="number" value={docUnitPrice} onChange={(e) => setDocUnitPrice(e.target.value)} placeholder="PU (XOF)" />
              <input style={inputStyle} type="number" value={docTaxPct} onChange={(e) => setDocTaxPct(e.target.value)} placeholder="TVA %" />
            </div>
            <input style={inputStyle} value={docTerms} onChange={(e) => setDocTerms(e.target.value)} placeholder="Conditions commerciales" />
            <div><button type="submit" style={{ padding: '8px 14px', borderRadius: 8, border: 0, background: '#0f172a', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>Créer & Archiver Document</button></div>
          </form>
          <div style={cardStyle}>
            <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>Documents archivés ({docs.length})</h3>
            {docs.map((d) => (
              <div key={d.id} style={{ padding: 10, borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <strong>{d.doc_number}</strong> · {d.title} ({d.client_name})
                  <div style={{ fontSize: 12, opacity: 0.75 }}>{d.doc_type.toUpperCase()} · {Number(d.total_amount).toLocaleString()} {d.currency} · {d.provenance}</div>
                </div>
                <button type="button" onClick={() => printDocumentPdf(d)} style={{ padding: '6px 12px', borderRadius: 6, border: 0, background: '#2563eb', color: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
                  Exporter / Imprimer PDF
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {studio === 'cms' && (
        <div style={{ display: 'grid', gap: 14 }}>
          <form onSubmit={saveCmsPage} style={{ ...cardStyle, display: 'grid', gap: 10 }}>
            <h3 style={{ margin: 0, fontSize: 15 }}>CMS & Landing Page Builder (SEO + Open Graph)</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 }}>
              <input style={inputStyle} value={pageSlug} onChange={(e) => setPageSlug(e.target.value)} placeholder="Slug URL (ex: promo-btp-lome)" required />
              <input style={inputStyle} value={pageTitle} onChange={(e) => setPageTitle(e.target.value)} placeholder="Titre page" required />
              <select style={inputStyle} value={pageType} onChange={(e) => setPageType(e.target.value)}>
                <option value="landing">Landing Page Campagne</option>
                <option value="country">Page Pays</option>
                <option value="marketplace">Page Marketplace</option>
                <option value="guide">Guide Pro / Article</option>
                <option value="faq">FAQ / Aide</option>
              </select>
              <input style={inputStyle} value={pageCountry} onChange={(e) => setPageCountry(e.target.value)} placeholder="Pays (TG, ML, ALL)" />
            </div>
            <input style={inputStyle} value={pageSeoTitle} onChange={(e) => setPageSeoTitle(e.target.value)} placeholder="Titre SEO / Open Graph" />
            <input style={inputStyle} value={pageMetaDesc} onChange={(e) => setPageMetaDesc(e.target.value)} placeholder="Meta description SEO" />
            <textarea style={inputStyle} rows={2} value={pageHeroText} onChange={(e) => setPageHeroText(e.target.value)} placeholder="Contenu principal / bloc Hero" />
            <div><button type="submit" style={{ padding: '8px 14px', borderRadius: 8, border: 0, background: '#16a34a', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>Publier Page CMS</button></div>
          </form>
          <div style={cardStyle}>
            <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>Pages publiées ({pages.length})</h3>
            {pages.map((p) => (
              <div key={p.id} style={{ padding: 10, borderBottom: '1px solid #e2e8f0' }}>
                <strong>/{p.slug}</strong> — {p.title} <span style={{ fontSize: 11, color: '#16a34a', fontWeight: 700 }}>[{p.status} · {p.country_scope}]</span>
                <div style={{ fontSize: 12, opacity: 0.75 }}>SEO : {p.seo_title}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {studio === 'ai_gov' && (
        <div style={cardStyle}>
          <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>AI Governance Center ({aiPolicies.length} politiques contrôlées)</h3>
          {aiPolicies.map((pol) => (
            <div key={pol.policy_key} style={{ padding: 10, borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <div>
                <strong>{pol.feature_name}</strong> <span style={{ fontSize: 12, opacity: 0.7 }}>({pol.model_name} · quota {pol.monthly_quota_calls}/mois)</span>
                <div style={{ fontSize: 12, opacity: 0.75 }}>Autorisé : {pol.allowed_data} · Validation humaine : {pol.requires_human_validation ? 'OBLIGATOIRE' : 'Optionnelle'}</div>
              </div>
              <button type="button" onClick={() => toggleAiPolicy(pol)} style={{ padding: '6px 12px', borderRadius: 6, border: 0, background: pol.is_enabled ? '#16a34a' : '#64748b', color: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
                {pol.is_enabled ? 'ACTIVÉ' : 'DÉSACTIVÉ'}
              </button>
            </div>
          ))}
        </div>
      )}

      {studio === 'global_cfg' && (
        <div style={cardStyle}>
          <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Global Configuration Center & Politique MFA ({configs.length})</h3>
          {configs.map((c) => (
            <div key={c.config_key} style={{ padding: 10, borderBottom: '1px solid #e2e8f0', display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: 8, alignItems: 'center' }}>
              <div><strong>{c.label}</strong><div style={{ fontSize: 11, opacity: 0.65 }}>{c.category} · {c.country_scope} · v{c.version}</div></div>
              <input style={inputStyle} defaultValue={c.value_text} onBlur={(e) => { if (e.target.value !== c.value_text) updateConfigValue(c, e.target.value); }} />
              <span style={{ fontSize: 11, opacity: 0.6 }}>Auto-save</span>
            </div>
          ))}
        </div>
      )}

      {studio === 'tasks_notifs' && (
        <div style={{ display: 'grid', gap: 14 }}>
          <form onSubmit={addTask} style={{ ...cardStyle, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <input style={{ ...inputStyle, flex: '2 1 200px' }} value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder="Nouvelle tâche opérationnelle..." required />
            <select style={inputStyle} value={taskPriority} onChange={(e) => setTaskPriority(e.target.value)}>
              <option value="urgent">Urgent</option>
              <option value="high">Haute</option>
              <option value="normal">Normale</option>
            </select>
            <input style={inputStyle} value={taskAssignee} onChange={(e) => setTaskAssignee(e.target.value)} placeholder="Responsable" />
            <button type="submit" style={{ padding: '8px 14px', borderRadius: 8, border: 0, background: '#2563eb', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>Ajouter tâche</button>
          </form>
          <div style={cardStyle}>
            <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>Tâches ({tasks.length}) & Notifications ({notifs.length})</h3>
            {tasks.map((t) => (
              <div key={t.id} style={{ padding: 8, borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div><strong>{t.title}</strong> <span style={{ fontSize: 12, opacity: 0.7 }}>({t.assigned_to} · {t.priority})</span></div>
                <select style={inputStyle} value={t.status} onChange={(e) => updateTaskStatus(t, e.target.value)}>
                  <option value="todo">À faire</option>
                  <option value="in_progress">En cours</option>
                  <option value="blocked">Bloqué</option>
                  <option value="done">Terminé</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {studio === 'recette_20' && (
        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 style={{ margin: 0, fontSize: 16 }}>Recette Complète V14.0 (REC-001 → REC-020)</h3>
            <button type="button" onClick={runRecette20} disabled={loading} style={{ padding: '8px 14px', borderRadius: 8, border: 0, background: '#16a34a', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
              {loading ? 'Exécution...' : 'Exécuter les 20 critères REC'}
            </button>
          </div>
          {recette ? (
            <div style={{ display: 'grid', gap: 6 }}>
              <div style={{ fontSize: 12, marginBottom: 6 }}>Tables protégées RLS : <strong>{recette.tables_with_rls}</strong></div>
              {(recette.checks || []).map((c) => (
                <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', padding: 8, borderRadius: 6, background: c.passed ? '#f0fdf4' : '#fef2f2', color: '#0f172a', border: `1px solid ${c.passed ? '#bbf7d0' : '#fecaca'}`, fontSize: 13 }}>
                  <div><strong>{c.id}</strong> — {c.label}</div>
                  <strong style={{ color: c.passed ? '#15803d' : '#b91c1c' }}>{c.passed ? 'OK' : 'KO'}</strong>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: 13, opacity: 0.75 }}>Clique sur « Exécuter les 20 critères REC » pour auditer en direct la conformité complète dans Supabase.</p>
          )}
        </div>
      )}
    </div>
  );
}
