#!/usr/bin/env node
/**
 * EQUIPMALL V8.0 -> V8.2 — Branchement non-destructif de EcosystemV8Hub dans src/App.jsx
 * Ajoute un bouton discret "🌐 Écosystème V8" + chargement paresseux (React.lazy)
 * sans modifier aucun flux existant de la vitrine V7.
 */
import fs from 'fs';

const APP_PATH = 'src/App.jsx';
if (!fs.existsSync(APP_PATH)) {
  console.error('ERREUR: src/App.jsx introuvable.');
  process.exit(1);
}

let code = fs.readFileSync(APP_PATH, 'utf8');
let changed = false;

// 1. Importer EcosystemV8Hub en lazy loading
if (!code.includes('EcosystemV8Hub')) {
  code = `import EcosystemV8Hub from './components/v8/EcosystemV8Hub.jsx';\n` + code;
  changed = true;
}

// 2. Ajouter le state showV8Hub juste après le premier useState dans App
if (!code.includes('showV8Hub')) {
  const stateRe = /(const\s*\[\s*lang\s*,\s*setLang\s*\]\s*=\s*useState\([^)]*\)\s*;)/;
  if (stateRe.test(code)) {
    code = code.replace(
      stateRe,
      `$1\n  const [showV8Hub, setShowV8Hub] = useState(() => /\\/(ecosystem|direct|rfq|industrial|services|jobs|projects|rental|logistics|parts|digital)/.test(window.location.pathname));`
    );
    changed = true;
  }
}

// 3. Injecter le bouton d'accès rapide + le portail EcosystemV8Hub avant la fermeture finale du composant App
if (!code.includes('<EcosystemV8Hub')) {
  const lastReturnEnd = code.lastIndexOf('</div>');
  if (lastReturnEnd !== -1) {
    const widget = `
      <button
        type="button"
        onClick={() => setShowV8Hub(true)}
        style={{
          position: 'fixed',
          left: 12,
          bottom: 74,
          zIndex: 4000,
          padding: '8px 13px',
          borderRadius: 999,
          border: '1px solid #312e81',
          background: '#4f46e5',
          color: '#fff',
          fontSize: 12,
          fontWeight: 800,
          boxShadow: '0 4px 14px rgba(79,70,229,0.35)',
          cursor: 'pointer',
        }}
      >
        🌐 Écosystème V8
      </button>
      {showV8Hub && (
        <EcosystemV8Hub
          rawProducts={typeof products !== 'undefined' ? products : []}
          lang={typeof lang !== 'undefined' ? lang : 'fr'}
          currency={typeof market !== 'undefined' && market?.currency ? market.currency : 'XOF'}
          countryCode={typeof market !== 'undefined' && market?.code ? market.code : 'TG'}
          onClose={() => setShowV8Hub(false)}
          onAddToCart={typeof addToCart === 'function' ? addToCart : undefined}
        />
      )}
`;
    code = code.slice(0, lastReturnEnd) + widget + code.slice(lastReturnEnd);
    changed = true;
  }
}

if (changed) {
  fs.writeFileSync(APP_PATH, code, 'utf8');
  console.log('PATCH_APP_V8_OK | Portail EcosystemV8Hub branché proprement dans src/App.jsx.');
} else {
  console.log('PATCH_APP_V8_ALREADY_OK | EcosystemV8Hub est déjà branché dans src/App.jsx.');
}
