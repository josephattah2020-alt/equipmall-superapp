import React, { useState } from 'react';
import {
  buildSocialShareUrl,
  enqueueSocialDistribution,
  generateSocialPostPayload,
  loadSocialQueue,
} from '../../services/seoSocialEngine';
import { canAccessFeature } from '../../services/subscriptionBillingEngine';

const PLATFORMS = [
  { id: 'facebook', label: 'Facebook Page / Marketplace', color: '#1877F2', icon: '📘' },
  { id: 'x', label: 'X (Twitter)', color: '#0F172A', icon: '✖️' },
  { id: 'tiktok', label: 'TikTok Business', color: '#111827', icon: '🎵' },
  { id: 'linkedin', label: 'LinkedIn B2B', color: '#0A66C2', icon: '💼' },
  { id: 'whatsapp', label: 'Chaîne WhatsApp', color: '#16A34A', icon: '💬' },
];

export default function SocialSyndicationModal({ item, onClose, onRequireUpgrade, onNotify }) {
  const [selectedPlatform, setSelectedPlatform] = useState('facebook');
  const [queue, setQueue] = useState(() => loadSocialQueue());
  const gate = canAccessFeature('socialAutoSyndication');
  const payload = generateSocialPostPayload(item, selectedPlatform);

  const handleBroadcast = (platformId) => {
    if (!gate.allowed) {
      if (onRequireUpgrade) onRequireUpgrade('socialAutoSyndication');
      return;
    }
    const p = generateSocialPostPayload(item, platformId);
    const updated = enqueueSocialDistribution({
      platform: platformId,
      title: p.title,
      caption: p.caption,
      url: p.url,
      imageUrl: p.imageUrl,
      scheduledAt: new Date().toISOString(),
      status: 'PUBLIÉ',
    });
    setQueue(updated);
    window.open(buildSocialShareUrl(platformId, p.caption, p.url), '_blank', 'noopener,noreferrer');
    if (onNotify) onNotify(`Diffusion lancée sur ${platformId.toUpperCase()} avec lien UTM & Open Graph !`);
  };

  return (
    <div
      onClick={onClose}
      style={{ position: 'fixed', inset: 0, zIndex: 1380, background: 'rgba(15,23,42,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ width: '100%', maxWidth: 560, maxHeight: '90vh', overflowY: 'auto', background: '#fff', borderRadius: 18, padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 10.5, fontWeight: 900, color: '#ea580c', textTransform: 'uppercase' }}>
              SEO · OPEN GRAPH · DIFFUSION AUTO RÉSEAUX SOCIAUX
            </div>
            <h3 style={{ margin: '2px 0 0', fontSize: 16.5, fontWeight: 900, color: '#0f172a' }}>
              Diffuser sur Facebook, X, TikTok & LinkedIn
            </h3>
          </div>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'transparent', fontSize: 18, fontWeight: 900, cursor: 'pointer' }}>
            ✕
          </button>
        </div>

        {!gate.allowed && (
          <div style={{ background: '#fff7ed', border: '1px solid #fdba74', borderRadius: 12, padding: 12, fontSize: 12, color: '#9a3412', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span>
              🔒 <strong>Diffusion automatique réservée Business Gold / Enterprise</strong> (votre plan : {gate.currentPlan.name}).
            </span>
            <button
              type="button"
              onClick={() => onRequireUpgrade && onRequireUpgrade('socialAutoSyndication')}
              style={{ padding: '6px 10px', borderRadius: 8, border: 'none', background: '#ea580c', color: '#fff', fontWeight: 900, fontSize: 11.5, cursor: 'pointer' }}
            >
              Débloquer →
            </button>
          </div>
        )}

        {/* Aperçu Google SEO & Open Graph */}
        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: '#475569', marginBottom: 6 }}>
            🔎 Aperçu Indexation Google & Carte Open Graph
          </div>
          <div style={{ fontSize: 11, color: '#15803d', wordBreak: 'break-all' }}>{payload.url}</div>
          <div style={{ fontSize: 14, fontWeight: 800, color: '#1d4ed8', marginTop: 2 }}>{payload.title} | EQUIPMALL</div>
          <div style={{ fontSize: 11.5, color: '#334155', marginTop: 4, whiteSpace: 'pre-line', lineHeight: 1.45 }}>
            {payload.caption}
          </div>
        </div>

        {/* Boutons Plateformes */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
          {PLATFORMS.map((pl) => (
            <button
              key={pl.id}
              type="button"
              onClick={() => {
                setSelectedPlatform(pl.id);
                handleBroadcast(pl.id);
              }}
              style={{
                padding: '9px 10px',
                borderRadius: 10,
                border: 'none',
                background: gate.allowed ? pl.color : '#cbd5e1',
                color: gate.allowed ? '#fff' : '#475569',
                fontWeight: 800,
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              {pl.icon} {pl.label}
            </button>
          ))}
        </div>

        {queue.length > 0 && (
          <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 10 }}>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: '#334155', marginBottom: 6 }}>
              Dernières diffusions enregistrées ({queue.length})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5, maxHeight: 120, overflowY: 'auto' }}>
              {queue.slice(0, 5).map((q) => (
                <div key={q.id} style={{ fontSize: 11, color: '#475569', display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <span><strong>{q.platform.toUpperCase()}</strong> · {q.title.slice(0, 42)}</span>
                  <span style={{ color: '#16a34a', fontWeight: 800 }}>{q.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
