import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  Image as ImageIcon,
  Sparkles,
  Upload,
  CheckCircle2,
  Wand2,
  Copy,
  Loader2,
  Layers,
  Camera,
  Sliders,
  X,
  RotateCcw,
} from 'lucide-react';
import { buildCountryShareUrl, getCountryWhatsAppNumber } from '../../services/countryRouter';

const STUDIO_BACKDROPS = [
  { id: 'pure_white', label: 'Alibaba Blanc Pur', bg1: '#FFFFFF', bg2: '#F8FAFC', floor: '#E2E8F0', dark: false, horizon: true },
  { id: 'marble_kitchen', label: 'Marbre Cuisine', bg1: '#F8FAFC', bg2: '#E2E8F0', floor: '#CBD5E1', dark: false, horizon: true },
  { id: 'dark_luxury', label: 'Dark Luxe Or', bg1: '#071B3A', bg2: '#0F172A', floor: '#1E293B', dark: true, horizon: true },
  { id: 'indigo_b2b', label: 'EQUIPMALL B2B', bg1: '#EEF2FF', bg2: '#E0E7FF', floor: '#C7D2FE', dark: false, horizon: true },
  { id: 'warm_wood', label: 'Comptoir Bois', bg1: '#FEF3C7', bg2: '#FDE68A', floor: '#B45309', dark: false, horizon: true },
  { id: 'concrete_pro', label: 'Showroom Béton', bg1: '#334155', bg2: '#1E293B', floor: '#0F172A', dark: true, horizon: true },
  { id: 'emerald_hx', label: 'Émeraude Pro', bg1: '#064E3B', bg2: '#047857', floor: '#022C22', dark: true, horizon: true },
  { id: 'custom_color', label: 'Couleur Libre', bg1: '#F1F5F9', bg2: '#E2E8F0', floor: '#CBD5E1', dark: false, horizon: true },
];

/**
 * Filtre Unsharp Mask léger sur Canvas 2D pour une netteté studio irréprochable
 * (renforce les bords, logos, inox et micro-détails sans bruit excessif)
 */
function applyUnsharpMask(ctx, x, y, w, h, amount) {
  if (amount <= 0 || w <= 4 || h <= 4) return;
  const ix = Math.max(0, Math.floor(x));
  const iy = Math.max(0, Math.floor(y));
  const iw = Math.min(ctx.canvas.width - ix, Math.floor(w));
  const ih = Math.min(ctx.canvas.height - iy, Math.floor(h));
  if (iw <= 4 || ih <= 4) return;

  try {
    const imgData = ctx.getImageData(ix, iy, iw, ih);
    const src = new Uint8ClampedArray(imgData.data);
    const dst = imgData.data;
    const strength = Math.min(1.15, amount * 1.15);

    for (let py = 1; py < ih - 1; py++) {
      const row = py * iw;
      for (let px = 1; px < iw - 1; px++) {
        const idx = (row + px) * 4;
        if (src[idx + 3] < 20) continue;
        const up = ((py - 1) * iw + px) * 4;
        const dn = ((py + 1) * iw + px) * 4;
        const lf = (row + px - 1) * 4;
        const rt = (row + px + 1) * 4;

        for (let c = 0; c < 3; c++) {
          const avg = (src[up + c] + src[dn + c] + src[lf + c] + src[rt + c]) * 0.25;
          const val = src[idx + c] + (src[idx + c] - avg) * strength;
          dst[idx + c] = val < 0 ? 0 : val > 255 ? 255 : val;
        }
      }
    }
    ctx.putImageData(imgData, ix, iy);
  } catch {
    // Ignore CORS taint if any
  }
}

