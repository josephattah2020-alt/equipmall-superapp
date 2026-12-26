import React, { useMemo, useState } from 'react';

export default function AiSmartSourcingModal({ catalogProducts = [], onClose, onSelectProduct, onLaunchRfq, onNotify }) {
  const [photoPreview, setPhotoPreview] = useState('');
  const [photoName, setPhotoName] = useState('');
  const [voiceText, setVoiceText] = useState('');
  const [listening, setListening] = useState(false);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(String(reader.result || ''));
    reader.readAsDataURL(file);
    // Extract keywords from filename if descriptive
    const hint = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').replace(/\d{6,}/g, '').trim();
    if (hint && !voiceText) setVoiceText(hint);
  };

  const handleStartVoice = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      if (onNotify) onNotify('Dictée vocale non supportée sur ce navigateur — saisissez votre besoin ci-dessous.');
      return;
    }
    try {
      const rec = new SpeechRec();
      rec.lang = 'fr-FR';
      rec.interimResults = false;
      rec.onstart = () => setListening(true);
      rec.onend = () => setListening(false);
      rec.onerror = () => setListening(false);
      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript || '';
        if (transcript) setVoiceText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      };
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const matches = useMemo(() => {
    const tokens = voiceText
      .toLowerCase()
      .split(/[\s,;./-]+/)
      .filter((t) => t.length >= 3);
    if (!tokens.length) return [];
    return (catalogProducts || [])
      .map((p) => {
        const hay = `${p.name} ${p.division || ''} ${p.category || ''} ${p.desc || ''}`.toLowerCase();
        const score = tokens.reduce((acc, tok) => acc + (hay.includes(tok) ? 1 : 0), 0);
        return { p, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((x) => x.p);
  }, [catalogProducts, voiceText]);

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 1420, background: 'rgba(15,23,42,0.78)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 560, maxHeight: '90vh', overflowY: 'auto', background: '#fff', borderRadius: 20, padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 10.5, fontWeight: 900, color: '#5b21b6', textTransform: 'uppercase' }}>
              INNOVATION V10 · IA PHOTO-TO-PART & VOIX-TO-RFQ
            </div>
            <h3 style={{ margin: '2px 0 0', fontSize: 17, fontWeight: 900, color: '#0f172a' }}>
              Trouver une pièce ou machine par Photo ou Voix
            </h3>
          </div>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'transparent', fontSize: 18, fontWeight: 900, cursor: 'pointer' }}>✕</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <label style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, padding: 14, borderRadius: 12, border: '1.5px dashed #7c3aed', background: '#f5f3ff', cursor: 'pointer', textAlign: 'center' }}>
            <span style={{ fontSize: 22 }}>📷</span>
            <span style={{ fontSize: 12, fontWeight: 900, color: '#5b21b6' }}>{photoName ? 'Changer la photo' : 'Prendre / Importer Photo'}</span>
            <input type="file" accept="image/*" capture="environment" onChange={handlePhotoUpload} style={{ display: 'none' }} />
          </label>

          <button
            type="button"
            onClick={handleStartVoice}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, padding: 14, borderRadius: 12, border: '1.5px solid #ea580c', background: listening ? '#ea580c' : '#fff7ed', color: listening ? '#fff' : '#9a3412', cursor: 'pointer' }}
          >
            <span style={{ fontSize: 22 }}>{listening ? '🔴' : '🎙️'}</span>
            <span style={{ fontSize: 12, fontWeight: 900 }}>{listening ? 'Écoute en cours...' : 'Dicter mon besoin (Voix)'}</span>
          </button>
        </div>

        {photoPreview && (
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', background: '#f8fafc', padding: 8, borderRadius: 10, border: '1px solid #e2e8f0' }}>
            <img loading="lazy" decoding="async" src={photoPreview} alt="Pièce" style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 8 }} />
            <div style={{ fontSize: 12, color: '#334155' }}>
              <strong>Photo chargée :</strong> {photoName}<br />
              Précisez le modèle ou la panne ci-dessous pour affiner la recherche ou envoyer une RFQ directe.
            </div>
          </div>
        )}

        <textarea
          rows={2}
          value={voiceText}
          onChange={(e) => setVoiceText(e.target.value)}
          placeholder="Ex: Compresseur R600a congélateur, filtre Perkins 150 kVA, panneau solaire 5kW, ciment CPJ..."
          style={{ width: '100%', padding: 10, borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13, boxSizing: 'border-box' }}
        />

        {matches.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ fontSize: 12, fontWeight: 900, color: '#059669' }}>
              ✨ Correspondances détectées dans EQUIPMALL ({matches.length}) :
            </div>
            {matches.map((p) => (
              <div
                key={p.id}
                onClick={() => {
                  onClose();
                  if (onSelectProduct) onSelectProduct(p);
                }}
                style={{ display: 'flex', gap: 10, alignItems: 'center', padding: 8, borderRadius: 10, border: '1px solid #e2e8f0', cursor: 'pointer', background: '#fff' }}
              >
                <img loading="lazy" decoding="async" src={p.image} alt={p.name} style={{ width: 46, height: 46, objectFit: 'cover', borderRadius: 8 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 800, color: '#0f172a' }}>{p.name}</div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>{p.division}</div>
                </div>
                <span style={{ fontSize: 11, fontWeight: 900, color: '#5b21b6' }}>Ouvrir →</span>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            onClose();
            if (onLaunchRfq) onLaunchRfq(voiceText || photoName || 'Demande sourcing IA Photo/Voix');
          }}
          style={{ padding: '11px 14px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg, #5b21b6, #ea580c)', color: '#fff', fontWeight: 900, fontSize: 13, cursor: 'pointer' }}
        >
          🚀 Envoyer en Cotation RFQ Automatique aux Fournisseurs
        </button>
      </div>
    </div>
  );
}
