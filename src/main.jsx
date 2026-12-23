import { trackLiveEvent } from './services/liveAnalyticsTracker.ts';
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
import './styles/v15AdaptiveCommerce.css';
import './styles/adminV15_6Fix.css';
createRoot(document.getElementById('root')).render(<App />);

if (typeof window !== 'undefined' && 'serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  });
}

try { trackLiveEvent({ event_type: 'page_view' }); } catch {}
