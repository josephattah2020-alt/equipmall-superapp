import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';

const TABS = [
  ['approvals', 'Double Validation (4-Eyes)'],
  ['forms_rules', 'Form Builder & Rules Engine'],
  ['workflows', 'Workflow Builder'],
  ['data_quality', 'Data Quality Center'],
  ['simulations', 'Scenario & Simulation'],
  ['recette', 'Recette REC-001→020'],
];

const ACTION_TYPES = [
  ['commission_rate_change', 'Changement taux de commission'],
  ['financial_rule_change', 'Modification règle financière'],
  ['payment_provider_activation', 'Activation moyen de paiement / PSP'],
  ['major_operator_suspension', 'Suspension opérateur majeur'],
  ['admin_permission_change', 'Modification permissions admin'],
  ['mass_archive_or_delete', 'Archivage / suppression massif'],
  ['security_setting_change', 'Paramètre de sécurité'],
  ['legal_terms_publish', 'Publication CGV / conditions'],
];

export default function AdminEnterpriseToolsV13_1({ initialSection = 'approvals' }) {
  const [section, setSection] = useState(initialSection);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const [approvals, setApprovals] = useState([]);
  const [forms, setForms] = useState([]);
  const [rules, setRules] = useState([]);
  const [workflows, setWorkflows] = useState([]);
  const [dqReport, setDqReport] = useState(null);
  const [simulations, setSimulations] = useState([]);
  const [recette, setRecette] = useState(null);

  // Formulaire nouvelle demande 4-Eyes
  const [reqType, setReqType] = useState('commission_rate_change');
  const [reqResource, setReqResource] = useState('monetization_rules');
  const [reqSummary, setReqSummary] = useState('');
  const [reqReason, setReqReason] = useState('');

  // Formulaire nouvelle simulation
  const [simTitle, setSimTitle] = useState('');
  const [simCountry, setSimCountry] = useState('TG');
  const [simRate, setSimRate] = useState('5');
  const [simGmv, setSimGmv] = useState('10000000');
  const [simSellers, setSimSellers] = useState('20');
  const [simSub, setSimSub] = useState('15000');

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  async function loadAll() {
    setLoading(true);
    setStatusMsg('');
    try {
      const [appRes, formRes, ruleRes, wfRes, simRes] = await Promise.all([
        supabase.from('admin_approval_requests').select('*').order('created_at', { ascending: false }).limit(50),
        supabase.from('admin_dynamic_forms').select('*').order('form_key'),
        supabase.from('admin_business_rules').select('*').order('priority'),
        supabase.from('admin_workflows').select('*').order('workflow_key'),
        supabase.from('monetization_simulations').select('*').order('created_at', { ascending: false }).limit(25),
      ]);
      if (appRes.data) setApprovals(appRes.data);
      if (formRes.data) setForms(formRes.data);
      if (ruleRes.data) setRules(ruleRes.data);
      if (wfRes.data) setWorkflows(wfRes.data);
      if (simRes.data) setSimulations(simRes.data);
    } catch (e) {
      setStatusMsg(`Erreur de chargement Supabase V13.1 : ${e?.message || e}`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function submitApproval(e) {
    e.preventDefault();
    if (!reqSummary.trim() || !reqReason.trim()) return;
    setStatusMsg('');
    const { error } = await supabase.rpc('submit_sensitive_approval', {
      p_action_type: reqType,
      p_target_resource: reqResource,
      p_target_id: 'manual',
      p_summary: reqSummary.trim(),
      p_payload: {},
      p_reason: reqReason.trim(),
    });
    if (error) {
      setStatusMsg(`Erreur soumission 4-Eyes : ${error.message}`);
    } else {
      setReqSummary('');
      setReqReason('');
      setStatusMsg('Demande 4-Eyes enregistrée et journalisée dans audit_events.');
      loadAll();
    }
  }

  async function decideApproval(id, decision) {
    setStatusMsg('');
    const { error } = await supabase.rpc('decide_sensitive_approval', {
      p_request_id: id,
      p_decision: decision,
      p_note: `Décision ${decision} depuis EQUIPMALL Control Center`,
    });
    if (error) {
      setStatusMsg(`Refus serveur (4-Eyes) : ${error.message}`);
    } else {
      setStatusMsg(`Demande marquée "${decision}" et auditée.`);
      loadAll();
    }
  }

  async function toggleRule(rule) {
    const { error } = await supabase
      .from('admin_business_rules')
      .update({ is_active: !rule.is_active, updated_at: new Date().toISOString() })
      .eq('rule_key', rule.rule_key);
    if (error) setStatusMsg(`Erreur règle : ${error.message}`);
    else loadAll();
  }

  async function runDataQuality() {
    setLoading(true);
    setStatusMsg('');
    const { data, error } = await supabase.rpc('admin_run_data_quality_audit');
    setLoading(false);
    if (error) setStatusMsg(`Erreur Data Quality : ${error.message}`);
    else setDqReport(data);
  }

  async function runRecette() {
    setLoading(true);
    setStatusMsg('');
    const { data, error } = await supabase.rpc('admin_run_recette_v13');
    setLoading(false);
    if (error) setStatusMsg(`Erreur Recette V13.1 : ${error.message}`);
    else setRecette(data);
  }

  async function createSimulation(e) {
    e.preventDefault();
    if (!simTitle.trim()) return;
    setStatusMsg('');
    const { error } = await supabase.from('monetization_simulations').insert({
      title: simTitle.trim(),
      country_scope: simCountry,
      commission_rate_pct: Number(simRate) || 0,
      monthly_gmv_estimate_xof: Number(simGmv) || 0,
      active_pro_sellers_estimate: Number(simSellers) || 0,
      pro_subscription_xof: Number(simSub) || 0,
      is_simulation: true,
    });
    if (error) setStatusMsg(`Erreur simulation : ${error.message}`);
    else {
      setSimTitle('');
      setStatusMsg('Scénario de simulation enregistré (strictement isolé des revenus réels).');
      loadAll();
    }
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ background: '#0f172a', color: '#f8fafc', padding: 16, borderRadius: 12 }}>
        <div style={{ fontSize: 12, opacity: 0.75, textTransform: 'uppercase', letterSpacing: 1 }}>
          EQUIPMALL Control Center V13.1 · Outils Transversaux & Gouvernance Serveur
        </div>
        <h2 style={{ margin: '4px 0 8px', fontSize: 20 }}>
          Studio Transversal · 4-Eyes · No-Code · Qualité · Simulations · Recette
        </h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {TABS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSection(id)}
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                border: '1px solid rgba(255,255,255,0.2)',
                background: section === id ? '#2563eb' : 'rgba(255,255,255,0.08)',
                color: '#fff',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {statusMsg && (
        <div style={{ padding: 12, borderRadius: 8, background: '#eff6ff', border: '1px solid #bfdbfe', color: '#1e3a8a', fontSize: 13 }}>
          {statusMsg}
        </div>
      )}

      {section === 'approvals' && (
        <div style={{ display: 'grid', gap: 16 }}>
          <form onSubmit={submitApproval} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16, display: 'grid', gap: 10 }}>
            <h3 style={{ margin: 0, fontSize: 16 }}>Soumettre une opération sensible (Double validation 4-Eyes)</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
              <select value={reqType} onChange={(e) => setReqType(e.target.value)} style={{ padding: 8, borderRadius: 6, border: '1px solid #cbd5e1' }}>
                {ACTION_TYPES.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <input value={reqResource} onChange={(e) => setReqResource(e.target.value)} placeholder="Ressource cible (ex: monetization_rules)" style={{ padding: 8, borderRadius: 6, border: '1px solid #cbd5e1' }} />
              <input value={reqSummary} onChange={(e) => setReqSummary(e.target.value)} placeholder="Résumé de la modification" required style={{ padding: 8, borderRadius: 6, border: '1px solid #cbd5e1' }} />
              <input value={reqReason} onChange={(e) => setReqReason(e.target.value)} placeholder="Motif obligatoire (audit)" required style={{ padding: 8, borderRadius: 6, border: '1px solid #cbd5e1' }} />
            </div>
            <div>
              <button type="submit" style={{ padding: '8px 14px', borderRadius: 8, border: 0, background: '#0f172a', color: '#fff', cursor: 'pointer', fontWeight: 600 }}>
                Créer demande 4-Eyes
              </button>
            </div>
          </form>

          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16 }}>
            <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>File d'approbations ({approvals.length})</h3>
            {approvals.length === 0 ? (
              <p style={{ color: '#64748b', fontSize: 13 }}>Aucune demande sensible en attente ou historique vide.</p>
            ) : (
              <div style={{ display: 'grid', gap: 8 }}>
                {approvals.map((a) => (
                  <div key={a.id} style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{a.summary} <span style={{ fontSize: 12, color: '#2563eb' }}>[{a.action_type}]</span></div>
                      <div style={{ fontSize: 12, color: '#475569' }}>Motif : {a.reason} · Statut : <strong>{a.status}</strong></div>
                    </div>
                    {a.status === 'pending' && (
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button type="button" onClick={() => decideApproval(a.id, 'approved')} style={{ padding: '6px 10px', borderRadius: 6, border: 0, background: '#16a34a', color: '#fff', cursor: 'pointer', fontSize: 12 }}>Approuver (2e Admin)</button>
                        <button type="button" onClick={() => decideApproval(a.id, 'rejected')} style={{ padding: '6px 10px', borderRadius: 6, border: 0, background: '#dc2626', color: '#fff', cursor: 'pointer', fontSize: 12 }}>Rejeter</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {section === 'forms_rules' && (
        <div style={{ display: 'grid', gap: 16 }}>
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16 }}>
            <h3 style={{ margin: '0 0 10px', fontSize: 16 }}>Form Builder — Formulaires Dynamiques ({forms.length})</h3>
            <div style={{ display: 'grid', gap: 8 }}>
              {forms.map((f) => (
                <div key={f.form_key} style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 10 }}>
                  <div style={{ fontWeight: 700 }}>{f.title} <span style={{ fontSize: 12, color: '#64748b' }}>({f.target_type} · {f.country_scope} · v{f.version})</span></div>
                  <div style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>
                    Champs : {(Array.isArray(f.fields_schema) ? f.fields_schema : []).map((fld) => fld.label).join(', ')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16 }}>
            <h3 style={{ margin: '0 0 10px', fontSize: 16 }}>Rules Engine — Règles Métier SI / ALORS ({rules.length})</h3>
            <div style={{ display: 'grid', gap: 8 }}>
              {rules.map((r) => (
                <div key={r.rule_key} style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{r.title} <span style={{ fontSize: 12, color: '#64748b' }}>({r.domain} · priorité {r.priority})</span></div>
                    <div style={{ fontSize: 12, color: '#475569' }}>SI : {JSON.stringify(r.conditions)} → ALORS : {JSON.stringify(r.actions)}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleRule(r)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 6,
                      border: 0,
                      background: r.is_active ? '#16a34a' : '#94a3b8',
                      color: '#fff',
                      cursor: 'pointer',
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    {r.is_active ? 'ACTIVE' : 'INACTIVE'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {section === 'workflows' && (
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16 }}>
          <h3 style={{ margin: '0 0 10px', fontSize: 16 }}>Workflow Builder — Circuits de Validation Versionnés ({workflows.length})</h3>
          <div style={{ display: 'grid', gap: 10 }}>
            {workflows.map((w) => (
              <div key={w.workflow_key} style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 12 }}>
                <div style={{ fontWeight: 700 }}>{w.title} <span style={{ fontSize: 12, color: '#2563eb' }}>[{w.process_type} · v{w.version}]</span></div>
                <div style={{ fontSize: 12, color: '#64748b', margin: '4px 0' }}>Déclencheur : {w.trigger_event}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                  {(Array.isArray(w.steps) ? w.steps : []).map((st, idx) => (
                    <span key={idx} style={{ background: '#f1f5f9', padding: '4px 8px', borderRadius: 6, fontSize: 12 }}>
                      {idx + 1}. {st}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'data_quality' && (
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 style={{ margin: 0, fontSize: 16 }}>Data Quality Center (Audit Serveur Live)</h3>
            <button type="button" onClick={runDataQuality} disabled={loading} style={{ padding: '8px 14px', borderRadius: 8, border: 0, background: '#2563eb', color: '#fff', cursor: 'pointer', fontWeight: 600 }}>
              {loading ? 'Analyse...' : 'Lancer Audit Qualité'}
            </button>
          </div>
          {dqReport ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
              <div style={{ padding: 12, background: '#f8fafc', borderRadius: 8 }}><strong>{dqReport.catalog_indexed_count}</strong><div style={{ fontSize: 12, color: '#64748b' }}>Fiches indexées</div></div>
              <div style={{ padding: 12, background: '#fef2f2', borderRadius: 8 }}><strong>{dqReport.catalog_missing_images}</strong><div style={{ fontSize: 12, color: '#991b1b' }}>Fiches sans image</div></div>
              <div style={{ padding: 12, background: '#fffbeb', borderRadius: 8 }}><strong>{dqReport.catalog_quote_or_missing_price}</strong><div style={{ fontSize: 12, color: '#92400e' }}>Sur devis / sans prix</div></div>
              <div style={{ padding: 12, background: '#f0f9ff', borderRadius: 8 }}><strong>{dqReport.organizations_pending_kyb}</strong><div style={{ fontSize: 12, color: '#075985' }}>Orgs en attente KYB</div></div>
              <div style={{ padding: 12, background: '#f5f3ff', borderRadius: 8 }}><strong>{dqReport.rfqs_awaiting_response}</strong><div style={{ fontSize: 12, color: '#5b21b6' }}>RFQ en attente</div></div>
            </div>
          ) : (
            <p style={{ color: '#64748b', fontSize: 13 }}>Clique sur « Lancer Audit Qualité » pour scanner les anomalies réelles dans Supabase.</p>
          )}
        </div>
      )}

      {section === 'simulations' && (
        <div style={{ display: 'grid', gap: 16 }}>
          <form onSubmit={createSimulation} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16, display: 'grid', gap: 10 }}>
            <h3 style={{ margin: 0, fontSize: 16 }}>Scenario & Simulation Center (Isolé du chiffre d'affaires réel)</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 8 }}>
              <input value={simTitle} onChange={(e) => setSimTitle(e.target.value)} placeholder="Nom du scénario" required style={{ padding: 8, borderRadius: 6, border: '1px solid #cbd5e1' }} />
              <input value={simCountry} onChange={(e) => setSimCountry(e.target.value)} placeholder="Pays (TG, ML...)" style={{ padding: 8, borderRadius: 6, border: '1px solid #cbd5e1' }} />
              <input type="number" step="0.5" value={simRate} onChange={(e) => setSimRate(e.target.value)} placeholder="Commission (%)" style={{ padding: 8, borderRadius: 6, border: '1px solid #cbd5e1' }} />
              <input type="number" value={simGmv} onChange={(e) => setSimGmv(e.target.value)} placeholder="GMV mensuel estimé (XOF)" style={{ padding: 8, borderRadius: 6, border: '1px solid #cbd5e1' }} />
              <input type="number" value={simSellers} onChange={(e) => setSimSellers(e.target.value)} placeholder="Vendeurs Pro estimés" style={{ padding: 8, borderRadius: 6, border: '1px solid #cbd5e1' }} />
              <input type="number" value={simSub} onChange={(e) => setSimSub(e.target.value)} placeholder="Abonnement (XOF)" style={{ padding: 8, borderRadius: 6, border: '1px solid #cbd5e1' }} />
            </div>
            <div>
              <button type="submit" style={{ padding: '8px 14px', borderRadius: 8, border: 0, background: '#0f172a', color: '#fff', cursor: 'pointer', fontWeight: 600 }}>
                Calculer & sauvegarder la simulation
              </button>
            </div>
          </form>

          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16 }}>
            <h3 style={{ margin: '0 0 10px', fontSize: 16 }}>Scénarios enregistrés ({simulations.length}) — ESTIMATIONS UNIQUEMENT</h3>
            <div style={{ display: 'grid', gap: 8 }}>
              {simulations.map((s) => (
                <div key={s.id} style={{ border: '1px dashed #94a3b8', borderRadius: 8, padding: 10 }}>
                  <div style={{ fontWeight: 700 }}>{s.title} <span style={{ fontSize: 11, background: '#fef3c7', color: '#92400e', padding: '2px 6px', borderRadius: 4 }}>SIMULATION</span></div>
                  <div style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>
                    Pays : {s.country_scope} · Commission : {s.commission_rate_pct}% · GMV estimé : {Number(s.monthly_gmv_estimate_xof).toLocaleString()} XOF · Revenu mensuel projeté : <strong>{Number(s.projected_monthly_revenue_xof).toLocaleString()} XOF</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {section === 'recette' && (
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 style={{ margin: 0, fontSize: 16 }}>Contrôle de Recette Automatisé (REC-001 → REC-020)</h3>
            <button type="button" onClick={runRecette} disabled={loading} style={{ padding: '8px 14px', borderRadius: 8, border: 0, background: '#16a34a', color: '#fff', cursor: 'pointer', fontWeight: 600 }}>
              {loading ? 'Vérification...' : 'Exécuter la Recette Serveur'}
            </button>
          </div>
          {recette ? (
            <div style={{ display: 'grid', gap: 8 }}>
              {(recette.checks || []).map((c) => (
                <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', padding: 10, borderRadius: 8, background: c.passed ? '#f0fdf4' : '#fef2f2', border: `1px solid ${c.passed ? '#bbf7d0' : '#fecaca'}` }}>
                  <div><strong>{c.id}</strong> — {c.label}</div>
                  <strong style={{ color: c.passed ? '#15803d' : '#b91c1c' }}>{c.passed ? 'CONFORME' : 'À CORRIGER'}</strong>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: '#64748b', fontSize: 13 }}>Lance la recette serveur pour vérifier les critères REC-001 à REC-020 directement dans Supabase.</p>
          )}
        </div>
      )}
    </div>
  );
}
