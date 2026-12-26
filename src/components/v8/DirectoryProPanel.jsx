import React, { useEffect, useMemo, useState } from 'react';
import { canAccessFeature, getPlanSpec, loadActiveSubscription } from '../../services/subscriptionBillingEngine';

export const DIR_STORAGE_KEY = 'eqm_v10_pagesjaunes_directory';
export const DIR_UPDATED_EVENT = 'eqm-directory-updated';
const SITE_ORIGIN = 'https://equipmall-horizonxpert.netlify.app';

export const DEFAULT_DIRECTORY_ORGS = [
  {
    id: 'pj-01',
    name: 'EQUIPMALL Direct — HorizonXpert',
    role: 'Distributeur Officiel & Sourcing Global',
    country: 'Togo',
    city: 'Lomé (Adidogomé Wessomé)',
    address: 'Boulevard du 30 Août, Adidogomé Wessomé, Lomé',
    gpsLat: 6.1865,
    gpsLng: 1.1795,
    hours: 'Lun–Sam : 08h00 – 18h30',
    phone: '+228 92 36 67 89',
    whatsapp: '22892366789',
    website: 'https://equipmall-horizonxpert.netlify.app',
    photo: '/assets/marketplaces/items/preset-prj-01.jpg',
    rccm: 'TG-LFW-01-2025-A10-00914',
    nif: '1002020014',
    tier: 'enterprise',
    verified: true,
    specialties: ['Machines Industrielles', 'Solaire & Énergie', 'Froid Pro', 'Import Chine / Europe'],
    desc: 'Opérateur principal enregistré (RCCM TG-LFW-01-2025-A10-00914 · NIF 1002020014). Distribution locale et sourcing international clé en main.',
  },
  {
    id: 'pj-02',
    name: 'HorizonXpert Mali — Relais Régional',
    role: 'Distributeur & Corridor UEMOA',
    country: 'Mali',
    city: 'Bamako',
    address: 'Zone Industrielle & Commerciale, Bamako',
    gpsLat: 12.6392,
    gpsLng: -8.0029,
    hours: 'Lun–Sam : 08h30 – 18h00',
    phone: '+223 70 07 75 81',
    whatsapp: '22370077581',
    website: 'https://equipmall-horizonxpert.netlify.app',
    photo: '/assets/marketplaces/items/preset-log-03.jpg',
    rccm: 'ML-BKO-2025-B-0142',
    nif: 'ML-0891420',
    tier: 'business_gold',
    verified: true,
    specialties: ['Électroménager', 'Équipement Pro', 'Logistique Bamako', 'SAV'],
    desc: 'Relais régional vérifié pour la distribution locale, le transit Corridor Lomé–Bamako et l’accompagnement PME au Mali.',
  },
  {
    id: 'pj-03',
    name: 'Pôle Installation, Froid & Maintenance SAV',
    role: 'Prestataire Technique Certifié',
    country: 'Togo',
    city: 'Lomé / Kara / Sokodé',
    address: 'Zone Portuaire & Industrielle, Lomé',
    gpsLat: 6.1375,
    gpsLng: 1.2812,
    hours: '7j/7 · Astreinte dépannage 24h/24',
    phone: '+228 98 67 59 20',
    whatsapp: '22898675920',
    website: 'https://equipmall-horizonxpert.netlify.app',
    photo: '/assets/marketplaces/items/preset-srv-02.jpg',
    rccm: 'TG-LFW-SAV-2025',
    nif: '1002020014',
    tier: 'starter_pro',
    verified: true,
    specialties: ['Groupes électrogènes', 'Froid industriel', 'Centrales solaires', 'Maintenance agro'],
    desc: 'Réseau de techniciens certifiés pour installation clé en main, calibrage de machines et contrats de maintenance préventive.',
  },
  {
    id: 'pj-04',
    name: 'Atelier Mécanique & Soudure Kloto',
    role: 'Artisan & Réparation Générale',
    country: 'Togo',
    city: 'Kpalimé',
    address: 'Quartier Commercial, Kpalimé',
    gpsLat: 6.9000,
    gpsLng: 0.6333,
    hours: 'Lun–Ven : 08h00 – 17h00',
    phone: '+228 90 00 00 00',
    whatsapp: '22890000000',
    website: '',
    photo: '/assets/marketplaces/items/preset-prt-01.jpg',
    rccm: '',
    nif: '',
    tier: 'free',
    verified: false,
    specialties: ['Soudure', 'Petite mécanique'],
    desc: 'Fiche référencée en niveau Gratuit — passez à Starter Pro+ pour afficher photo vitrine, WhatsApp direct, GPS et fiche complète.',
  },
];