export default function AlibabaPhotoStudio({ defaultCountry = 'TG', onNotify }) {
  const canvasRef = useRef(null);
  const arVideoRef = useRef(null);
  const arStreamRef = useRef(null);

  const [rawFile, setRawFile] = useState(null);
  const [sourceUrl, setSourceUrl] = useState('');
  const [cutoutUrl, setCutoutUrl] = useState('');
  const [cutting, setCutting] = useState(false);
  const [cutError, setCutError] = useState('');
  const [origSizeKb, setOrigSizeKb] = useState(0);
  const [outSizeKb, setOutSizeKb] = useState(0);

  // Arrière-plans à volonté (presets, couleur libre, photo personnalisée)
  const [backdropId, setBackdropId] = useState('pure_white');
  const [customColor, setCustomColor] = useState('#F1F5F9');
  const [customBgUrl, setCustomBgUrl] = useState('');
  const [customBgBlur, setCustomBgBlur] = useState(4);

  // Couleurs & Netteté HD
  const [sharpness, setSharpness] = useState(45);
  const [brightness, setBrightness] = useState(104);
  const [contrast, setContrast] = useState(108);
  const [saturation, setSaturation] = useState(108);

  // Habillage commercial
  const [brand, setBrand] = useState('RAF');
  const [title, setTitle] = useState('Cuiseur à Riz Multifonction 5L');
  const [price, setPrice] = useState('35 000 FCFA');
  const [specsText, setSpecsText] = useState('Capacité 5.0 L|Puissance 900W|Inox Haute Qualité|Garantie & SAV');
  const [cropBottomBar, setCropBottomBar] = useState(true);
  const [showOverlay, setShowOverlay] = useState(true);
  const [resolution, setResolution] = useState(1200);
  const [exportFormat, setExportFormat] = useState('webp');
  const [quality, setQuality] = useState(0.9);

  // Clé API Remove.bg
  const [removeBgKey, setRemoveBgKey] = useState(() => {
    try { return localStorage.getItem('eqm_removebg_api_key') || ''; } catch { return ''; }
  });
  const [exportUrl, setExportUrl] = useState('');

  // Mode Réalité Augmentée (AR Caméra en direct + Placement tactile)
  const [arOpen, setArOpen] = useState(false);
  const [arCamReady, setArCamReady] = useState(false);
  const [arCamError, setArCamError] = useState('');
  const [arPos, setArPos] = useState({ x: 50, y: 58 });
  const [arScale, setArScale] = useState(52);
  const [arRotate, setArRotate] = useState(0);
  const [arShadow, setArShadow] = useState(true);
  const draggingArRef = useRef(false);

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

  function handleCustomBgFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCustomBgUrl(String(reader.result || ''));
      setBackdropId('custom_image');
      onNotify?.('Arrière-plan personnalisé importé !');
    };
    reader.readAsDataURL(file);
  }

  function applyAutoProHd() {
    setSharpness(60);
    setBrightness(105);
    setContrast(110);
    setSaturation(112);
    setResolution(2000);
    setQuality(0.92);
    onNotify?.('Réglages Auto Pro HD 2K appliqués (couleurs & netteté renforcées).');
  }

  function resetImageTuning() {
    setSharpness(35);
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
  }

  async function runAiCutout() {
    if (!rawFile) return;
    if (!removeBgKey.trim()) {
      setCutError('Ajoutez votre clé API Remove.bg (gratuite jusqu’à 50 détourages HD/mois sur remove.bg/api) pour isoler automatiquement le produit et changer d’arrière-plan à volonté.');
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
      onNotify?.('Produit détouré par IA ! Changez maintenant l’arrière-plan à volonté ou ouvrez la Réalité Augmentée.');
    } catch (err) {
      setCutError(`Détourage IA impossible : ${err?.message || 'vérifiez votre clé API'}`);
    } finally {
      setCutting(false);
    }
  }

  // Rendu Studio HD Canvas
  useEffect(() => {
    const activeSrc = cutoutUrl || sourceUrl;
    if (!activeSrc || !canvasRef.current) return;

    let cancelled = false;
    const prodImg = new window.Image();
    prodImg.crossOrigin = 'anonymous';

    const renderScene = (bgImgEl) => {
      if (cancelled || !canvasRef.current) return;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      const W = resolution;
      const H = resolution;
      canvas.width = W;
      canvas.height = H;
      const scale = W / 1000;

      const bd = STUDIO_BACKDROPS.find((b) => b.id === backdropId) || STUDIO_BACKDROPS[0];
      const isDark = backdropId === 'custom_image' ? false : bd.dark;

      // 1. Arrière-plan (Photo personnalisée, Couleur libre, ou Studio Cyclorama)
      if (backdropId === 'custom_image' && bgImgEl) {
        ctx.save();
        if (customBgBlur > 0) {
          ctx.filter = `blur(${customBgBlur * scale}px)`;
        }
        const coverRatio = Math.max(W / bgImgEl.width, H / bgImgEl.height);
        const bw = bgImgEl.width * coverRatio;
        const bh = bgImgEl.height * coverRatio;
        ctx.drawImage(bgImgEl, (W - bw) / 2, (H - bh) / 2, bw, bh);
        ctx.filter = 'none';
        ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      } else if (backdropId === 'custom_color') {
        ctx.fillStyle = customColor;
        ctx.fillRect(0, 0, W, H);
        const grad = ctx.createLinearGradient(0, H * 0.65, 0, H);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, 'rgba(15,23,42,0.14)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
      } else {
        const bg = ctx.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, bd.bg1);
        bg.addColorStop(0.72, bd.bg2);
        bg.addColorStop(1, bd.floor);
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        // Soft studio key-light glow
        const keyLight = ctx.createRadialGradient(W * 0.42, H * 0.46, 30 * scale, W * 0.42, H * 0.46, 440 * scale);
        keyLight.addColorStop(0, isDark ? 'rgba(227,188,115,0.22)' : 'rgba(255,255,255,0.92)');
        keyLight.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = keyLight;
        ctx.fillRect(0, 0, W, H);

        if (bd.horizon) {
          ctx.fillStyle = isDark ? 'rgba(0,0,0,0.22)' : 'rgba(148,163,184,0.22)';
          ctx.fillRect(0, H * 0.74, W, H * 0.26);
          ctx.fillStyle = isDark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.85)';
          ctx.fillRect(0, H * 0.74, W, 2 * scale);
        }
      }

      // 2. Placement du produit + Amélioration Couleurs + Netteté Unsharp Mask
      const usableH = !cutoutUrl && cropBottomBar ? prodImg.height * 0.86 : prodImg.height;
      const productAreaW = showOverlay ? 580 * scale : 790 * scale;
      const productAreaH = showOverlay ? 600 * scale : 770 * scale;
      const centerX = showOverlay ? 345 * scale : W * 0.5;
      const centerY = showOverlay ? 495 * scale : H * 0.5;
      const colorFilter = `contrast(${contrast}%) brightness(${brightness}%) saturate(${saturation}%)`;

      let sharpenRect = null;

      if (cutoutUrl) {
        const ratio = Math.min(productAreaW / prodImg.width, productAreaH / prodImg.height);
        const dw = prodImg.width * ratio;
        const dh = prodImg.height * ratio;
        const dx = centerX - dw / 2;
        const dy = centerY - dh / 2;

        ctx.save();
        const shadowGrad = ctx.createRadialGradient(
          centerX,
          dy + dh - 8 * scale,
          10 * scale,
          centerX,
          dy + dh - 8 * scale,
          dw * 0.46
        );
        shadowGrad.addColorStop(0, isDark ? 'rgba(0,0,0,0.7)' : 'rgba(15,23,42,0.32)');
        shadowGrad.addColorStop(1, 'rgba(15,23,42,0)');
        ctx.fillStyle = shadowGrad;
        ctx.beginPath();
        ctx.ellipse(centerX, dy + dh - 6 * scale, dw * 0.44, 24 * scale, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.filter = colorFilter;
        ctx.drawImage(prodImg, dx, dy, dw, dh);
        ctx.filter = 'none';
        ctx.restore();

        sharpenRect = { x: dx, y: dy, w: dw, h: dh };
      } else {
        const srcSide = Math.min(prodImg.width, usableH);
        const sx = (prodImg.width - srcSide) / 2;
        const sy = Math.max(0, (usableH - srcSide) / 2);
        const boxW = productAreaW;
        const boxH = productAreaH;
        const boxX = centerX - boxW / 2;
        const boxY = centerY - boxH / 2;

        ctx.save();
        ctx.shadowColor = isDark ? 'rgba(0,0,0,0.48)' : 'rgba(15,23,42,0.18)';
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
        ctx.filter = colorFilter;
        ctx.drawImage(prodImg, sx, sy, srcSide, srcSide, boxX, boxY, boxW, boxH);
        ctx.filter = 'none';
        ctx.restore();

        sharpenRect = { x: boxX, y: boxY, w: boxW, h: boxH };
      }

      // Application réelle de la netteté HD (Unsharp Mask) uniquement sur la zone produit
      if (sharpenRect && sharpness > 0) {
        applyUnsharpMask(ctx, sharpenRect.x, sharpenRect.y, sharpenRect.w, sharpenRect.h, sharpness / 100);
      }

      // 3. Habillage Commercial Alibaba (optionnel)
      if (showOverlay) {
        ctx.fillStyle = isDark ? '#C8943E' : '#071B3A';
        ctx.beginPath();
        ctx.roundRect(44 * scale, 42 * scale, 230 * scale, 52 * scale, 26 * scale);
        ctx.fill();
        ctx.fillStyle = isDark ? '#071B3A' : '#E3BC73';
        ctx.font = `800 ${22 * scale}px sans-serif`;
        ctx.fillText(brand.toUpperCase().slice(0, 14), 70 * scale, 76 * scale);

        ctx.fillStyle = isDark ? 'rgba(255,255,255,0.14)' : 'rgba(238,242,255,0.95)';
        ctx.beginPath();
        ctx.roundRect(W - 310 * scale, 42 * scale, 266 * scale, 52 * scale, 26 * scale);
        ctx.fill();
        ctx.fillStyle = isDark ? '#FFFFFF' : '#3730A3';
        ctx.font = `800 ${17 * scale}px sans-serif`;
        ctx.fillText(`EQUIPMALL · .${String(defaultCountry).toLowerCase()}`, W - 278 * scale, 74 * scale);

        ctx.fillStyle = isDark ? '#FFFFFF' : '#0F172A';
        ctx.font = `800 ${34 * scale}px sans-serif`;
        ctx.fillText(title.slice(0, 38), 44 * scale, 142 * scale);

        const specs = specsText.split('|').map((s) => s.trim()).filter(Boolean).slice(0, 4);
        specs.forEach((spec, idx) => {
          const cy = (210 + idx * 145) * scale;
          ctx.fillStyle = isDark ? 'rgba(15,23,42,0.72)' : 'rgba(255,255,255,0.94)';
          ctx.strokeStyle = isDark ? 'rgba(227,188,115,0.4)' : '#E2E8F0';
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
        ctx.fillText(`EQUIPMALL · .${String(defaultCountry).toLowerCase()}`, 480 * scale, 922 * scale);
      }

      const targetMime = exportFormat === 'png' ? 'image/png' : 'image/webp';
      let dataUrl = canvas.toDataURL(targetMime, quality);
      if (targetMime === 'image/webp' && !dataUrl.startsWith('data:image/webp')) {
        dataUrl = canvas.toDataURL('image/jpeg', quality);
      }
      setExportUrl(dataUrl);
      setOutSizeKb(Math.round((dataUrl.length * 3) / 4 / 1024));
    };

    prodImg.onload = () => {
      if (backdropId === 'custom_image' && customBgUrl) {
        const bgEl = new window.Image();
        bgEl.crossOrigin = 'anonymous';
        bgEl.onload = () => renderScene(bgEl);
        bgEl.onerror = () => renderScene(null);
        bgEl.src = customBgUrl;
      } else {
        renderScene(null);
      }
    };
    prodImg.src = activeSrc;

    return () => { cancelled = true; };
  }, [
    sourceUrl,
    cutoutUrl,
    backdropId,
    customColor,
    customBgUrl,
    customBgBlur,
    sharpness,
    brightness,
    contrast,
    saturation,
    brand,
    title,
    price,
    specsText,
    cropBottomBar,
    showOverlay,
    resolution,
    exportFormat,
    quality,
    defaultCountry,
  ]);

  // Gestion Caméra AR en direct
  useEffect(() => {
    if (!arOpen) {
      if (arStreamRef.current) {
        arStreamRef.current.getTracks().forEach((t) => t.stop());
        arStreamRef.current = null;
      }
      setArCamReady(false);
      setArCamError('');
      return;
    }

    let active = true;
    async function startCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setArCamError('Caméra AR indisponible sur ce navigateur. Vous pouvez tout de même tester le placement en mode aperçu.');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        arStreamRef.current = stream;
        if (arVideoRef.current) {
          arVideoRef.current.srcObject = stream;
          await arVideoRef.current.play().catch(() => {});
        }
        setArCamReady(true);
      } catch {
        setArCamError('Autorisez la caméra (ou ouvrez le site en HTTPS sur mobile) pour placer le produit dans votre pièce en temps réel.');
      }
    }
    startCamera();
    return () => {
      active = false;
      if (arStreamRef.current) {
        arStreamRef.current.getTracks().forEach((t) => t.stop());
        arStreamRef.current = null;
      }
    };
  }, [arOpen]);

  function captureArSnapshot() {
    const video = arVideoRef.current;
    const activeSrc = cutoutUrl || sourceUrl;
    if (!activeSrc) return;

    const snap = document.createElement('canvas');
    const W = 1280;
    const H = 960;
    snap.width = W;
    snap.height = H;
    const ctx = snap.getContext('2d');

    if (video && arCamReady && video.videoWidth > 0) {
      ctx.drawImage(video, 0, 0, W, H);
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#1E293B');
      grad.addColorStop(1, '#0F172A');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }

    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const pw = (W * arScale) / 100;
      const ph = (img.height / img.width) * pw;
      const cx = (W * arPos.x) / 100;
      const cy = (H * arPos.y) / 100;

      if (arShadow) {
        ctx.save();
        const sg = ctx.createRadialGradient(cx, cy + ph * 0.45, 10, cx, cy + ph * 0.45, pw * 0.46);
        sg.addColorStop(0, 'rgba(0,0,0,0.52)');
        sg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.ellipse(cx, cy + ph * 0.45, pw * 0.44, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((arRotate * Math.PI) / 180);
      ctx.drawImage(img, -pw / 2, -ph / 2, pw, ph);
      ctx.restore();

      const a = document.createElement('a');
      a.href = snap.toDataURL('image/webp', 0.92);
      a.download = `equipmall-ar-${Date.now()}.webp`;
      a.click();
      onNotify?.('Photo Réalité Augmentée capturée et téléchargée !');
    };
    img.src = activeSrc;
  }

  function downloadResult() {
    if (!exportUrl) return;
    const a = document.createElement('a');
    a.href = exportUrl;
    const slug = (brand + '-' + title).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 42);
    const ext = exportFormat === 'png' ? 'png' : 'webp';
    a.download = `equipmall-${slug}-${resolution}px.${ext}`;
    a.click();
    onNotify?.(`Photo Studio HD téléchargée (${outSizeKb} Ko · ${resolution}×${resolution} ${ext.toUpperCase()}).`);
  }

  return (
    <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 18, padding: 20, display: 'grid', gap: 18 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 800, color: '#4F46E5', textTransform: 'uppercase' }}>
            <Sparkles size={14} /> STUDIO PHOTO IA HD 2K & RÉALITÉ AUGMENTÉE (V12.14)
          </span>
          <h3 style={{ margin: '4px 0 4px', fontSize: 19, color: '#0F172A' }}>
            Arrière-plans à volonté · Netteté HD 2K · Placement AR Caméra
          </h3>
          <p style={{ margin: 0, fontSize: 13, color: '#475569' }}>
            Isolez vos produits par IA, changez le décor en 1 clic (studio, marbre, bois, couleur libre ou votre propre photo), renforcez les couleurs & la netteté et projetez le produit en Réalité Augmentée.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            type="button"
            disabled={!sourceUrl}
            onClick={() => setArOpen(true)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 14px',
              borderRadius: 10, border: 0,
              background: sourceUrl ? 'linear-gradient(135deg, #087A5B, #059669)' : '#CBD5E1',
              color: '#FFFFFF', fontWeight: 800, fontSize: 12.5,
              cursor: sourceUrl ? 'pointer' : 'not-allowed',
            }}
          >
            <Camera size={14} /> Tester en Réalité Augmentée (AR)
          </button>

          <button
            type="button"
            onClick={() => {
              const url = buildCountryShareUrl(defaultCountry);
              navigator.clipboard?.writeText(url).catch(() => {});
              onNotify?.(`Lien portail pays copié : ${url}`);
            }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 14px',
              borderRadius: 10, border: '1px solid #C7D2FE', background: '#EEF2FF',
              color: '#3730A3', fontWeight: 700, fontSize: 12.5, cursor: 'pointer',
            }}
          >
            <Copy size={14} /> Lien .{String(defaultCountry).toLowerCase()}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(295px, 1fr))', gap: 20 }}>
        {/* Colonne Contrôles */}
        <div style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
          <label
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              padding: '14px', borderRadius: 14, border: '2px dashed #818CF8',
              background: '#EEF2FF', color: '#3730A3', fontWeight: 800, fontSize: 14, cursor: 'pointer',
            }}
          >
            <Upload size={18} />
            {sourceUrl ? 'Changer la photo produit' : '1. Importer une photo brute'}
            <input type="file" accept="image/*" onChange={handleFile} style={{ display: 'none' }} />
          </label>

          {/* Détourage IA */}
          <div style={{ background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: 12, padding: 12, display: 'grid', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <strong style={{ fontSize: 12.5, color: '#0F172A', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Wand2 size={14} color="#4F46E5" /> 2. Détourage IA (Indispensable pour changer de décor)
              </strong>
              {cutoutUrl && <span style={{ fontSize: 11, fontWeight: 800, color: '#047857' }}>✓ Produit isolé</span>}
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

          {/* Arrière-plans à volonté */}
          <div style={{ display: 'grid', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, fontWeight: 800, color: '#334155' }}>3. Arrière-plan à volonté (8 studios + photo perso)</span>
              <label style={{ fontSize: 11.5, fontWeight: 800, color: '#4F46E5', cursor: 'pointer' }}>
                + Importer un décor
                <input type="file" accept="image/*" onChange={handleCustomBgFile} style={{ display: 'none' }} />
              </label>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
              {STUDIO_BACKDROPS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBackdropId(b.id)}
                  style={{
                    padding: '8px 10px', borderRadius: 10, cursor: 'pointer', textAlign: 'left',
                    border: backdropId === b.id ? '2px solid #4F46E5' : '1px solid #E2E8F0',
                    background: b.id === 'custom_color' ? customColor : b.dark ? b.bg1 : b.bg1,
                    color: b.dark ? '#FFFFFF' : '#0F172A',
                    fontSize: 11.5, fontWeight: 800,
                  }}
                >
                  {b.label}
                </button>
              ))}
            </div>

            {backdropId === 'custom_color' && (
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, fontWeight: 700, color: '#334155' }}>
                Choisir la couleur exacte :
                <input type="color" value={customColor} onChange={(e) => setCustomColor(e.target.value)} style={{ width: 42, height: 30, border: 'none', cursor: 'pointer' }} />
                <code>{customColor}</code>
              </label>
            )}

            {backdropId === 'custom_image' && customBgUrl && (
              <label style={{ display: 'grid', gap: 4, fontSize: 12, fontWeight: 700, color: '#334155' }}>
                Flou bokeh du décor perso ({customBgBlur}px)
                <input type="range" min="0" max="14" step="1" value={customBgBlur} onChange={(e) => setCustomBgBlur(Number(e.target.value))} />
              </label>
            )}
          </div>

          {/* Couleurs & Netteté HD */}
          <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 12, padding: 12, display: 'grid', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <strong style={{ fontSize: 12, color: '#0F172A', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Sliders size={14} color="#4F46E5" /> 4. Netteté HD & Éclat des Couleurs
              </strong>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  onClick={applyAutoProHd}
                  style={{ padding: '4px 8px', borderRadius: 7, border: 0, background: '#4F46E5', color: '#fff', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}
                >
                  ✨ Auto Pro HD
                </button>
                <button
                  type="button"
                  onClick={resetImageTuning}
                  title="Réinitialiser"
                  style={{ padding: '4px 7px', borderRadius: 7, border: '1px solid #CBD5E1', background: '#fff', color: '#475569', fontSize: 11, cursor: 'pointer' }}
                >
                  <RotateCcw size={12} />
                </button>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 11.5, color: '#334155' }}>
              <label style={{ display: 'grid', gap: 2 }}>
                Netteté ({sharpness}%)
                <input type="range" min="0" max="100" step="5" value={sharpness} onChange={(e) => setSharpness(Number(e.target.value))} />
              </label>
              <label style={{ display: 'grid', gap: 2 }}>
                Contraste ({contrast}%)
                <input type="range" min="85" max="135" step="1" value={contrast} onChange={(e) => setContrast(Number(e.target.value))} />
              </label>
              <label style={{ display: 'grid', gap: 2 }}>
                Luminosité ({brightness}%)
                <input type="range" min="85" max="125" step="1" value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} />
              </label>
              <label style={{ display: 'grid', gap: 2 }}>
                Couleurs ({saturation}%)
                <input type="range" min="80" max="140" step="1" value={saturation} onChange={(e) => setSaturation(Number(e.target.value))} />
              </label>
            </div>
          </div>

          {/* Infos commerciales */}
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

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, fontSize: 12, color: '#334155' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={showOverlay} onChange={(e) => setShowOverlay(e.target.checked)} />
              Habillage commercial Alibaba
            </label>
            {!cutoutUrl && (
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                <input type="checkbox" checked={cropBottomBar} onChange={(e) => setCropBottomBar(e.target.checked)} />
                Rogner bande texte (-14%)
              </label>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <label style={{ display: 'grid', gap: 4, fontSize: 12, fontWeight: 700, color: '#334155' }}>
              Résolution & Format
              <select value={resolution} onChange={(e) => setResolution(Number(e.target.value))} style={{ padding: '8px 10px', borderRadius: 9, border: '1px solid #CBD5E1' }}>
                <option value={1000}>1000 × 1000 (Léger)</option>
                <option value={1200}>1200 × 1200 (HD Alibaba)</option>
                <option value={2000}>2000 × 2000 (Ultra HD 2K)</option>
              </select>
            </label>
            <label style={{ display: 'grid', gap: 4, fontSize: 12, fontWeight: 700, color: '#334155' }}>
              Export ({exportFormat.toUpperCase()} · {Math.round(quality * 100)}%)
              <select value={exportFormat} onChange={(e) => setExportFormat(e.target.value)} style={{ padding: '8px 10px', borderRadius: 9, border: '1px solid #CBD5E1' }}>
                <option value="webp">WebP HD Léger (Catalogue)</option>
                <option value="png">PNG Sans Perte (Impression)</option>
              </select>
            </label>
          </div>
        </div>

        {/* Colonne Aperçu Studio HD */}
        <div style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
          <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 16, padding: 12, display: 'grid', placeItems: 'center', minHeight: 350 }}>
            {sourceUrl ? (
              <canvas ref={canvasRef} style={{ width: '100%', maxWidth: 460, height: 'auto', borderRadius: 12, boxShadow: '0 12px 32px rgba(15,23,42,0.12)' }} />
            ) : (
              <div style={{ textAlign: 'center', color: '#64748B', padding: 24 }}>
                <ImageIcon size={38} style={{ marginBottom: 8, opacity: 0.55 }} />
                <div style={{ fontWeight: 700, color: '#334155' }}>Aperçu Studio HD ({resolution}×{resolution})</div>
                <div style={{ fontSize: 12.5, marginTop: 4 }}>
                  Importez une photo, détourez par IA, choisissez n’importe quel fond et ajustez la netteté 2K ou testez en Réalité Augmentée.
                </div>
              </div>
            )}
          </div>

          {sourceUrl && (
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 700, color: '#047857' }}>
                <CheckCircle2 size={15} />
                {origSizeKb > 0 ? `${origSizeKb} Ko → ` : ''}
                <strong>{outSizeKb} Ko</strong> ({resolution}px {exportFormat.toUpperCase()})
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

      {/* MODALE RÉALITÉ AUGMENTÉE (AR CAMÉRA LIVE) */}
      {arOpen && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: 'rgba(7, 27, 58, 0.92)',
            display: 'grid', placeItems: 'center', padding: 14,
          }}
        >
          <div style={{ width: '100%', maxWidth: 640, background: '#0F172A', borderRadius: 20, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.18)', color: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.12)' }}>
              <strong style={{ fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <Camera size={16} color="#34D399" /> Réalité Augmentée — Placez le produit dans votre espace
              </strong>
              <button
                type="button"
                onClick={() => setArOpen(false)}
                style={{ border: 0, background: 'rgba(255,255,255,0.12)', color: '#fff', borderRadius: 8, padding: '5px 8px', cursor: 'pointer' }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Scène AR interactive (glisser au doigt / souris) */}
            <div
              onPointerDown={(e) => {
                draggingArRef.current = true;
                const rect = e.currentTarget.getBoundingClientRect();
                setArPos({
                  x: Math.max(10, Math.min(90, ((e.clientX - rect.left) / rect.width) * 100)),
                  y: Math.max(10, Math.min(90, ((e.clientY - rect.top) / rect.height) * 100)),
                });
              }}
              onPointerMove={(e) => {
                if (!draggingArRef.current) return;
                const rect = e.currentTarget.getBoundingClientRect();
                setArPos({
                  x: Math.max(10, Math.min(90, ((e.clientX - rect.left) / rect.width) * 100)),
                  y: Math.max(10, Math.min(90, ((e.clientY - rect.top) / rect.height) * 100)),
                });
              }}
              onPointerUp={() => { draggingArRef.current = false; }}
              onPointerLeave={() => { draggingArRef.current = false; }}
              style={{
                position: 'relative', width: '100%', height: 380,
                background: 'radial-gradient(circle at center, #1E293B 0%, #020617 100%)',
                overflow: 'hidden', touchAction: 'none', cursor: 'grab',
              }}
            >
              <video
                ref={arVideoRef}
                playsInline
                muted
                style={{
                  position: 'absolute', inset: 0, width: '100%', height: '100%',
                  objectFit: 'cover', display: arCamReady ? 'block' : 'none',
                }}
              />
              {!arCamReady && (
                <div style={{ position: 'absolute', top: 12, left: 12, right: 12, padding: '8px 12px', borderRadius: 10, background: 'rgba(15,23,42,0.8)', fontSize: 12, color: '#CBD5E1' }}>
                  {arCamError || 'Activation de la caméra arrière… Glissez le produit sur l’écran pour le positionner.'}
                </div>
              )}

              {(cutoutUrl || sourceUrl) && (
                <img
                  src={cutoutUrl || sourceUrl}
                  alt="Produit en Réalité Augmentée"
                  draggable={false}
                  style={{
                    position: 'absolute',
                    left: `${arPos.x}%`,
                    top: `${arPos.y}%`,
                    width: `${arScale}%`,
                    transform: `translate(-50%, -50%) rotate(${arRotate}deg)`,
                    filter: arShadow ? 'drop-shadow(0 24px 20px rgba(0,0,0,0.65))' : 'none',
                    pointerEvents: 'none',
                    userSelect: 'none',
                  }}
                />
              )}
            </div>

            {/* Contrôles AR */}
            <div style={{ padding: 14, display: 'grid', gap: 10 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 12 }}>
                <label style={{ display: 'grid', gap: 4 }}>
                  Taille du produit ({arScale}%)
                  <input type="range" min="18" max="90" value={arScale} onChange={(e) => setArScale(Number(e.target.value))} />
                </label>
                <label style={{ display: 'grid', gap: 4 }}>
                  Inclinaison ({arRotate}°)
                  <input type="range" min="-25" max="25" value={arRotate} onChange={(e) => setArRotate(Number(e.target.value))} />
                </label>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
                  <input type="checkbox" checked={arShadow} onChange={(e) => setArShadow(e.target.checked)} />
                  Ombre réaliste au sol
                </label>
                <button
                  type="button"
                  onClick={captureArSnapshot}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 8, padding: '9px 15px',
                    borderRadius: 10, border: 0, background: '#10B981', color: '#FFFFFF',
                    fontWeight: 800, fontSize: 13, cursor: 'pointer',
                  }}
                >
                  <Download size={15} /> Capturer cette photo AR
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
