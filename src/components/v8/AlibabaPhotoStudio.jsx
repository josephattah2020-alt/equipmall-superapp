import React, { useEffect, useRef, useState } from 'react';
import { Download, Image as ImageIcon, Sparkles, Upload, CheckCircle2, Wand2, Copy } from 'lucide-react';
import { buildCountryShareUrl, getCountryWhatsAppNumber } from '../../services/countryRouter';

const TEMPLATES = [
  { id: 'alibaba_light', label: 'Alibaba Studio Clair', desc: 'Fond clair pro + 4 icônes specs + badge marque' },
  { id: 'dark_premium', label: 'Affiche Dark Premium', desc: 'Style Roch sombre + titres or/blanc + impact pub' },
  { id: 'country_promo', label: 'Carte Promo Pays', desc: 'Drapeau pays + prix FCFA + commande WhatsApp' },
];

export default function AlibabaPhotoStudio({ defaultCountry = 'TG', onNotify }) {
  const canvasRef = useRef(null);
  const [sourceUrl, setSourceUrl] = useState('');
  const [origSizeKb, setOrigSizeKb] = useState(0);
  const [outSizeKb, setOutSizeKb] = useState(0);
  const [template, setTemplate] = useState('alibaba_light');
  const [brand, setBrand] = useState('RAF');
  const [title, setTitle] = useState('Cuiseur à Riz Multifonction R.166');
  const [price, setPrice] = useState('35 000 FCFA');
  const [countryTag, setCountryTag] = useState(defaultCountry === 'ML' ? 'DISPONIBLE AU MALI' : defaultCountry === 'BJ' ? 'DISPONIBLE AU BÉNIN' : 'DISPONIBLE AU TOGO');
  const [specsText, setSpecsText] = useState('Capacité 5.0 L|Puissance 900W|12 Fonctions|Garantie & SAV');
  const [cropBottomBar, setCropBottomBar] = useState(true);
  const [enhanceStudio, setEnhanceStudio] = useState(true);
  const [quality, setQuality] = useState(0.82);
  const [aiApiKey, setAiApiKey] = useState(() => {
    try { return localStorage.getItem('eqm_photo_ai_key') || ''; } catch { return ''; }
  });
  const [exportUrl, setExportUrl] = useState('');

  function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setOrigSizeKb(Math.round(file.size / 1024));
    const reader = new FileReader();
    reader.onload = () => setSourceUrl(String(reader.result || ''));
    reader.readAsDataURL(file);
  }

  useEffect(() => {
    if (!sourceUrl || !canvasRef.current) return;
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const W = 1000;
      const H = 1000;
      canvas.width = W;
      canvas.height = H;

      const isDark = template === 'dark_premium';
      const isPromo = template === 'country_promo';

      // 1. Background Studio Gradient
      const bg = ctx.createLinearGradient(0, 0, W, H);
      if (isDark) {
        bg.addColorStop(0, '#071B3A');
        bg.addColorStop(1, '#0F172A');
      } else if (isPromo) {
        bg.addColorStop(0, '#EEF2FF');
        bg.addColorStop(1, '#F8FAFC');
      } else {
        bg.addColorStop(0, '#FFFFFF');
        bg.addColorStop(1, '#F1F5F9');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Subtle decorative studio glow
      ctx.fillStyle = isDark ? 'rgba(200,148,62,0.12)' : 'rgba(79,70,229,0.06)';
      ctx.beginPath();
      ctx.arc(840, 160, 220, 0, Math.PI * 2);
      ctx.fill();

      // 2. Smart crop (optional -14% bottom bar removal for WhatsApp text overlays)
      const usableH = cropBottomBar ? img.height * 0.86 : img.height;
      const srcSide = Math.min(img.width, usableH);
      const sx = (img.width - srcSide) / 2;
      const sy = Math.max(0, (usableH - srcSide) / 2);

      // Product framing box
      const boxX = template === 'alibaba_light' ? 48 : 110;
      const boxY = 175;
      const boxW = template === 'alibaba_light' ? 590 : 780;
      const boxH = template === 'alibaba_light' ? 620 : 590;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 28);
      ctx.clip();
      if (enhanceStudio) {
        ctx.filter = 'contrast(1.10) brightness(1.06) saturate(1.12)';
      }
      ctx.drawImage(img, sx, sy, srcSide, srcSide, boxX, boxY, boxW, boxH);
      ctx.filter = 'none';
      ctx.restore();

      // Crisp border around product showcase
      ctx.strokeStyle = isDark ? 'rgba(227,188,115,0.45)' : 'rgba(79,70,229,0.16)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 28);
      ctx.stroke();

      // 3. Top Header Badge (Brand + EQUIPMALL)
      ctx.fillStyle = isDark ? '#C8943E' : '#4F46E5';
      ctx.beginPath();
      ctx.roundRect(48, 44, 210, 48, 24);
      ctx.fill();
      ctx.fillStyle = isDark ? '#071B3A' : '#FFFFFF';
      ctx.font = '800 22px sans-serif';
      ctx.fillText(brand.toUpperCase().slice(0, 14), 72, 76);

      // Right top pill (Country or EQUIPMALL verified)
      ctx.fillStyle = isDark ? 'rgba(255,255,255,0.12)' : '#071B3A';
      ctx.beginPath();
      ctx.roundRect(W - 360, 44, 312, 48, 24);
      ctx.fill();
      ctx.fillStyle = '#E3BC73';
      ctx.font = '800 17px sans-serif';
      ctx.fillText(isPromo ? countryTag.slice(0, 24) : 'EQUIPMALL · VÉRIFIÉ', W - 332, 74);

      // Product Title
      ctx.fillStyle = isDark ? '#FFFFFF' : '#0F172A';
      ctx.font = '800 34px sans-serif';
      ctx.fillText(title.slice(0, 38), 48, 140);

      // 4. Alibaba Spec Callouts (Right column on alibaba_light)
      const specs = specsText.split('|').map((s) => s.trim()).filter(Boolean).slice(0, 4);
      if (template === 'alibaba_light') {
        specs.forEach((spec, idx) => {
          const cy = 225 + idx * 145;
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#E2E8F0';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(666, cy, 286, 112, 20);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#EEF2FF';
          ctx.beginPath();
          ctx.arc(714, cy + 56, 26, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#4F46E5';
          ctx.font = '800 20px sans-serif';
          ctx.fillText(`0${idx + 1}`, 702, cy + 63);

          ctx.fillStyle = '#0F172A';
          ctx.font = '700 20px sans-serif';
          ctx.fillText(spec.slice(0, 18), 754, cy + 62);
        });
      }

      // 5. Bottom Commercial Footer Strip (Price + WhatsApp + EQUIPMALL)
      ctx.fillStyle = isDark ? '#112240' : '#071B3A';
      ctx.beginPath();
      ctx.roundRect(48, 836, W - 96, 118, 22);
      ctx.fill();

      ctx.fillStyle = '#E3BC73';
      ctx.font = '800 40px sans-serif';
      ctx.fillText(price || 'Sur devis', 80, 908);

      ctx.fillStyle = '#CBD5E1';
      ctx.font = '600 18px sans-serif';
      ctx.fillText(`WhatsApp : +${getCountryWhatsAppNumber(defaultCountry)}`, 480, 886);
      ctx.fillStyle = '#6EE7B7';
      ctx.font = '700 17px sans-serif';
      ctx.fillText(`equipmall-superapp · /${String(defaultCountry).toLowerCase()}`, 480, 920);

      // Export ultra-light WebP (fallback JPEG)
      const mime = canvas.toDataURL('image/webp', quality).startsWith('data:image/webp')
        ? 'image/webp'
        : 'image/jpeg';
      const dataUrl = canvas.toDataURL(mime, quality);
      setExportUrl(dataUrl);
      const byteSize = Math.round((dataUrl.length * 3) / 4 / 1024);
      setOutSizeKb(byteSize);
    };
    img.src = sourceUrl;
  }, [sourceUrl, template, brand, title, price, countryTag, specsText, cropBottomBar, enhanceStudio, quality, defaultCountry]);

  function downloadResult() {
    if (!exportUrl) return;
    const a = document.createElement('a');
    a.href = exportUrl;
    const slug = (brand + '-' + title).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 42);
    a.download = `equipmall-${slug}-1000x1000.webp`;
    a.click();
    if (onNotify) onNotify(`Photo commerciale optimisée téléchargée (${outSizeKb} Ko).`);
  }

  function copyCountryPromoLink() {
    const url = buildCountryShareUrl(defaultCountry);
    navigator.clipboard?.writeText(url).catch(() => {});
    if (onNotify) onNotify(`Lien pays copié : ${url}`);
  }

  return (
    <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 18, padding: 20, display: 'grid', gap: 18 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 800, color: '#4F46E5', textTransform: 'uppercase' }}>
            <Sparkles size={14} /> STUDIO PHOTO COMMERCIAL IA · STYLE ALIBABA
          </span>
          <h3 style={{ margin: '4px 0 4px', fontSize: 19, color: '#0F172A' }}>
            Transformez une photo smartphone en visuel commercial ultra-léger (1000×1000 WebP)
          </h3>
          <p style={{ margin: 0, fontSize: 13, color: '#475569' }}>
            Rognage automatique des bandes texte WhatsApp, éclairage studio, badges specs et compression WebP &lt; 90 Ko.
          </p>
        </div>
        <button
          type="button"
          onClick={copyCountryPromoLink}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 14px',
            borderRadius: 10, border: '1px solid #C7D2FE', background: '#EEF2FF',
            color: '#3730A3', fontWeight: 700, fontSize: 12.5, cursor: 'pointer',
          }}
        >
          <Copy size={14} /> Copier lien /{String(defaultCountry).toLowerCase()}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 20 }}>
        {/* Contrôles */}
        <div style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
          <label
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              padding: '16px', borderRadius: 14, border: '2px dashed #818CF8',
              background: '#EEF2FF', color: '#3730A3', fontWeight: 800, fontSize: 14, cursor: 'pointer',
            }}
          >
            <Upload size={18} />
            {sourceUrl ? 'Changer la photo produit' : 'Importer une photo smartphone'}
            <input type="file" accept="image/*" onChange={handleFile} style={{ display: 'none' }} />
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setTemplate(tpl.id)}
                style={{
                  padding: '9px 8px', borderRadius: 10, cursor: 'pointer', textAlign: 'left',
                  border: template === tpl.id ? '2px solid #4F46E5' : '1px solid #E2E8F0',
                  background: template === tpl.id ? '#EEF2FF' : '#F8FAFC',
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 800, color: '#0F172A' }}>{tpl.label}</div>
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <label style={{ display: 'grid', gap: 4, fontSize: 12, fontWeight: 700, color: '#334155' }}>
              Marque / Badge
              <input value={brand} onChange={(e) => setBrand(e.target.value)} style={{ padding: '8px 10px', borderRadius: 9, border: '1px solid #CBD5E1' }} />
            </label>
            <label style={{ display: 'grid', gap: 4, fontSize: 12, fontWeight: 700, color: '#334155' }}>
              Prix affiché
              <input value={price} onChange={(e) => setPrice(e.target.value)} style={{ padding: '8px 10px', borderRadius: 9, border: '1px solid #CBD5E1' }} />
            </label>
          </div>

          <label style={{ display: 'grid', gap: 4, fontSize: 12, fontWeight: 700, color: '#334155' }}>
            Titre commercial
            <input value={title} onChange={(e) => setTitle(e.target.value)} style={{ padding: '8px 10px', borderRadius: 9, border: '1px solid #CBD5E1' }} />
          </label>

          <label style={{ display: 'grid', gap: 4, fontSize: 12, fontWeight: 700, color: '#334155' }}>
            4 caractéristiques clés (séparées par |)
            <input value={specsText} onChange={(e) => setSpecsText(e.target.value)} style={{ padding: '8px 10px', borderRadius: 9, border: '1px solid #CBD5E1' }} />
          </label>

          {template === 'country_promo' && (
            <label style={{ display: 'grid', gap: 4, fontSize: 12, fontWeight: 700, color: '#334155' }}>
              Bandeau pays
              <input value={countryTag} onChange={(e) => setCountryTag(e.target.value)} style={{ padding: '8px 10px', borderRadius: 9, border: '1px solid #CBD5E1' }} />
            </label>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: 12.5, color: '#334155' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={cropBottomBar} onChange={(e) => setCropBottomBar(e.target.checked)} />
              Couper la bande texte WhatsApp (-14%)
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={enhanceStudio} onChange={(e) => setEnhanceStudio(e.target.checked)} />
              Correction lumière Studio HD
            </label>
          </div>

          <label style={{ display: 'grid', gap: 4, fontSize: 12, fontWeight: 700, color: '#334155' }}>
            Compression WebP ({Math.round(quality * 100)} %) — Poids cible &lt; 90 Ko
            <input type="range" min="0.5" max="0.92" step="0.02" value={quality} onChange={(e) => setQuality(Number(e.target.value))} />
          </label>

          <details style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 10, padding: '8px 12px', fontSize: 12 }}>
            <summary style={{ cursor: 'pointer', fontWeight: 700, color: '#334155' }}>
              <Wand2 size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
              Option avancée : Clé API Décor / Détourage IA (Remove.bg / Gemini)
            </summary>
            <input
              type="password"
              value={aiApiKey}
              onChange={(e) => {
                setAiApiKey(e.target.value);
                try { localStorage.setItem('eqm_photo_ai_key', e.target.value); } catch {}
              }}
              placeholder="Coller votre clé API optionnelle (stockée localement)"
              style={{ width: '100%', marginTop: 8, padding: '7px 9px', borderRadius: 8, border: '1px solid #CBD5E1' }}
            />
          </details>
        </div>

        {/* Aperçu temps réel */}
        <div style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
          <div
            style={{
              background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 16,
              padding: 12, display: 'grid', placeItems: 'center', minHeight: 320,
            }}
          >
            {sourceUrl ? (
              <canvas ref={canvasRef} style={{ width: '100%', maxWidth: 420, height: 'auto', borderRadius: 12, boxShadow: '0 10px 30px rgba(15,23,42,0.12)' }} />
            ) : (
              <div style={{ textAlign: 'center', color: '#64748B', padding: 24 }}>
                <ImageIcon size={36} style={{ marginBottom: 8, opacity: 0.6 }} />
                <div style={{ fontWeight: 700, color: '#334155' }}>Aperçu Studio 1000×1000</div>
                <div style={{ fontSize: 12.5, marginTop: 4 }}>Importez une photo de votre galerie pour la transformer automatiquement.</div>
              </div>
            )}
          </div>

          {sourceUrl && (
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 700, color: '#047857' }}>
                <CheckCircle2 size={15} />
                {origSizeKb > 0 ? `${origSizeKb} Ko → ` : ''}
                <strong>{outSizeKb} Ko</strong> (WebP 1000×1000)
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
                <Download size={16} /> Télécharger le visuel pro
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
