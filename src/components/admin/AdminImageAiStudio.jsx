import React, { useEffect, useRef, useState } from 'react';

/**
 * EQUIPMALL V9.2 — Studio IA Traitement Automatique d'Images Commerciales (HTML5 Canvas)
 * Standardise automatiquement toutes les photos produits au format hyper-commercial :
 * - Cadre studio blanc pur uniforme (800x600 4:3 ou 800x800 1:1)
 * - Centrage intelligent avec marge commerciale (10%)
 * - Optimisation automatique luminosité, contraste, saturation & netteté
 * - Export WebP léger + application directe à une fiche du catalogue
 */
export default function AdminImageAiStudio({ products = [], onApplyToProduct, addLog }) {
  const [selectedProdId, setSelectedProdId] = useState(products[0]?.id || '');
  const [sourceUrl, setSourceUrl] = useState(products[0]?.img || products[0]?.image || '');
  const [ratio, setRatio] = useState('4:3'); // '4:3' (800x600) | '1:1' (800x800)
  const [brightness, setBrightness] = useState(106);
  const [contrast, setContrast] = useState(110);
  const [saturate, setSaturate] = useState(112);
  const [paddingPct, setPaddingPct] = useState(10);
  const [bgMode, setBgMode] = useState('#ffffff');
  const [processedDataUrl, setProcessedDataUrl] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const canvasRef = useRef(null);

  const selectedProd = products.find((p) => p.id === selectedProdId);

  useEffect(() => {
    if (selectedProd) {
      setSourceUrl(selectedProd.img || selectedProd.image || selectedProd.imageUrl || '');
    }
  }, [selectedProdId]);

  const runStudioProcess = (overrideUrl) => {
    const src = overrideUrl || sourceUrl;
    if (!src) {
      setStatusMsg('Sélectionnez un produit ou importez une photo d’abord.');
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const w = 800;
      const h = ratio === '1:1' ? 800 : 600;
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // 1. Fond studio commercial pur
      ctx.fillStyle = bgMode;
      ctx.fillRect(0, 0, w, h);

      // 2. Calcul de centrage proportionnel avec marge commerciale uniforme
      const pad = Math.round(Math.min(w, h) * (paddingPct / 100));
      const maxW = w - pad * 2;
      const maxH = h - pad * 2;
      const scale = Math.min(maxW / img.width, maxH / img.height);
      const drawW = Math.round(img.width * scale);
      const drawH = Math.round(img.height * scale);
      const dx = Math.round((w - drawW) / 2);
      const dy = Math.round((h - drawH) / 2);

      // 3. Filtres d'amélioration commerciale (luminosité, contraste, éclat)
      ctx.save();
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%)`;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, dx, dy, drawW, drawH);
      ctx.restore();

      // 4. Export WebP optimisé
      const out = canvas.toDataURL('image/webp', 0.9);
      setProcessedDataUrl(out);
      setStatusMsg(`✅ Image studio ${w}×${h} WebP générée (${Math.round((out.length * 3) / 4 / 1024)} Ko).`);
    };
    img.onerror = () => {
      setStatusMsg('⚠️ Impossible de charger cette URL directement (CORS). Importez le fichier depuis votre appareil.');
    };
    img.src = src;
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setSourceUrl(dataUrl);
      setTimeout(() => runStudioProcess(dataUrl), 60);
    };
    reader.readAsDataURL(file);
  };

  const applyCommercialPreset = () => {
    setRatio('4:3');
    setBrightness(107);
    setContrast(112);
    setSaturate(114);
    setPaddingPct(10);
    setBgMode('#ffffff');
    setTimeout(() => runStudioProcess(), 60);
  };

  return (
    <div style={{ background: '#fff', border: '1px solid #ddd6fe', borderRadius: 16, padding: 16, marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 800, color: '#ea580c', textTransform: 'uppercase', letterSpacing: 0.6 }}>
            Studio IA Image Commerciale V9.2
          </div>
          <h3 style={{ margin: '2px 0 0', fontSize: 16, color: '#181234' }}>
            ✨ Standardisation & Retouche Automatique des Photos Produits
          </h3>
        </div>
        <button
          type="button"
          onClick={applyCommercialPreset}
          style={{ padding: '8px 14px', borderRadius: 10, border: 'none', background: '#ea580c', color: '#fff', fontWeight: 800, fontSize: 12.5, cursor: 'pointer' }}
        >
          ✨ Auto-Studio Commercial (1 clic)
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10, marginBottom: 12 }}>
        <div>
          <label style={{ fontSize: 11.5, fontWeight: 700, display: 'block', marginBottom: 4 }}>Produit du catalogue</label>
          <select
            value={selectedProdId}
            onChange={(e) => setSelectedProdId(e.target.value)}
            style={{ width: '100%', padding: '8px 10px', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 12 }}
          >
            {products.slice(0, 120).map((p) => (
              <option key={p.id} value={p.id}>
                {p.id} — {String(p.name || '').slice(0, 42)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label style={{ fontSize: 11.5, fontWeight: 700, display: 'block', marginBottom: 4 }}>Ou importer une photo (Téléphone / PC)</label>
          <input type="file" accept="image/*" onChange={handleFileUpload} style={{ width: '100%', fontSize: 12 }} />
        </div>
        <div>
          <label style={{ fontSize: 11.5, fontWeight: 700, display: 'block', marginBottom: 4 }}>Format uniforme</label>
          <select value={ratio} onChange={(e) => setRatio(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 12 }}>
            <option value="4:3">4:3 Commercial (800×600 — Recommandé)</option>
            <option value="1:1">1:1 Carré Amazon/Alibaba (800×800)</option>
          </select>
        </div>
      </div>

      {/* Sliders */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10, background: '#f8fafc', padding: 10, borderRadius: 11, marginBottom: 12, fontSize: 11.5 }}>
        <label>Luminosité ({brightness}%)<input type="range" min={85} max={130} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} style={{ width: '100%' }} /></label>
        <label>Contraste ({contrast}%)<input type="range" min={85} max={135} value={contrast} onChange={(e) => setContrast(Number(e.target.value))} style={{ width: '100%' }} /></label>
        <label>Éclat Couleurs ({saturate}%)<input type="range" min={80} max={140} value={saturate} onChange={(e) => setSaturate(Number(e.target.value))} style={{ width: '100%' }} /></label>
        <label>Marge Studio ({paddingPct}%)<input type="range" min={4} max={20} value={paddingPct} onChange={(e) => setPaddingPct(Number(e.target.value))} style={{ width: '100%' }} /></label>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        <button
          type="button"
          onClick={() => runStudioProcess()}
          style={{ padding: '8px 14px', borderRadius: 9, border: 'none', background: '#5b21b6', color: '#fff', fontWeight: 800, fontSize: 12.5, cursor: 'pointer' }}
        >
          ⚡ Traiter & Générer Studio WebP
        </button>
        {processedDataUrl && (
          <>
            <a
              href={processedDataUrl}
              download={`equipmall-studio-${selectedProdId || 'produit'}.webp`}
              style={{ padding: '8px 14px', borderRadius: 9, background: '#0f766e', color: '#fff', fontWeight: 800, fontSize: 12.5, textDecoration: 'none' }}
            >
              ⬇️ Télécharger WebP Studio
            </a>
            {typeof onApplyToProduct === 'function' && selectedProdId && (
              <button
                type="button"
                onClick={() => {
                  onApplyToProduct(selectedProdId, processedDataUrl);
                  addLog?.(`Photo Studio IA appliquée au produit ${selectedProdId}`);
                  setStatusMsg(`✅ Photo Studio IA enregistrée sur ${selectedProdId} !`);
                }}
                style={{ padding: '8px 14px', borderRadius: 9, border: 'none', background: '#16a34a', color: '#fff', fontWeight: 800, fontSize: 12.5, cursor: 'pointer' }}
              >
                💾 Appliquer à ce produit
              </button>
            )}
          </>
        )}
      </div>

      {statusMsg && <div style={{ fontSize: 12, fontWeight: 700, color: '#5b21b6', marginBottom: 10 }}>{statusMsg}</div>}

      {/* Avant / Après */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
        <div style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 10, textAlign: 'center', background: '#f8fafc' }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: '#64748b', marginBottom: 6 }}>AVANT (Source)</div>
          {sourceUrl ? (
            <img src={sourceUrl} alt="Avant" style={{ width: '100%', height: 170, objectFit: 'contain', background: '#fff', borderRadius: 8 }} />
          ) : (
            <div style={{ height: 170, display: 'grid', placeItems: 'center', color: '#94a3b8', fontSize: 12 }}>Aucune source</div>
          )}
        </div>
        <div style={{ border: '2px solid #ea580c', borderRadius: 12, padding: 10, textAlign: 'center', background: '#fff' }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: '#ea580c', marginBottom: 6 }}>APRÈS (Studio Commercial Uniforme)</div>
          {processedDataUrl ? (
            <img src={processedDataUrl} alt="Après Studio" style={{ width: '100%', height: 170, objectFit: 'contain', background: '#fff', borderRadius: 8 }} />
          ) : (
            <div style={{ height: 170, display: 'grid', placeItems: 'center', color: '#94a3b8', fontSize: 12 }}>Cliquez sur « Auto-Studio Commercial »</div>
          )}
        </div>
      </div>

      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
}
