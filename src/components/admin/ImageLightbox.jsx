import React, { useState, useEffect } from 'react';

export default function ImageLightbox({ src, title = 'Aperçu média', subtitle = '', onClose }) {
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    setZoom(1);
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
      if (e.key === '+' || e.key === '=') setZoom((z) => Math.min(3, +(z + 0.35).toFixed(2)));
      if (e.key === '-') setZoom((z) => Math.max(0.5, +(z - 0.35).toFixed(2)));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [src, onClose]);

  if (!src) return null;

  return (
    <div className="eqm-lightbox-bg" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          padding: '12px 16px',
          background: 'rgba(15, 23, 42, 0.95)',
          borderBottom: '1px solid rgba(148,163,184,.2)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          color: '#fff',
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 800 }}>{title}</div>
          {subtitle && <div style={{ fontSize: 11, color: '#94a3b8' }}>{subtitle}</div>}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            className="eqm-btn"
            onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.35).toFixed(2)))}
          >
            − Zoom
          </button>
          <span style={{ fontSize: 12, fontWeight: 800, minWidth: 46, textAlign: 'center' }}>
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            className="eqm-btn"
            onClick={() => setZoom((z) => Math.min(3, +(z + 0.35).toFixed(2)))}
          >
            + Zoom
          </button>
          <button type="button" className="eqm-btn" onClick={() => setZoom(1)}>
            100%
          </button>
          <a
            href={src}
            target="_blank"
            rel="noreferrer"
            className="eqm-btn"
            style={{ textDecoration: 'none' }}
          >
            ↗ Ouvrir
          </a>
          <button type="button" className="eqm-btn eqm-btn-danger" onClick={onClose}>
            ✕ Fermer
          </button>
        </div>
      </div>

      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          flex: 1,
          overflow: 'auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 20,
        }}
      >
        <img
          src={src}
          alt={title}
          onClick={() => setZoom((z) => (z < 2 ? +(z + 0.5).toFixed(2) : 1))}
          style={{
            maxWidth: zoom === 1 ? '92vw' : 'none',
            maxHeight: zoom === 1 ? '78vh' : 'none',
            transform: `scale(${zoom})`,
            transformOrigin: 'center center',
            transition: 'transform 0.15s ease',
            borderRadius: 12,
            background: '#fff',
            boxShadow: '0 20px 60px rgba(0,0,0,.6)',
            cursor: zoom < 2 ? 'zoom-in' : 'zoom-out',
          }}
        />
      </div>
    </div>
  );
}
