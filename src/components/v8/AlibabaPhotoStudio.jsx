import React, { useEffect, useRef, useState } from 'react';
import { Download, Image as ImageIcon, Sparkles, Upload, CheckCircle2, Wand2, Copy, Loader2, Layers } from 'lucide-react';
import { buildCountryShareUrl, getCountryWhatsAppNumber } from '../../services/countryRouter';

const STUDIO_BACKDROPS = [
  { id: 'pure_white', label: 'Alibaba Blanc Pur', bg1: '#FFFFFF', bg2: '#F8FAFC', floor: '#E2E8F0', dark: false },
  { id: 'marble_kitchen', label: 'Marbre Studio Clair', bg1: '#F8FAFC', bg2: '#E2E8F0', floor: '#CBD5E1', dark: false },
  { id: 'dark_luxury', label: 'Studio Dark Luxe', bg1: '#071B3A', bg2: '#0F172A', floor: '#1E293B', dark: true },
  { id: 'indigo_b2b', label: 'EQUIPMALL Pro B2B', bg1: '#EEF2FF', bg2: '#E0E7FF', floor: '#C7D2FE', dark: false },
];

export default function AlibabaPhotoStudio({ defaultCountry = 'TG', onNotify }) {
  const canvasRef = useRef(null);
  const [rawFile, setRawFile] = useState(null);
  const [sourceUrl, setSourceUrl] = useState('');
  const [cutoutUrl, setCutoutUrl] = useState('');
  const [cutting, setCutting] = useState(false);
  const [cutError, setCutError] = useState('');
  const [origSizeKb, setOrigSizeKb] = useState(0);
  const [outSizeKb, setOutSizeKb] = useState(0);

  const [backdropId, setBackdropId] = useState('pure_white');
  const [brand, setBrand] = useState('RAF');
  const [title, setTitle] = useState('Cuiseur à Riz Multifonction 5L');
  const [price, setPrice] = useState('35 000 FCFA');
  const [specsText, setSpecsText] = useState('Capacité 5.0 L|Puissance 900W|Inox Haute Qualité|Garantie & SAV');
  const [cropBottomBar, setCropBottomBar] = useState(true);
  const [showOverlay, setShowOverlay] = useState(true);
  const [resolution, setResolution] = useState(1200);
  const [quality, setQuality] = useState(0.88);
  const [removeBgKey, setRemoveBgKey] = useState(() => {
    try { return localStorage.getItem('eqm_removebg_api_key') || ''; } catch { return ''; }
  });
  const [exportUrl, setExportUrl] = useState('');

  function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setRawFile(file);
    setCutoutUrl('');
    setCutError('');
    setOrigSizeKb(Math.round(file.size / 1024));
    const reader = new FileReader();
    reader.onload = () => setSourceUrl(String(reader.result || ''));
    reader.readAsDataURL(file);
  }

  async function runAiCutout() {
    if (!rawFile) return;
    if (!removeBgKey.trim()) {
      setCutError('Ajoutez votre clé API Remove.bg (gratuite jusqu’à 50 détourages HD/mois sur remove.bg/api) pour supprimer automatiquement les arrière-plans encombrés.');
      return;
    }
    setCutting(true);
    setCutError('');
    try {
      const form = new FormData();
      form.append('image_file', rawFile);
      form.append('size', 'auto');
      form.append('type', 'product');
      const res = await fetch('https://api.remove.bg/v1.0/removebg', {
        method: 'POST',
        headers: { 'X-Api-Key': removeBgKey.trim() },
        body: form,
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg.slice(0, 140) || `Erreur HTTP ${res.status}`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setCutoutUrl(url);
      if (onNotify) onNotify('Arrière-plan supprimé par IA ! Produit isolé sur fond studio pro.');
    } catch (err) {
      setCutError(`Détourage IA impossible : ${err?.message || 'vérifiez votre clé API'}`);
    } finally {
      setCutting(false);
    }
  }

  useEffect(() => {
    const activeSrc = cutoutUrl || sourceUrl;
    if (!activeSrc || !canvasRef.current) return;

    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const W = resolution;
      const H = resolution;
      canvas.width = W;
      canvas.height = H;
      const scale = W / 1000;

      const bd = STUDIO_BACKDROPS.find((b) => b.id === backdropId) || STUDIO_BACKDROPS[0];
      const isDark = bd.dark;

      // 1. Professional Studio Cyclorama Background
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, bd.bg1);
      bg.addColorStop(0.72, bd.bg2);
      bg.addColorStop(1, bd.floor);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Soft studio key-light radial glow behind product
      const keyLight = ctx.createRadialGradient(W * 0.42, H * 0.48, 30 * scale, W * 0.42, H * 0.48, 420 * scale);
      keyLight.addColorStop(0, isDark ? 'rgba(227,188,115,0.18)' : 'rgba(255,255,255,0.95)');
      keyLight.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = keyLight;
      ctx.fillRect(0, 0, W, H);

      // Subtle marble countertop horizon line for marble_kitchen
      if (backdropId === 'marble_kitchen' || backdropId === 'pure_white') {
        ctx.fillStyle = backdropId === 'pure_white' ? 'rgba(226,232,240,0.45)' : 'rgba(203,213,225,0.55)';
        ctx.fillRect(0, H * 0.74, W, H * 0.26);
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fillRect(0, H * 0.74, W, 2 * scale);
      }

      // 2. Product Placement (Transparent AI Cutout vs Framed Smart Crop)
      const usableH = !cutoutUrl && cropBottomBar ? img.height * 0.86 : img.height;
      const productAreaW = showOverlay ? 580 * scale : 780 * scale;
      const productAreaH = showOverlay ? 600 * scale : 760 * scale;
      const centerX = showOverlay ? 345 * scale : W * 0.5;
      const centerY = showOverlay ? 495 * scale : H * 0.5;

      if (cutoutUrl) {
        // Realistic studio contact shadow on the studio floor
        const ratio = Math.min(productAreaW / img.width, productAreaH / img.height);
        const dw = img.width * ratio;
        const dh = img.height * ratio;
        const dx = centerX - dw / 2;
        const dy = centerY - dh / 2;

        ctx.save();
        const shadowGrad = ctx.createRadialGradient(centerX, dy + dh - 8 * scale, 10 * scale, centerX, dy + dh - 8 * scale, dw * 0.46);
        shadowGrad.addColorStop(0, isDark ? 'rgba(0,0,0,0.65)' : 'rgba(15,23,42,0.28)');
        shadowGrad.addColorStop(1, 'rgba(15,23,42,0)');
        ctx.fillStyle = shadowGrad;
        ctx.beginPath();
        ctx.ellipse(centerX, dy + dh - 6 * scale, dw * 0.44, 24 * scale, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.filter = 'contrast(1.06) brightness(1.03) saturate(1.06)';
        ctx.drawImage(img, dx, dy, dw, dh);
        ctx.filter = 'none';
        ctx.restore();
      } else {
        // Smart centered studio frame when raw photo not yet AI-cutout
        const srcSide = Math.min(img.width, usableH);
        const sx = (img.width - srcSide) / 2;
        const sy = Math.max(0, (usableH - srcSide) / 2);
        const boxW = productAreaW;
        const boxH = productAreaH;
        const boxX = centerX - boxW / 2;
        const boxY = centerY - boxH / 2;

        ctx.save();
        ctx.shadowColor = isDark ? 'rgba(0,0,0,0.45)' : 'rgba(15,23,42,0.16)';
        ctx.shadowBlur = 28 * scale;
        ctx.shadowOffsetY = 14 * scale;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.roundRect(boxX, boxY, boxW, boxH, 26 * scale);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(boxX, boxY, boxW, boxH, 26 * scale);
        ctx.clip();
        ctx.filter = 'contrast(1.08) brightness(1.05) saturate(1.10)';
        ctx.drawImage(img, sx, sy, srcSide, srcSide, boxX, boxY, boxW, boxH);
        ctx.filter = 'none';
        ctx.restore();
      }

      // 3. Alibaba-Style Commercial Layout Overlay (optional toggle)
      if (showOverlay) {
        // Top-left brand pill
        ctx.fillStyle = isDark ? '#C8943E' : '#071B3A';
        ctx.beginPath();
        ctx.roundRect(44 * scale, 42 * scale, 230 * scale, 52 * scale, 26 * scale);
        ctx.fill();
        ctx.fillStyle = isDark ? '#071B3A' : '#E3BC73';
        ctx.font = `800 ${22 * scale}px sans-serif`;
        ctx.fillText(brand.toUpperCase().slice(0, 14), 70 * scale, 76 * scale);

        // Top-right EQUIPMALL badge
        ctx.fillStyle = isDark ? 'rgba(255,255,255,0.12)' : '#EEF2FF';
        ctx.beginPath();
        ctx.roundRect(W - 310 * scale, 42 * scale, 266 * scale, 52 * scale, 26 * scale);
        ctx.fill();
        ctx.fillStyle = isDark ? '#FFFFFF' : '#3730A3';
        ctx.font = `800 ${17 * scale}px sans-serif`;
        ctx.fillText(`EQUIPMALL · ${defaultCountry}`, W - 278 * scale, 74 * scale);

        // Product Title
        ctx.fillStyle = isDark ? '#FFFFFF' : '#0F172A';
        ctx.font = `800 ${34 * scale}px sans-serif`;
        ctx.fillText(title.slice(0, 38), 44 * scale, 142 * scale);

        // Right-side 4 Alibaba Spec Badges
        const specs = specsText.split('|').map((s) => s.trim()).filter(Boolean).slice(0, 4);
        specs.forEach((spec, idx) => {
          const cy = (210 + idx * 145) * scale;
          ctx.fillStyle = isDark ? 'rgba(255,255,255,0.08)' : '#FFFFFF';
          ctx.strokeStyle = isDark ? 'rgba(227,188,115,0.35)' : '#E2E8F0';
          ctx.lineWidth = 2 * scale;
          ctx.beginPath();
          ctx.roundRect(666 * scale, cy, 290 * scale, 114 * scale, 20 * scale);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = isDark ? '#C8943E' : '#4F46E5';
          ctx.beginPath();
          ctx.arc(714 * scale, cy + 57 * scale, 24 * scale, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = isDark ? '#071B3A' : '#FFFFFF';
          ctx.font = `800 ${19 * scale}px sans-serif`;
          ctx.fillText(`0${idx + 1}`, 702 * scale, cy + 64 * scale);

          ctx.fillStyle = isDark ? '#FFFFFF' : '#0F172A';
          ctx.font = `700 ${19 * scale}px sans-serif`;
          ctx.fillText(spec.slice(0, 18), 752 * scale, cy + 63 * scale);
        });

        // Bottom Commercial Strip
        ctx.fillStyle = isDark ? '#112240' : '#071B3A';
        ctx.beginPath();
        ctx.roundRect(44 * scale, 840 * scale, W - 88 * scale, 116 * scale, 22 * scale);
        ctx.fill();

        ctx.fillStyle = '#E3BC73';
        ctx.font = `800 ${40 * scale}px sans-serif`;
        ctx.fillText(price || 'Sur devis', 76 * scale, 912 * scale);

        ctx.fillStyle = '#CBD5E1';
        ctx.font = `600 ${18 * scale}px sans-serif`;
        ctx.fillText(`WhatsApp : +${getCountryWhatsAppNumber(defaultCountry)}`, 480 * scale, 890 * scale);
        ctx.fillStyle = '#6EE7B7';
        ctx.font = `700 ${17 * scale}px sans-serif`;
        ctx.fillText(`equipmall · /${String(defaultCountry).toLowerCase()}`, 480 * scale, 922 * scale);
      }

      const mime = canvas.toDataURL('image/webp', quality).startsWith('data:image/webp') ? 'image/webp' : 'image/jpeg';
      const dataUrl = canvas.toDataURL(mime, quality);
      setExportUrl(dataUrl);
      setOutSizeKb(Math.round((dataUrl.length * 3) / 4 / 1024));
    };
    img.src = activeSrc;
  }, [sourceUrl, cutoutUrl, backdropId, brand, title, price, specsText, cropBottomBar, showOverlay, resolution, quality, defaultCountry]);

  function downloadResult() {
    if (!exportUrl) return;
    const a = document.createElement('a');
    a.href = exportUrl;
    const slug = (brand + '-' + title).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 42);
    a.download = `equipmall-${slug}-${resolution}px.webp`;
    a.click();
    if (onNotify) onNotify(`Photo Studio HD téléchargée (${outSizeKb} Ko · ${resolution}×${resolution}).`);
  }

  return (
    <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 18, padding: 20, display: 'grid', gap: 18 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 800, color: '#4F46E5', textTransform: 'uppercase' }}>
            <Sparkles size={14} /> STUDIO PHOTO IA PRO V12.12 · DÉTOURAGE & FOND STUDIO ALIBABA
          </span>
          <h3 style={{ margin: '4px 0 4px', fontSize: 19, color: '#0F172A' }}>
            Détourage IA automatique + Fond Studio Pro + Compression HD WebP
          </h3>
          <p style={{ margin: 0, fontSize: 13, color: '#475569' }}>
            Supprimez l’arrière-plan boutique encombré, posez le produit sur un fond studio cyclorama/marbre avec ombre réaliste et exportez en 1200×1200 WebP ultra-net.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            const url = buildCountryShareUrl(defaultCountry);
            navigator.clipboard?.writeText(url).catch(() => {});
            if (onNotify) onNotify(`Lien pays copié : ${url}`);
          }}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 14px',
            borderRadius: 10, border: '1px solid #C7D2FE', background: '#EEF2FF',
            color: '#3730A3', fontWeight: 700, fontSize: 12.5, cursor: 'pointer',
          }}
        >
          <Copy size={14} /> Lien /{String(defaultCountry).toLowerCase()}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 20 }}>
        {/* Contrôles */}
        <div style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
          <label
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              padding: '15px', borderRadius: 14, border: '2px dashed #818CF8',
              background: '#EEF2FF', color: '#3730A3', fontWeight: 800, fontSize: 14, cursor: 'pointer',
            }}
          >
            <Upload size={18} />
            {sourceUrl ? 'Changer la photo produit' : '1. Importer une photo brute'}
            <input type="file" accept="image/*" onChange={handleFile} style={{ display: 'none' }} />
          </label>

          {/* Bouton Détourage IA réel (Remove.bg) */}
          <div style={{ background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: 12, padding: 12, display: 'grid', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <strong style={{ fontSize: 12.5, color: '#0F172A', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Wand2 size={14} color="#4F46E5" /> 2. Suppression d’arrière-plan IA (Qualité Alibaba)
              </strong>
              {cutoutUrl && <span style={{ fontSize: 11, fontWeight: 800, color: '#047857' }}>✓ Détouré</span>}
            </div>
            <input
              type="password"
              value={removeBgKey}
              onChange={(e) => {
                setRemoveBgKey(e.target.value);
                try { localStorage.setItem('eqm_removebg_api_key', e.target.value); } catch {}
              }}
              placeholder="Clé API Remove.bg (50 détourages HD gratuits/mois)"
              style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12.5 }}
            />
            <button
              type="button"
              disabled={!rawFile || cutting}
              onClick={runAiCutout}
              style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                padding: '10px 14px', borderRadius: 10, border: 0,
                background: !rawFile ? '#94A3B8' : '#087A5B', color: '#FFFFFF',
                fontWeight: 800, fontSize: 13, cursor: rawFile ? 'pointer' : 'not-allowed',
              }}
            >
              {cutting ? <Loader2 size={15} className="eqm-spin" /> : <Layers size={15} />}
              {cutting ? 'Détourage IA en cours…' : 'Supprimer l’arrière-plan & isoler le produit'}
            </button>
            {cutError && <div style={{ fontSize: 11.5, color: '#B91C1C' }}>{cutError}</div>}
          </div>

          {/* 4 Fonds Studio Professionnels */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>3. Arrière-plan Studio Professionnel</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {STUDIO_BACKDROPS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBackdropId(b.id)}
                  style={{
                    padding: '9px 10px', borderRadius: 10, cursor: 'pointer', textAlign: 'left',
                    border: backdropId === b.id ? '2px solid #4F46E5' : '1px solid #E2E8F0',
                    background: b.dark ? '#071B3A' : b.bg1,
                    color: b.dark ? '#FFFFFF' : '#0F172A',
                    fontSize: 12, fontWeight: 800,
                  }}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <label style={{ display: 'grid', gap: 4, fontSize: 12, fontWeight: 700, color: '#334155' }}>
              Marque / Modèle
              <input value={brand} onChange={(e) => setBrand(e.target.value)} style={{ padding: '8px 10px', borderRadius: 9, border: '1px solid #CBD5E1' }} />
            </label>
            <label style={{ display: 'grid', gap: 4, fontSize: 12, fontWeight: 700, color: '#334155' }}>
              Prix affiché
              <input value={price} onChange={(e) => setPrice(e.target.value)} style={{ padding: '8px 10px', borderRadius: 9, border: '1px solid #CBD5E1' }} />
            </label>
          </div>

          <label style={{ display: 'grid', gap: 4, fontSize: 12, fontWeight: 700, color: '#334155' }}>
            Titre produit
            <input value={title} onChange={(e) => setTitle(e.target.value)} style={{ padding: '8px 10px', borderRadius: 9, border: '1px solid #CBD5E1' }} />
          </label>

          <label style={{ display: 'grid', gap: 4, fontSize: 12, fontWeight: 700, color: '#334155' }}>
            4 points forts (séparés par |)
            <input value={specsText} onChange={(e) => setSpecsText(e.target.value)} style={{ padding: '8px 10px', borderRadius: 9, border: '1px solid #CBD5E1' }} />
          </label>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: 12.5, color: '#334155' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={showOverlay} onChange={(e) => setShowOverlay(e.target.checked)} />
              Habillage commercial Alibaba (badges + prix)
            </label>
            {!cutoutUrl && (
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                <input type="checkbox" checked={cropBottomBar} onChange={(e) => setCropBottomBar(e.target.checked)} />
                Rogner bande texte WhatsApp (-14%)
              </label>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <label style={{ display: 'grid', gap: 4, fontSize: 12, fontWeight: 700, color: '#334155' }}>
              Résolution HD
              <select value={resolution} onChange={(e) => setResolution(Number(e.target.value))} style={{ padding: '8px 10px', borderRadius: 9, border: '1px solid #CBD5E1' }}>
                <option value={1000}>1000 × 1000 (Rapide)</option>
                <option value={1200}>1200 × 1200 (HD Alibaba)</option>
              </select>
            </label>
            <label style={{ display: 'grid', gap: 4, fontSize: 12, fontWeight: 700, color: '#334155' }}>
              Qualité WebP ({Math.round(quality * 100)} %)
              <input type="range" min="0.65" max="0.95" step="0.02" value={quality} onChange={(e) => setQuality(Number(e.target.value))} />
            </label>
          </div>
        </div>

        {/* Aperçu Studio HD */}
        <div style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
          <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 16, padding: 12, display: 'grid', placeItems: 'center', minHeight: 340 }}>
            {sourceUrl ? (
              <canvas ref={canvasRef} style={{ width: '100%', maxWidth: 440, height: 'auto', borderRadius: 12, boxShadow: '0 12px 32px rgba(15,23,42,0.12)' }} />
            ) : (
              <div style={{ textAlign: 'center', color: '#64748B', padding: 24 }}>
                <ImageIcon size={38} style={{ marginBottom: 8, opacity: 0.55 }} />
                <div style={{ fontWeight: 700, color: '#334155' }}>Aperçu Studio HD ({resolution}×{resolution})</div>
                <div style={{ fontSize: 12.5, marginTop: 4 }}>Importez une photo puis cliquez sur « Supprimer l’arrière-plan » pour un rendu Alibaba irréprochable.</div>
              </div>
            )}
          </div>

          {sourceUrl && (
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 700, color: '#047857' }}>
                <CheckCircle2 size={15} />
                {origSizeKb > 0 ? `${origSizeKb} Ko → ` : ''}
                <strong>{outSizeKb} Ko</strong> ({resolution}px WebP)
              </span>
              <button
                type="button"
                onClick={downloadResult}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 16px',
                  borderRadius: 10, border: 0, background: '#4F46E5', color: '#FFFFFF',
                  fontWeight: 800, fontSize: 13.5, cursor: 'pointer',
                }}
              >
                <Download size={16} /> Télécharger Studio HD
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
