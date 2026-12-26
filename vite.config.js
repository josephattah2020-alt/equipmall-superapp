import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom') || id.includes('node_modules/scheduler')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'vendor-icons';
          }
          if (id.includes('worldCountriesV8')) {
            return 'data-countries';
          }
          if (id.includes('marketplacePresetsEngine')) {
            return 'data-presets';
          }
          if (id.includes('euleEngine') || id.includes('v8I18n') || id.includes('universalDomTranslator')) {
            return 'engine-i18n';
          }
          if (id.includes('industrialCloudEngine') || id.includes('transversalEngine')) {
            return 'engine-core';
          }
        },
      },
    },
  },
});