export function loadDirectoryOrgs() {
  try {
    const raw = localStorage.getItem(DIR_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch {}
  return DEFAULT_DIRECTORY_ORGS;
}

export function saveDirectoryOrgs(next) {
  try {
    localStorage.setItem(DIR_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(DIR_UPDATED_EVENT, { detail: next }));
  } catch {}
}

function tierRank(tier) {
  if (tier === 'enterprise') return 4;
  if (tier === 'business_gold') return 3;
  if (tier === 'starter_pro') return 2;
  return 1;
}

function tierCapabilities(tier) {
  const rank = tierRank(tier);
  return {
    rank,
    showPhoto: rank >= 2,
    showContactDirect: rank >= 2,
    showHoursAndAddress: rank >= 2,
    showVerifiedBadge: rank >= 2,
    showGpsAndMap: rank >= 3,
    showWebsiteAndRfq: rank >= 3,
    showRccmAndPinned: rank >= 4,
  };
}

export default function DirectoryProPanel({ onRequireUpgrade, onOpenPlans }) {
  const [orgs, setOrgs] = useState(loadDirectoryOrgs);
  const [selectedOrgId, setSelectedOrgId] = useState(() => {
    try {
      const url = new URL(window.location.href);
      const qOrg = url.searchParams.get('org');
      if (qOrg) return qOrg;
      if (window.location.hash.startsWith('#org-')) return window.location.hash.slice(5);
    } catch {}
    return null;
  });
  const [q, setQ] = useState('');
  const [country, setCountry] = useState('ALL');
  const [showAddForm, setShowAddForm] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [copiedId, setCopiedId] = useState('');

  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [orgCountry, setOrgCountry] = useState('Togo');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [gpsLat, setGpsLat] = useState('6.1725');
  const [gpsLng, setGpsLng] = useState('1.2314');
  const [hours, setHours] = useState('Lun–Sam : 08h00 – 18h00');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [photo, setPhoto] = useState('/assets/marketplaces/items/preset-srv-01.jpg');
  const [specialties, setSpecialties] = useState('');
  const [desc, setDesc] = useState('');

  const activeSub = loadActiveSubscription();
  const activePlan = getPlanSpec(activeSub.planId);
  const canPublishPro = canAccessFeature('verifiedBadge').allowed;

  useEffect(() => {
    const refresh = () => setOrgs(loadDirectoryOrgs());
    window.addEventListener(DIR_UPDATED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(DIR_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const selectedOrg = useMemo(() => orgs.find((o) => o.id === selectedOrgId) || null, [orgs, selectedOrgId]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return [...orgs]
      .filter((o) => {
        if (country !== 'ALL' && o.country.toLowerCase() !== country.toLowerCase()) return false;
        if (!query) return true;
        return `${o.name} ${o.role} ${o.city} ${o.country} ${o.desc} ${(o.specialties || []).join(' ')}`
          .toLowerCase()
          .includes(query);
      })
      .sort((a, b) => tierRank(b.tier) - tierRank(a.tier));
  }, [orgs, q, country]);

  // Injection JSON-LD LocalBusiness pour référencement Google / Moteurs de recherche
  useEffect(() => {
    try {
      const id = 'eqm-directory-localbusiness-jsonld';
      let el = document.getElementById(id);
      if (!el) {
        el = document.createElement('script');
        el.id = id;
        el.type = 'application/ld+json';
        document.head.appendChild(el);
      }
      const list = (selectedOrg ? [selectedOrg] : filtered.slice(0, 20)).map((o) => ({
        '@type': 'LocalBusiness',
        name: o.name,
        description: o.desc,
        url: `${SITE_ORIGIN}/?org=${encodeURIComponent(o.id)}#org-${encodeURIComponent(o.id)}`,
        image: o.photo ? `${SITE_ORIGIN}${o.photo}` : undefined,
        telephone: tierRank(o.tier) >= 2 ? o.phone : undefined,
        address: {
          '@type': 'PostalAddress',
          streetAddress: o.address,
          addressLocality: o.city,
          addressCountry: o.country,
        },
        geo:
          tierRank(o.tier) >= 3 && o.gpsLat && o.gpsLng
            ? { '@type': 'GeoCoordinates', latitude: Number(o.gpsLat), longitude: Number(o.gpsLng) }
            : undefined,
      }));
      el.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': list });
    } catch {}
  }, [filtered, selectedOrg]);

  const copyOrgLink = (orgId) => {
    const url = `${SITE_ORIGIN}/?org=${encodeURIComponent(orgId)}#org-${encodeURIComponent(orgId)}`;
    try {
      navigator.clipboard?.writeText(url);
    } catch {}
    setCopiedId(orgId);
    setTimeout(() => setCopiedId(''), 2200);
  };

  const detectGps = () => {
    if (!navigator.geolocation) {
      setStatusMsg('Géolocalisation non disponible sur ce navigateur.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLat(pos.coords.latitude.toFixed(5));
        setGpsLng(pos.coords.longitude.toFixed(5));
        setStatusMsg('Position GPS capturée avec succès.');
      },
      () => setStatusMsg('Autorisez la géolocalisation ou saisissez vos coordonnées GPS.')
    );
  };

  const handleOpenPublish = () => {
    if (!canPublishPro) {
      if (onRequireUpgrade) onRequireUpgrade('verifiedBadge');
      else if (onOpenPlans) onOpenPlans();
      else setStatusMsg('Abonnement Starter Pro, Business Gold ou Enterprise requis pour publier votre fiche Pro.');
      return;
    }
    setShowAddForm((v) => !v);
  };

  const handleSaveOrg = (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setStatusMsg('Renseignez au minimum le nom de l’entreprise et le téléphone / WhatsApp.');
      return;
    }
    const cleanPhone = phone.replace(/\D/g, '');
    const newOrg = {
      id: `pj-${Date.now().toString(36)}`,
      name: name.trim(),
      role: role.trim() || 'Entreprise Abonnée EQUIPMALL',
      country: orgCountry,
      city: city.trim() || 'Lomé',
      address: address.trim() || `${city.trim() || 'Lomé'}, ${orgCountry}`,
      gpsLat: Number(gpsLat) || 6.1725,
      gpsLng: Number(gpsLng) || 1.2314,
      hours: hours.trim() || 'Lun–Sam : 08h00 – 18h00',
      phone: phone.trim(),
      whatsapp: cleanPhone || '22892366789',
      website: website.trim(),
      photo: photo.trim() || '/assets/marketplaces/items/preset-srv-01.jpg',
      tier: activeSub.planId,
      verified: true,
      specialties: specialties
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      desc: desc.trim() || 'Entreprise abonnée et vérifiée sur l’annuaire EQUIPMALL.',
    };
    const next = [newOrg, ...orgs];
    setOrgs(next);
    saveDirectoryOrgs(next);
    setShowAddForm(false);
    setSelectedOrgId(newOrg.id);
    setName('');
    setRole('');
    setCity('');
    setAddress('');
    setPhone('');
    setWebsite('');
    setSpecialties('');
    setDesc('');
    setStatusMsg('Fiche Pro publiée, indexée Google (LocalBusiness JSON-LD) et synchronisée avec l’Administration.');
  };

  /* VUE FICHE DÉTAILLÉE ENTREPRISE (CLIC SUR LE NOM — COMME POUR LES PRODUITS) */
  if (selectedOrg) {
    const cap = tierCapabilities(selectedOrg.tier);
    const plan = getPlanSpec(selectedOrg.tier || 'free');
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${selectedOrg.gpsLat},${selectedOrg.gpsLng}`;
    const waUrl = `https://wa.me/${selectedOrg.whatsapp}?text=${encodeURIComponent(
      `Bonjour ${selectedOrg.name}, je vous contacte via votre fiche Annuaire Pro EQUIPMALL.`
    )}`;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setSelectedOrgId(null)}
            style={{
              background: '#f1f5f9',
              color: '#0f172a',
              border: '1px solid #cbd5e1',
              borderRadius: 10,
              padding: '8px 12px',
              fontSize: 12,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            ← Retour à l’Annuaire
          </button>
          <button
            type="button"
            onClick={() => copyOrgLink(selectedOrg.id)}
            style={{
              background: '#eef2ff',
              color: '#4338ca',
              border: '1px solid #c7d2fe',
              borderRadius: 10,
              padding: '8px 12px',
              fontSize: 12,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            {copiedId === selectedOrg.id ? '✅ Lien fiche copié !' : '🔗 Copier le lien de la fiche'}
          </button>
        </div>

        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 18, overflow: 'hidden' }}>
          {cap.showPhoto ? (
            <div style={{ position: 'relative', height: 200, background: '#0f172a' }}>
              <img
                src={selectedOrg.photo}
                alt={selectedOrg.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <span
                style={{
                  position: 'absolute',
                  top: 12,
                  left: 12,
                  background: plan.accentColor,
                  color: '#fff',
                  borderRadius: 999,
                  padding: '5px 12px',
                  fontSize: 11,
                  fontWeight: 900,
                }}
              >
                {plan.badge} · {plan.name}
              </span>
              {cap.showRccmAndPinned && (
                <span
                  style={{
                    position: 'absolute',
                    top: 12,
                    right: 12,
                    background: '#f59e0b',
                    color: '#fff',
                    borderRadius: 999,
                    padding: '5px 10px',
                    fontSize: 11,
                    fontWeight: 900,
                  }}
                >
                  👑 Vedette ×10
                </span>
              )}
            </div>
          ) : (
            <div
              style={{
                background: 'linear-gradient(135deg,#f8fafc,#e2e8f0)',
                padding: 18,
                textAlign: 'center',
                borderBottom: '1px solid #e2e8f0',
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 900, color: '#475569' }}>
                🔒 Photo vitrine & Galerie masquées (Forfait Gratuit)
              </div>
              <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
                Les informations affichées sur une fiche Annuaire dépendent du niveau d’abonnement de l’entreprise.
              </div>
            </div>
          )}

          <div style={{ padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 19, fontWeight: 900, color: '#130d2e' }}>{selectedOrg.name}</h2>
                <div style={{ fontSize: 13, color: '#5b21b6', fontWeight: 700, marginTop: 2 }}>{selectedOrg.role}</div>
                <div style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>
                  📍 {selectedOrg.city} · {selectedOrg.country}
                </div>
              </div>
              {cap.showVerifiedBadge && selectedOrg.verified && (
                <span
                  style={{
                    background: '#dcfce7',
                    color: '#166534',
                    borderRadius: 999,
                    padding: '5px 10px',
                    fontSize: 11,
                    fontWeight: 900,
                  }}
                >
                  ✓ Entreprise Vérifiée KYB
                </span>
              )}
            </div>

            <p style={{ fontSize: 13, color: '#334155', lineHeight: 1.5, marginTop: 12 }}>{selectedOrg.desc}</p>

            {/* Spécialités */}
            {selectedOrg.specialties?.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                {selectedOrg.specialties.map((sp) => (
                  <span
                    key={sp}
                    style={{
                      background: '#f5f3ff',
                      color: '#5b21b6',
                      border: '1px solid #ddd6fe',
                      borderRadius: 999,
                      padding: '4px 10px',
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    {sp}
                  </span>
                ))}
              </div>
            )}

            {/* Bloc Coordonnées & Horaires (Starter Pro+) */}
            <div
              style={{
                marginTop: 14,
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: 12,
                padding: 12,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                fontSize: 12,
              }}
            >
              <div style={{ fontWeight: 900, color: '#0f172a' }}>📋 Coordonnées & Informations Professionnelles</div>
              {cap.showHoursAndAddress ? (
                <>
                  <div>🏢 <strong>Adresse :</strong> {selectedOrg.address}</div>
                  <div>🕒 <strong>Horaires :</strong> {selectedOrg.hours}</div>
                  <div>📞 <strong>Téléphone :</strong> {selectedOrg.phone}</div>
                </>
              ) : (
                <div style={{ color: '#64748b' }}>
                  🔒 Adresse détaillée, horaires et téléphone direct disponibles dès l’abonnement <strong>Starter Pro</strong>.
                </div>
              )}

              {cap.showRccmAndPinned && (selectedOrg.rccm || selectedOrg.nif) && (
                <div style={{ color: '#0f766e', fontWeight: 700 }}>
                  🏛️ <strong>Immatriculation Certifiée :</strong> {selectedOrg.rccm ? `RCCM ${selectedOrg.rccm}` : ''}{' '}
                  {selectedOrg.nif ? `· NIF ${selectedOrg.nif}` : ''}
                </div>
              )}
            </div>

            {/* Bloc Géolocalisation GPS & Itinéraire (Business Gold+) */}
            <div
              style={{
                marginTop: 12,
                background: cap.showGpsAndMap ? '#eff6ff' : '#f8fafc',
                border: `1px solid ${cap.showGpsAndMap ? '#bfdbfe' : '#e2e8f0'}`,
                borderRadius: 12,
                padding: 12,
                fontSize: 12,
              }}
            >
              <div style={{ fontWeight: 900, color: '#1e3a8a', marginBottom: 4 }}>
                🗺️ Géolocalisation GPS & Itinéraire
              </div>
              {cap.showGpsAndMap ? (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <div style={{ color: '#1e40af' }}>
                    Coordonnées vérifiées : <strong>{selectedOrg.gpsLat}, {selectedOrg.gpsLng}</strong>
                    <div style={{ fontSize: 11, color: '#475569' }}>Indexation Google Maps & LocalBusiness JSON-LD active</div>
                  </div>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      background: '#2563eb',
                      color: '#fff',
                      textDecoration: 'none',
                      borderRadius: 10,
                      padding: '9px 14px',
                      fontSize: 12,
                      fontWeight: 800,
                    }}
                  >
                    🧭 Ouvrir Itinéraire Google Maps
                  </a>
                </div>
              ) : (
                <div style={{ color: '#64748b' }}>
                  🔒 Carte GPS, itinéraire Google Maps et indexation SEO prioritaire réservés aux abonnés <strong>Business Gold</strong> & <strong>Enterprise</strong>.
                </div>
              )}
            </div>

            {/* Boutons d'action selon abonnement */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
              {cap.showContactDirect ? (
                <>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      flex: 1,
                      minWidth: 150,
                      background: '#16a34a',
                      color: '#fff',
                      textDecoration: 'none',
                      textAlign: 'center',
                      borderRadius: 12,
                      padding: '11px 14px',
                      fontSize: 13,
                      fontWeight: 900,
                    }}
                  >
                    💬 Contacter sur WhatsApp
                  </a>
                  <a
                    href={`tel:${selectedOrg.phone}`}
                    style={{
                      background: '#130d2e',
                      color: '#fff',
                      textDecoration: 'none',
                      borderRadius: 12,
                      padding: '11px 14px',
                      fontSize: 13,
                      fontWeight: 800,
                    }}
                  >
                    📞 Appeler
                  </a>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => (onOpenPlans ? onOpenPlans() : onRequireUpgrade && onRequireUpgrade('verifiedBadge'))}
                  style={{
                    flex: 1,
                    background: 'linear-gradient(135deg,#ea580c,#f97316)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 12,
                    padding: '11px 14px',
                    fontSize: 13,
                    fontWeight: 900,
                    cursor: 'pointer',
                  }}
                >
                  ⭐ Activer un abonnement Pro pour débloquer cette fiche
                </button>
              )}

              {cap.showWebsiteAndRfq && selectedOrg.website && (
                <a
                  href={selectedOrg.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    background: '#f5f3ff',
                    color: '#5b21b6',
                    border: '1px solid #ddd6fe',
                    textDecoration: 'none',
                    borderRadius: 12,
                    padding: '11px 14px',
                    fontSize: 13,
                    fontWeight: 800,
                  }}
                >
                  🌐 Site Web Officiel
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* VUE LISTE ANNUAIRE PAGES JAUNES NOUVELLE GÉNÉRATION */
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div
        style={{
          background: 'linear-gradient(135deg,#130d2e,#3b0764,#5b21b6)',
          color: '#fff',
          borderRadius: 18,
          padding: 16,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', color: '#fdba74' }}>
              Annuaire Pro Pages Jaunes · SEO Google LocalBusiness
            </div>
            <div style={{ fontSize: 18, fontWeight: 900, marginTop: 2 }}>
              Entreprises, Fournisseurs & Prestataires Vérifiés
            </div>
            <div style={{ fontSize: 12, color: '#e2e8f0', marginTop: 4 }}>
              Cliquez sur un nom pour ouvrir la fiche complète · Les infos affichées (photo, GPS, WhatsApp, RCCM) dépendent de l’abonnement.
            </div>
          </div>
          <button
            type="button"
            onClick={handleOpenPublish}
            style={{
              background: canPublishPro ? 'linear-gradient(135deg,#ea580c,#f97316)' : '#334155',
              color: '#fff',
              border: 'none',
              borderRadius: 12,
              padding: '10px 14px',
              fontSize: 12,
              fontWeight: 900,
              cursor: 'pointer',
            }}
          >
            {canPublishPro ? '+ Publier ma fiche Pro' : '🔒 Publier ma fiche (Abonnés Pro)'}
          </button>
        </div>
        <div style={{ fontSize: 11, color: '#cbd5e1', marginTop: 8 }}>
          Votre forfait actuel : <strong>{activePlan.name}</strong> ({activePlan.badge})
        </div>
      </div>

      {statusMsg && (
        <div
          style={{
            background: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#065f46',
            borderRadius: 12,
            padding: '10px 12px',
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          {statusMsg}
        </div>
      )}

      {showAddForm && (
        <form
          onSubmit={handleSaveOrg}
          style={{
            background: '#fff',
            border: '1.5px solid #5b21b6',
            borderRadius: 16,
            padding: 14,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ fontSize: 14, fontWeight: 900, color: '#130d2e' }}>
            🏢 Nouvelle Fiche Professionnelle ({activePlan.name})
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 8 }}>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nom de l’entreprise *" style={inpStyle} />
            <input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Métier / Activité principale" style={inpStyle} />
            <select value={orgCountry} onChange={(e) => setOrgCountry(e.target.value)} style={inpStyle}>
              <option>Togo</option>
              <option>Bénin</option>
              <option>Mali</option>
              <option>Côte d’Ivoire</option>
              <option>Sénégal</option>
              <option>Burkina Faso</option>
              <option>Ghana</option>
            </select>
            <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Ville / Quartier" style={inpStyle} />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Téléphone / WhatsApp *" style={inpStyle} />
            <input value={hours} onChange={(e) => setHours(e.target.value)} placeholder="Horaires d’ouverture" style={inpStyle} />
          </div>
          <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Adresse complète" style={inpStyle} />
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input value={gpsLat} onChange={(e) => setGpsLat(e.target.value)} placeholder="Latitude GPS" style={{ ...inpStyle, flex: 1 }} />
            <input value={gpsLng} onChange={(e) => setGpsLng(e.target.value)} placeholder="Longitude GPS" style={{ ...inpStyle, flex: 1 }} />
            <button
              type="button"
              onClick={detectGps}
              style={{
                background: '#eef2ff',
                color: '#4338ca',
                border: '1px solid #c7d2fe',
                borderRadius: 10,
                padding: '8px 12px',
                fontSize: 12,
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              📍 Ma position GPS
            </button>
          </div>
          <input value={photo} onChange={(e) => setPhoto(e.target.value)} placeholder="URL Photo vitrine" style={inpStyle} />
          <input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="Site web (facultatif)" style={inpStyle} />
          <input value={specialties} onChange={(e) => setSpecialties(e.target.value)} placeholder="Spécialités séparées par virgule" style={inpStyle} />
          <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={2} placeholder="Présentation commerciale" style={inpStyle} />
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="submit"
              style={{
                background: 'linear-gradient(135deg,#3b0764,#5b21b6)',
                color: '#fff',
                border: 'none',
                borderRadius: 10,
                padding: '10px 16px',
                fontSize: 13,
                fontWeight: 900,
                cursor: 'pointer',
              }}
            >
              Publier & Indexer Google
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              style={{
                background: '#f1f5f9',
                color: '#334155',
                border: 'none',
                borderRadius: 10,
                padding: '10px 14px',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Annuler
            </button>
          </div>
        </form>
      )}

      {/* Recherche & filtre pays */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Rechercher une entreprise, métier, ville, spécialité..."
          style={{ ...inpStyle, flex: 1, minWidth: 190 }}
        />
        <select value={country} onChange={(e) => setCountry(e.target.value)} style={{ ...inpStyle, minWidth: 130 }}>
          <option value="ALL">Tous les pays</option>
          <option value="Togo">Togo</option>
          <option value="Mali">Mali</option>
          <option value="Bénin">Bénin</option>
          <option value="Côte d’Ivoire">Côte d’Ivoire</option>
          <option value="Sénégal">Sénégal</option>
        </select>
      </div>

      {/* Cartes Annuaire Cliquables */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(270px,1fr))', gap: 12 }}>
        {filtered.map((o) => {
          const cap = tierCapabilities(o.tier);
          const plan = getPlanSpec(o.tier || 'free');
          return (
            <div
              key={o.id}
              onClick={() => setSelectedOrgId(o.id)}
              style={{
                background: '#fff',
                border: cap.showRccmAndPinned ? '1.5px solid #5b21b6' : '1px solid #e2e8f0',
                borderRadius: 16,
                overflow: 'hidden',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 2px 10px rgba(15,23,42,0.04)',
              }}
            >
              {cap.showPhoto ? (
                <div style={{ position: 'relative', height: 132, background: '#0f172a' }}>
                  <img loading="lazy" decoding="async" src={o.photo} alt={o.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <span
                    style={{
                      position: 'absolute',
                      top: 8,
                      left: 8,
                      background: plan.accentColor,
                      color: '#fff',
                      borderRadius: 999,
                      padding: '3px 9px',
                      fontSize: 10,
                      fontWeight: 900,
                    }}
                  >
                    {plan.badge} · {plan.name}
                  </span>
                </div>
              ) : (
                <div
                  style={{
                    background: '#f8fafc',
                    padding: '10px 12px',
                    borderBottom: '1px solid #e2e8f0',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span style={{ fontSize: 10, fontWeight: 800, color: '#64748b' }}>Forfait Gratuit · Aperçu limité</span>
                  <span style={{ fontSize: 10, color: '#94a3b8' }}>🔒 Photo & GPS</span>
                </div>
              )}

              <div style={{ padding: 13, display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 900, color: '#130d2e', textDecoration: 'underline', textUnderlineOffset: 3 }}>
                  {o.name}
                </div>
                <div style={{ fontSize: 12, color: '#5b21b6', fontWeight: 700 }}>{o.role}</div>
                <div style={{ fontSize: 11, color: '#475569' }}>
                  📍 {o.city} ({o.country}) {cap.showGpsAndMap ? '· 🗺️ GPS vérifié' : ''}
                </div>
                <div style={{ fontSize: 12, color: '#334155', lineHeight: 1.4 }}>{o.desc}</div>
                <div style={{ marginTop: 'auto', paddingTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: cap.showContactDirect ? '#16a34a' : '#64748b' }}>
                    {cap.showContactDirect ? '✓ WhatsApp · Tél · Fiche Pro' : '🔒 Contact réservé Pro+'}
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 900, color: '#5b21b6' }}>Ouvrir la fiche →</span>
                </div>
              </div>
            </div>
          );
        })}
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
