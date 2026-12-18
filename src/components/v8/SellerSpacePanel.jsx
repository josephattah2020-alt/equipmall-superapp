import React, { useEffect, useMemo, useState } from 'react';
import {
  AUTH_EVENT,
  getSupabaseEnv,
  loadAuthUser,
  registerOrSignInUser,
  signOutUser,
} from '../../services/equipmallCloudSync';
import {
  createSellerListing,
  deleteSellerListing,
  loadSellerListings,
  loadSellerRfqs,
  OFFICIAL_DIVISIONS_15,
  OFFICIAL_MARKETPLACES_10,
  saveSellerRfqs,
  SELLER_LISTINGS_EVENT,
  updateSellerListing,
} from '../../services/sellerMarketplaceEngine';
import {
  getPlanSpec,
  loadActiveSubscription,
  loadSubscriptionInvoices,
  printSubscriptionInvoice,
} from '../../services/subscriptionBillingEngine';
import { dispatchNotification } from '../../services/notificationEngine';

const SITE_ORIGIN = 'https://equipmall-horizonxpert.netlify.app';

export default function SellerSpacePanel({ onOpenPlans, onRequireUpgrade, onOpenProduct }) {
  const [user, setUser] = useState(loadAuthUser);
  const [subTab, setSubTab] = useState('listings'); // listings | publish | rfqs | finance
  const [listings, setListings] = useState(loadSellerListings);
  const [rfqs, setRfqs] = useState(loadSellerRfqs);
  const [statusMsg, setStatusMsg] = useState('');
  const [copiedId, setCopiedId] = useState('');

  // Formulaire Auth / Inscription
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('TG');
  const [city, setCity] = useState('Lomé');
  const [nif, setNif] = useState('');
  const [password, setPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Formulaire Publication Marketplace
  const [marketplace, setMarketplace] = useState('products');
  const [division, setDivision] = useState(OFFICIAL_DIVISIONS_15[0]);
  const [sector, setSector] = useState('');
  const [title, setTitle] = useState('');
  const [priceXof, setPriceXof] = useState('');
  const [stock, setStock] = useState('5');
  const [itemCity, setItemCity] = useState('Lomé');
  const [image, setImage] = useState('/assets/marketplaces/items/preset-ind-01.jpg');
  const [description, setDescription] = useState('');
  const [terms, setTerms] = useState('');

  const activeSub = loadActiveSubscription();
  const plan = getPlanSpec(activeSub.planId);
  const invoices = loadSubscriptionInvoices();
  const sbEnv = getSupabaseEnv();

  useEffect(() => {
    const syncAuth = () => setUser(loadAuthUser());
    const syncListings = () => setListings(loadSellerListings());
    window.addEventListener(AUTH_EVENT, syncAuth);
    window.addEventListener(SELLER_LISTINGS_EVENT, syncListings);
    return () => {
      window.removeEventListener(AUTH_EVENT, syncAuth);
      window.removeEventListener(SELLER_LISTINGS_EVENT, syncListings);
    };
  }, []);

  const myListings = useMemo(() => {
    if (!user) return [];
    return listings.filter((x) => x.sellerId === user.id);
  }, [listings, user]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !email.trim()) {
      setStatusMsg('Renseignez votre nom complet, votre email et votre numéro WhatsApp/Téléphone.');
      return;
    }
    setAuthBusy(true);
    try {
      const res = await registerOrSignInUser({
        fullName,
        companyName,
        email,
        phone,
        country,
        city,
        role: 'seller',
        password,
        nif,
      });
      setUser(res.user);
      setStatusMsg(res.note);
    } finally {
      setAuthBusy(false);
    }
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!user) return;
    if (activeSub.planId === 'free') {
      setStatusMsg('Un abonnement Pro (Starter Pro, Business Gold ou Enterprise) est requis pour publier sur les marketplaces.');
      if (onOpenPlans) onOpenPlans();
      else if (onRequireUpgrade) onRequireUpgrade('verifiedBadge');
      return;
    }
    if (!title.trim()) {
      setStatusMsg('Indiquez le titre exact de votre publication.');
      return;
    }
    const res = createSellerListing({
      sellerId: user.id,
      sellerName: user.fullName,
      sellerCompany: user.companyName,
      sellerPhone: user.phone,
      marketplace,
      division,
      sector: sector.trim() || division,
      title,
      priceXof: Number(priceXof) || 0,
      stock: Number(stock) || 1,
      country: user.country,
      city: itemCity.trim() || user.city,
      image,
      description: description.trim() || `${title.trim()} — publié par ${user.companyName}.`,
      terms,
    });
    if (!res.ok) {
      setStatusMsg(res.error || 'Publication impossible.');
      if (res.needUpgrade && onOpenPlans) onOpenPlans();
      return;
    }
    setListings(loadSellerListings());
    setTitle('');
    setPriceXof('');
    setDescription('');
    setSector('');
    setSubTab('listings');
    setStatusMsg(
      `Publication synchronisée dans la marketplace & classée sous "${division}" (Boost recherche ×${plan.searchBoostMultiplier}, indexée SEO Google).`
    );
    await dispatchNotification({
      category: 'rfq_alert',
      recipientPhone: user.phone,
      recipientName: user.companyName,
      message: `EQUIPMALL : Votre annonce "${res.listing?.title}" est en ligne et synchronisée SEO (${SITE_ORIGIN}/?item=${res.listing?.id}#item-${res.listing?.id}).`,
    });
  };

  const handleAnswerRfq = async (rfq) => {
    const updated = rfqs.map((r) =>
      r.id === rfq.id ? { ...r, status: 'QUOTED', quoteAmountXof: r.quoteAmountXof || 250000 } : r
    );
    setRfqs(updated);
    saveSellerRfqs(updated);
    const ntf = await dispatchNotification({
      category: 'rfq_alert',
      recipientPhone: rfq.buyerPhone,
      recipientName: rfq.buyerName,
      message: `Bonjour ${rfq.buyerName}, ${user?.companyName || 'un fournisseur EQUIPMALL'} a répondu à votre demande RFQ "${rfq.listingTitle}".`,
    });
    setStatusMsg(`Réponse RFQ envoyée ! Notification prête (${ntf.status}).`);
  };

  const copyShareLink = (id) => {
    const url = `${SITE_ORIGIN}/?item=${encodeURIComponent(id)}#item-${encodeURIComponent(id)}`;
    try {
      navigator.clipboard?.writeText(url);
    } catch {}
    setCopiedId(id);
    setTimeout(() => setCopiedId(''), 2000);
  };

  if (!user) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div
          style={{
            background: 'linear-gradient(135deg,#130d2e,#3b0764,#5b21b6)',
            color: '#fff',
            borderRadius: 18,
            padding: 18,
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', color: '#fdba74' }}>
            Espace Vendeur & Utilisateur Marketplace · Self-Service
          </div>
          <div style={{ fontSize: 19, fontWeight: 900, marginTop: 4 }}>
            Créez votre Espace Pro pour publier sur les 10 Marketplaces
          </div>
          <div style={{ fontSize: 12, color: '#e2e8f0', marginTop: 6, lineHeight: 1.5 }}>
            Pour publier, l’inscription et un abonnement actif sont requis. Vos annonces sont classées par nomenclature officielle EQUIPMALL et synchronisées automatiquement avec la barre de recherche et Google.
          </div>
          <div style={{ marginTop: 8, fontSize: 11, color: sbEnv.configured ? '#86efac' : '#fde68a' }}>
            {sbEnv.configured
              ? '☁️ Connexion Cloud Supabase EQUIPMALL-CORE active'
              : '⚡ Mode local autonome actif (synchronisation Cloud prête dès ajout des variables Supabase)'}
          </div>
        </div>

        {statusMsg && <div style={msgBoxStyle}>{statusMsg}</div>}

        <form
          onSubmit={handleAuthSubmit}
          style={{
            background: '#fff',
            border: '1px solid #e2e8f0',
            borderRadius: 16,
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ fontSize: 15, fontWeight: 900, color: '#130d2e' }}>
            🔐 Inscription / Connexion Espace Pro
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(165px,1fr))', gap: 8 }}>
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Nom & Prénom *" style={inpStyle} />
            <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Nom Entreprise / Boutique" style={inpStyle} />
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Email professionnel *" style={inpStyle} />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Téléphone WhatsApp (+228...) *" style={inpStyle} />
            <select value={country} onChange={(e) => setCountry(e.target.value)} style={inpStyle}>
              <option value="TG">🇹🇬 Togo</option>
              <option value="BJ">🇧🇯 Bénin</option>
              <option value="ML">🇲🇱 Mali</option>
              <option value="CI">🇨🇮 Côte d’Ivoire</option>
              <option value="SN">🇸🇳 Sénégal</option>
              <option value="BF">🇧🇫 Burkina Faso</option>
              <option value="GH">🇬🇭 Ghana</option>
            </select>
            <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Ville" style={inpStyle} />
            <input value={nif} onChange={(e) => setNif(e.target.value)} placeholder="NIF / RCCM (pour badge KYB)" style={inpStyle} />
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Mot de passe (6+ car.)" style={inpStyle} />
          </div>
          <button
            type="submit"
            disabled={authBusy}
            style={{
              background: 'linear-gradient(135deg,#ea580c,#f97316)',
              color: '#fff',
              border: 'none',
              borderRadius: 12,
              padding: '12px 16px',
              fontSize: 14,
              fontWeight: 900,
              cursor: 'pointer',
            }}
          >
            {authBusy ? 'Création en cours...' : '🚀 Ouvrir mon Espace Vendeur'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* En-tête Espace Vendeur */}
      <div
        style={{
          background: 'linear-gradient(135deg,#130d2e,#3b0764,#5b21b6)',
          color: '#fff',
          borderRadius: 18,
          padding: 16,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: '#fdba74', textTransform: 'uppercase' }}>
              Mon Espace Vendeur · {user.companyName}
            </div>
            <div style={{ fontSize: 18, fontWeight: 900, marginTop: 2 }}>{user.fullName}</div>
            <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 3 }}>
              📞 {user.phone} · 📍 {user.city} ({user.country}) · KYB :{' '}
              <strong>{user.kybStatus === 'verified' ? '✓ Vérifié' : 'En attente'}</strong>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => onOpenPlans && onOpenPlans()}
              style={{
                background: 'linear-gradient(135deg,#ea580c,#f97316)',
                color: '#fff',
                border: 'none',
                borderRadius: 10,
                padding: '8px 12px',
                fontSize: 12,
                fontWeight: 900,
                cursor: 'pointer',
              }}
            >
              ⭐ Forfait : {plan.name} (×{plan.searchBoostMultiplier})
            </button>
            <button
              type="button"
              onClick={() => {
                signOutUser();
                setUser(null);
              }}
              style={{
                background: 'rgba(255,255,255,0.14)',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.25)',
                borderRadius: 10,
                padding: '8px 10px',
                fontSize: 11,
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Déconnexion
            </button>
          </div>
        </div>

        {/* KPIs Vendeur */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(120px,1fr))', gap: 8, marginTop: 12 }}>
          <div style={kpiDark}>
            <div style={{ fontSize: 10, color: '#cbd5e1' }}>Annonces actives</div>
            <div style={{ fontSize: 17, fontWeight: 900 }}>
              {myListings.length} / {plan.maxListings === -1 ? '∞' : plan.maxListings}
            </div>
          </div>
          <div style={kpiDark}>
            <div style={{ fontSize: 10, color: '#cbd5e1' }}>Boost SEO & Recherche</div>
            <div style={{ fontSize: 17, fontWeight: 900, color: '#fdba74' }}>×{plan.searchBoostMultiplier}</div>
          </div>
          <div style={kpiDark}>
            <div style={{ fontSize: 10, color: '#cbd5e1' }}>Devis RFQ reçus</div>
            <div style={{ fontSize: 17, fontWeight: 900, color: '#86efac' }}>{rfqs.length}</div>
          </div>
        </div>
      </div>

      {statusMsg && <div style={msgBoxStyle}>{statusMsg}</div>}

      {/* Sous-onglets Espace Vendeur */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {[
          ['listings', `📦 Mes Annonces (${myListings.length})`],
          ['publish', '➕ Publier dans une Marketplace'],
          ['rfqs', `📩 Devis RFQ (${rfqs.length})`],
          ['finance', `🧾 Factures OHADA (${invoices.length})`],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            style={{
              background: subTab === id ? '#5b21b6' : '#f1f5f9',
              color: subTab === id ? '#fff' : '#334155',
              border: 'none',
              borderRadius: 10,
              padding: '9px 13px',
              fontSize: 12,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 1. PUBLIER */}
      {subTab === 'publish' && (
        <form
          onSubmit={handlePublish}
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ fontSize: 15, fontWeight: 900, color: '#130d2e' }}>
              ➕ Nouvelle Publication synchronisée (Nomenclature Officielle)
            </div>
            {activeSub.planId === 'free' && (
              <button
                type="button"
                onClick={() => onOpenPlans && onOpenPlans()}
                style={{
                  background: '#fef3c7',
                  color: '#92400e',
                  border: '1px solid #fcd34d',
                  borderRadius: 999,
                  padding: '5px 10px',
                  fontSize: 11,
                  fontWeight: 900,
                  cursor: 'pointer',
                }}
              >
                🔒 Abonnement Pro requis pour publier → Choisir un forfait
              </button>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 8 }}>
            <label style={lblStyle}>
              Marketplace cible *
              <select value={marketplace} onChange={(e) => setMarketplace(e.target.value)} style={inpStyle}>
                {OFFICIAL_MARKETPLACES_10.map((m) => (
                  <option key={m.id} value={m.id}>{m.label}</option>
                ))}
              </select>
            </label>
            <label style={lblStyle}>
              Division Nomenclature Officielle *
              <select value={division} onChange={(e) => setDivision(e.target.value)} style={inpStyle}>
                {OFFICIAL_DIVISIONS_15.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </label>
            <label style={lblStyle}>
              Sous-secteur / Famille
              <input value={sector} onChange={(e) => setSector(e.target.value)} placeholder="Ex : Groupes électrogènes 20 kVA" style={inpStyle} />
            </label>
            <label style={lblStyle}>
              Titre exact de l’annonce *
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex : Groupe électrogène Perkins 20 kVA insonorisé" style={inpStyle} />
            </label>
            <label style={lblStyle}>
              Prix unitaire (FCFA · 0 = Sur devis)
              <input type="number" value={priceXof} onChange={(e) => setPriceXof(e.target.value)} placeholder="Ex : 450000" style={inpStyle} />
            </label>
            <label style={lblStyle}>
              Stock disponible
              <input type="number" value={stock} onChange={(e) => setStock(e.target.value)} placeholder="5" style={inpStyle} />
            </label>
            <label style={lblStyle}>
              Ville de disponibilité
              <input value={itemCity} onChange={(e) => setItemCity(e.target.value)} placeholder="Lomé" style={inpStyle} />
            </label>
            <label style={lblStyle}>
              Photo réelle du produit / prestation
              <input type="file" accept="image/*" onChange={handlePhotoUpload} style={inpStyle} />
            </label>
          </div>

          <input value={image} onChange={(e) => setImage(e.target.value)} placeholder="Ou URL directe de la photo" style={inpStyle} />
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="Description technique détaillée (capacité, modèle, garantie, conditions...)" style={inpStyle} />
          <input value={terms} onChange={(e) => setTerms(e.target.value)} placeholder="Conditions / Caution / Garantie (optionnel)" style={inpStyle} />

          <button
            type="submit"
            style={{
              background: activeSub.planId === 'free' ? '#64748b' : 'linear-gradient(135deg,#3b0764,#5b21b6)',
              color: '#fff',
              border: 'none',
              borderRadius: 12,
              padding: '12px 16px',
              fontSize: 14,
              fontWeight: 900,
              cursor: 'pointer',
            }}
          >
            {activeSub.planId === 'free'
              ? '🔒 S’abonner pour publier & synchroniser SEO'
              : '✅ Publier & Synchroniser avec EQUIPMALL + Moteurs de recherche'}
          </button>
        </form>
      )}

      {/* 2. MES ANNONCES */}
      {subTab === 'listings' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {myListings.length === 0 ? (
            <div style={{ background: '#f8fafc', border: '1px dashed #cbd5e1', borderRadius: 14, padding: 20, textAlign: 'center', fontSize: 13, color: '#475569' }}>
              Vous n’avez encore aucune annonce publiée. Cliquez sur <strong>➕ Publier dans une Marketplace</strong> pour commencer.
            </div>
          ) : (
            myListings.map((item) => (
              <div
                key={item.id}
                style={{
                  background: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: 14,
                  padding: 12,
                  display: 'flex',
                  gap: 12,
                  flexWrap: 'wrap',
                  alignItems: 'center',
                }}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  style={{ width: 76, height: 76, objectFit: 'cover', borderRadius: 10, border: '1px solid #e2e8f0' }}
                />
                <div style={{ flex: 1, minWidth: 180 }}>
                  <div style={{ fontSize: 14, fontWeight: 900, color: '#130d2e' }}>{item.title}</div>
                  <div style={{ fontSize: 11, color: '#5b21b6', fontWeight: 700 }}>
                    {item.marketplace} · {item.division}
                  </div>
                  <div style={{ fontSize: 12, color: '#334155', marginTop: 3 }}>
                    <strong>{item.priceXof > 0 ? `${item.priceXof.toLocaleString('fr-FR')} FCFA` : 'Sur devis'}</strong> · Stock : {item.stock} · Boost ×{item.visibilityBoost} · Statut :{' '}
                    <span style={{ color: item.status === 'published' ? '#16a34a' : '#d97706', fontWeight: 800 }}>
                      {item.status === 'published' ? 'Synchronisé LIVE & SEO' : item.status}
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => copyShareLink(item.id)}
                    style={smallBtn('#eef2ff', '#4338ca')}
                  >
                    {copiedId === item.id ? '✅ Copié' : '🔗 Lien'}
                  </button>
                  {onOpenProduct && (
                    <button
                      type="button"
                      onClick={() => onOpenProduct(item.id)}
                      style={smallBtn('#f5f3ff', '#5b21b6')}
                    >
                      👁️ Voir
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      updateSellerListing(item.id, { status: item.status === 'published' ? 'paused' : 'published' });
                      setListings(loadSellerListings());
                    }}
                    style={smallBtn('#fef3c7', '#92400e')}
                  >
                    {item.status === 'published' ? '⏸️ Pause' : '▶️ Activer'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteSellerListing(item.id);
                      setListings(loadSellerListings());
                    }}
                    style={smallBtn('#fee2e2', '#b91c1c')}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 3. DEVIS RFQ */}
      {subTab === 'rfqs' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {rfqs.map((r) => (
            <div key={r.id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 13 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <div style={{ fontSize: 14, fontWeight: 900, color: '#130d2e' }}>{r.listingTitle}</div>
                <span style={{ fontSize: 11, fontWeight: 900, color: r.status === 'QUOTED' ? '#16a34a' : '#ea580c' }}>
                  {r.status === 'QUOTED' ? '✓ Coté' : '🔔 Nouveau RFQ'}
                </span>
              </div>
              <div style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>
                Acheteur : <strong>{r.buyerName}</strong> ({r.buyerPhone}) · Qté : {r.quantity}
              </div>
              <div style={{ fontSize: 12, color: '#334155', marginTop: 4 }}>{r.message}</div>
              <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => handleAnswerRfq(r)}
                  style={smallBtn('#16a34a', '#fff')}
                >
                  💬 Envoyer Proforma / Notifier WhatsApp
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. FACTURES OHADA */}
      {subTab === 'finance' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {invoices.length === 0 ? (
            <div style={{ background: '#f8fafc', borderRadius: 12, padding: 16, fontSize: 12, color: '#475569' }}>
              Aucune facture d’abonnement OHADA générée pour le moment.
            </div>
          ) : (
            invoices.map((inv) => (
              <div
                key={inv.invoiceNumber}
                style={{
                  background: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: 12,
                  padding: 12,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ fontSize: 13, fontWeight: 900, color: '#130d2e' }}>
                    {inv.invoiceNumber} · {inv.planName}
                  </div>
                  <div style={{ fontSize: 11, color: '#475569' }}>
                    {inv.amountXof.toLocaleString('fr-FR')} FCFA · {inv.paymentMethod} · {inv.status}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => printSubscriptionInvoice(inv)}
                  style={smallBtn('#eef2ff', '#4338ca')}
                >
                  🖨️ Facture OHADA
                </button>
              </div>
            ))
          )}
        </div>
      )}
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

const lblStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  fontSize: 11,
  fontWeight: 800,
  color: '#334155',
};

const kpiDark = {
  background: 'rgba(255,255,255,0.1)',
  borderRadius: 12,
  padding: '8px 10px',
};

const msgBoxStyle = {
  background: '#ecfdf5',
  border: '1px solid #a7f3d0',
  color: '#065f46',
  borderRadius: 12,
  padding: '10px 12px',
  fontSize: 12,
  fontWeight: 700,
};

const smallBtn = (bg, color) => ({
  background: bg,
  color,
  border: 'none',
  borderRadius: 9,
  padding: '7px 11px',
  fontSize: 11,
  fontWeight: 800,
  cursor: 'pointer',
});
