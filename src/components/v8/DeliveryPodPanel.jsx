import React, { useEffect, useRef, useState } from 'react';
import { dispatchNotification } from '../../services/notificationEngine';
import { pushTableRowToCloud } from '../../services/equipmallCloudSync';

export const POD_STORAGE_KEY = 'eqm_v11_delivery_pods';
const GOALS_KEY = 'eqm_v10_elivret_tontine_goals';
const WALLET_KEY = 'eqm_v10_client_escrow_wallet';

export function loadDeliveryPods() {
  try {
    const raw = localStorage.getItem(POD_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

export function saveDeliveryPods(list) {
  try {
    localStorage.setItem(POD_STORAGE_KEY, JSON.stringify(list));
  } catch {}
}

export default function DeliveryPodPanel() {
  const [pods, setPods] = useState(loadDeliveryPods);
  const [orderRef, setOrderRef] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [driverName, setDriverName] = useState('Livreur EQUIPMALL Express');
  const [mtcnCode, setMtcnCode] = useState('');
  const [gps, setGps] = useState('6.1865, 1.1795');
  const [photoData, setPhotoData] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [pendingGoals, setPendingGoals] = useState([]);

  const canvasRef = useRef(null);
  const drawingRef = useRef(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(GOALS_KEY);
      if (raw) {
        const list = JSON.parse(raw);
        if (Array.isArray(list)) {
          setPendingGoals(list.filter((g) => g.paidXof >= g.totalTargetXof && g.status !== 'DELIVERED_RELEASED'));
        }
      }
    } catch {}
  }, [pods]);

  const startDraw = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawingRef.current = true;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
  };

  const draw = (e) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#130d2e';
    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  };

  const stopDraw = () => {
    drawingRef.current = false;
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const captureGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setGps(`${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`),
      () => setStatusMsg('Activez la géolocalisation sur votre téléphone.')
    );
  };

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      if (typeof r.result === 'string') setPhotoData(r.result);
    };
    r.readAsDataURL(file);
  };

  const handleValidatePod = async (e) => {
    e.preventDefault();
    if (!orderRef.trim() || !mtcnCode.trim()) {
      setStatusMsg('Saisissez la référence commande/e-Livret et le code MTCN remis par le client.');
      return;
    }

    const signatureData = canvasRef.current ? canvasRef.current.toDataURL('image/png') : '';

    // Déblocage automatique de l'e-Livret correspondant si présent
    let escrowReleased = false;
    try {
      const rawGoals = localStorage.getItem(GOALS_KEY);
      if (rawGoals) {
        const list = JSON.parse(rawGoals);
        if (Array.isArray(list)) {
          const idx = list.findIndex(
            (g) => g.id === orderRef.trim() || g.mtcnCode === mtcnCode.trim()
          );
          if (idx >= 0) {
            list[idx].status = 'DELIVERED_RELEASED';
            list[idx].deliveredAt = new Date().toISOString();
            localStorage.setItem(GOALS_KEY, JSON.stringify(list));
            escrowReleased = true;

            const rawW = localStorage.getItem(WALLET_KEY);
            if (rawW) {
              const w = JSON.parse(rawW);
              w.escrowedXof = Math.max(0, (w.escrowedXof || 0) - (list[idx].paidXof || 0));
              w.transactions = [
                {
                  id: `POD-${Date.now().toString(36).toUpperCase()}`,
                  type: 'RELEASE_POD_MTCN',
                  amountXof: list[idx].paidXof || 0,
                  label: `Déblocage séquestre POD + MTCN ${mtcnCode.trim()}`,
                  at: new Date().toISOString(),
                },
                ...(w.transactions || []),
              ];
              localStorage.setItem(WALLET_KEY, JSON.stringify(w));
            }
          }
        }
      }
    } catch {}

    const pod = {
      id: `POD-${Date.now().toString(36).toUpperCase()}`,
      orderRef: orderRef.trim(),
      customerName: customerName.trim() || 'Client EQUIPMALL',
      customerPhone: customerPhone.trim() || '+228 92 36 67 89',
      driverName: driverName.trim(),
      mtcnCode: mtcnCode.trim().toUpperCase(),
      gps,
      photoData,
      signatureData,
      escrowReleased,
      validatedAt: new Date().toISOString(),
    };

    const next = [pod, ...pods];
    setPods(next);
    saveDeliveryPods(next);

    pushTableRowToCloud('delivery_pods', {
      id: pod.id,
      order_ref: pod.orderRef,
      customer_name: pod.customerName,
      driver_name: pod.driverName,
      mtcn_code: pod.mtcnCode,
      gps_coords: pod.gps,
      escrow_released: pod.escrowReleased,
      validated_at: pod.validatedAt,
    }).catch(() => {});

    await dispatchNotification({
      category: 'pod_delivery',
      recipientPhone: pod.customerPhone,
      recipientName: pod.customerName,
      message: `EQUIPMALL POD : Livraison ${pod.orderRef} confirmée (Code MTCN ${pod.mtcnCode}, GPS ${pod.gps}). Merci pour votre confiance !`,
    });

    setOrderRef('');
    setCustomerName('');
    setMtcnCode('');
    setPhotoData('');
    clearSignature();
    setStatusMsg(
      escrowReleased
        ? `Preuve de livraison ${pod.id} validée ! Séquestre MTCN débloqué automatiquement vers le vendeur.`
        : `Preuve de livraison ${pod.id} enregistrée (Photo + Signature + GPS + MTCN).`
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div
        style={{
          background: 'linear-gradient(135deg,#0f172a,#1e3a8a,#5b21b6)',
          color: '#fff',
          borderRadius: 18,
          padding: 16,
        }}
      >
        <div style={{ fontSize: 11, fontWeight: 800, color: '#fdba74', textTransform: 'uppercase' }}>
          Logistique Terrain · Preuve de Livraison (POD) & Déblocage MTCN
        </div>
        <div style={{ fontSize: 18, fontWeight: 900, marginTop: 2 }}>
          Portail Livreur & Transitaire EQUIPMALL
        </div>
        <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 4 }}>
          Validez la remise physique (photo du colis, signature client, GPS et code MTCN) pour sécuriser la livraison et débloquer le séquestre vendeur.
        </div>
      </div>

      {statusMsg && (
        <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', borderRadius: 12, padding: 11, fontSize: 12, fontWeight: 800 }}>
          {statusMsg}
        </div>
      )}

      {pendingGoals.length > 0 && (
        <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 14, padding: 12 }}>
          <div style={{ fontSize: 12, fontWeight: 900, color: '#9a3412', marginBottom: 6 }}>
            📦 Commandes e-Livret soldées 100 % prêtes à livrer ({pendingGoals.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {pendingGoals.map((g) => (
              <div
                key={g.id}
                style={{
                  background: '#fff',
                  borderRadius: 10,
                  padding: 8,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 12,
                }}
              >
                <div>
                  <strong>{g.productTitle}</strong> ({g.id}) · {Number(g.totalTargetXof || 0).toLocaleString('fr-FR')} FCFA
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setOrderRef(g.id);
                    setMtcnCode(g.mtcnCode || '');
                  }}
                  style={{
                    background: '#ea580c',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 8,
                    padding: '6px 10px',
                    fontSize: 11,
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  Charger ce colis
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <form
        onSubmit={handleValidatePod}
        style={{
          background: '#fff',
          border: '1px solid #e2e8f0',
          borderRadius: 16,
          padding: 15,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <div style={{ fontSize: 14, fontWeight: 900, color: '#130d2e' }}>
          ✅ Valider une remise physique (POD)
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(165px,1fr))', gap: 8 }}>
          <input value={orderRef} onChange={(e) => setOrderRef(e.target.value)} placeholder="Réf. Commande / e-Livret *" style={inpStyle} />
          <input value={mtcnCode} onChange={(e) => setMtcnCode(e.target.value)} placeholder="Code MTCN remis par le client *" style={inpStyle} />
          <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Nom du réceptionnaire" style={inpStyle} />
          <input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="Téléphone WhatsApp client" style={inpStyle} />
          <input value={driverName} onChange={(e) => setDriverName(e.target.value)} placeholder="Nom du livreur / transitaire" style={inpStyle} />
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <input value={gps} onChange={(e) => setGps(e.target.value)} placeholder="Coordonnées GPS de remise" style={{ ...inpStyle, flex: 1 }} />
          <button
            type="button"
            onClick={captureGps}
            style={{ background: '#eef2ff', color: '#4338ca', border: '1px solid #c7d2fe', borderRadius: 10, padding: '9px 12px', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
          >
            📍 Capturer GPS
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: '#334155' }}>📷 Photo preuve de livraison (colis remis)</label>
          <input type="file" accept="image/*" capture="environment" onChange={handlePhoto} style={inpStyle} />
          {photoData && <img loading="lazy" decoding="async" src={photoData} alt="Preuve POD" style={{ maxHeight: 130, borderRadius: 10, objectFit: 'cover', marginTop: 4 }} />}
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <span style={{ fontSize: 11, fontWeight: 800, color: '#334155' }}>✍️ Signature du client (au doigt ou souris)</span>
            <button type="button" onClick={clearSignature} style={{ fontSize: 11, color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700 }}>
              Effacer
            </button>
          </div>
          <canvas
            ref={canvasRef}
            width={340}
            height={110}
            onMouseDown={startDraw}
            onMouseMove={draw}
            onMouseUp={stopDraw}
            onMouseLeave={stopDraw}
            onTouchStart={startDraw}
            onTouchMove={draw}
            onTouchEnd={stopDraw}
            style={{
              width: '100%',
              maxWidth: 420,
              height: 110,
              border: '1.5px dashed #94a3b8',
              borderRadius: 12,
              background: '#f8fafc',
              touchAction: 'none',
              cursor: 'crosshair',
            }}
          />
        </div>

        <button
          type="submit"
          style={{
            background: 'linear-gradient(135deg,#16a34a,#15803d)',
            color: '#fff',
            border: 'none',
            borderRadius: 12,
            padding: '12px 16px',
            fontSize: 14,
            fontWeight: 900,
            cursor: 'pointer',
          }}
        >
          📦 Confirmer Remise POD & Débloquer Séquestre MTCN
        </button>
      </form>

      {/* Historique des POD validés */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ fontSize: 13, fontWeight: 900, color: '#130d2e' }}>
          📋 Historique des Preuves de Livraison validées ({pods.length})
        </div>
        {pods.map((p) => (
          <div key={p.id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 11, fontSize: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
              <strong>{p.id} · Commande {p.orderRef}</strong>
              <span style={{ color: '#16a34a', fontWeight: 900 }}>✓ MTCN {p.mtcnCode}</span>
            </div>
            <div style={{ color: '#475569', marginTop: 3 }}>
              Client : {p.customerName} · Livreur : {p.driverName} · GPS : {p.gps}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const inpStyle = {
  border: '1px solid #cbd5e1',
  borderRadius: 10,
  padding: '9px 11px',
  fontSize: 13,
  background: '#fff',
  color: '#0f172a',
  width: '100%',
  boxSizing: 'border-box',
};
