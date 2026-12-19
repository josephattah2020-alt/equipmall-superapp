import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    cssCodeSplit: true,
    sourcemap: false,
    chunkSizeWarningLimit: 650,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react-dom') || id.includes('/react/') || id.includes('scheduler')) {
              return 'vendor-react';
            }
            if (id.includes('lucide-react')) {
              return 'vendor-icons';
            }
            if (id.includes('@supabase')) {
              return 'vendor-supabase';
            }
            return 'vendor-misc';
          }
          if (
            id.includes('/components/Admin') ||
            id.includes('/components/admin/')
          ) {
            return 'chunk-admin-suite';
          }
          if (
            id.includes('DirectoryProPanel') ||
            id.includes('ELivretAndTontinePanel') ||
            id.includes('SubscriptionBillingHub') ||
            id.includes('SellerSpacePanel') ||
            id.includes('DeliveryPodPanel') ||
            id.includes('EquipmallEarnHub') ||
            id.includes('IndustrialB2BHub') ||
            id.includes('RfqAndLoiCenter') ||
            id.includes('CrossBorderAndLifecyclePanel') ||
            id.includes('AccountCentersHub') ||
            id.includes('TransversalHubPanel') ||
            id.includes('AlibabaTradeMessenger') ||
            id.includes('AiSmartSourcingModal') ||
            id.includes('SocialSyndicationModal')
          ) {
            return 'chunk-v8-modules';
          }
        },
      },
    },
  },
});
