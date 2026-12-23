import React, { useEffect, useState } from 'react';

export default function NetworkStatusBannerV15() {
  const [online, setOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [reconnected, setReconnected] = useState(false);

  useEffect(() => {
    const onOffline = () => {
      setOnline(false);
      setReconnected(false);
    };
    const onOnline = () => {
      setOnline(true);
      setReconnected(true);
      setTimeout(() => setReconnected(false), 4500);
    };
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  if (online && !reconnected) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 700,
        padding: '7px 12px',
        background: online ? '#047857' : '#9a3412',
        color: '#ffffff',
        fontSize: 12,
        fontWeight: 700,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        textAlign: 'center',
      }}
    >
      {online ? (
        <span>✅ Connexion rétablie — les stocks et prix en direct sont à jour.</span>
      ) : (
        <>
          <span>⚠️ Mode hors connexion — vérifiez votre réseau pour consulter la disponibilité et les prix en temps réel.</span>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              padding: '3px 9px',
              borderRadius: 999,
              border: '1px solid rgba(255,255,255,0.45)',
              background: 'rgba(255,255,255,0.16)',
              color: '#fff',
              fontSize: 11,
              fontWeight: 800,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            Réessayer
          </button>
        </>
      )}
    </div>
  );
}
