# Guide gratuit — Campagnes, Google Shopping & alternatives WooCommerce sur Cloudflare

## Pourquoi ne pas installer WordPress / WooCommerce directement dans Cloudflare Workers ?
WordPress et WooCommerce fonctionnent sur **PHP + MySQL**. Tes applications actuelles (**EQUIPMALL**, **HORIZONXPERT**, **NENYO**) tournent en **React / Vite** sur **Cloudflare Workers** — beaucoup plus rapides et sans serveur PHP à sécuriser.

La bonne méthode : intégrer directement les **fonctions d'acquisition gratuites** équivalentes (flux Google Shopping, catalogue Meta/WhatsApp, liens UTM, SEO/GEO) dans ton code existant.

## 1. Déployer le pack V12.20 depuis Termux
```bash
cd ~/equipmall-v7
unzip -o ~/storage/downloads/EQUIPMALL_V12_20_GROWTH_MERCHANT_PACK.zip -d .
npm run build && git add -A && git commit -m "feat(v12.20): outils gratuits UTM, flux Google Shopping XML et Meta Catalog CSV" && git push origin main
```

## 2. Outils gratuits à activer ensuite (sans carte bancaire obligatoire)
1. **Google Search Console** : ajouter la propriété `equipmall-superapp.phattah6.workers.dev` (puis ton domaine propre), soumettre `/sitemap.xml`.
2. **Cloudflare Web Analytics** : activer en 1 clic dans ton tableau de bord Cloudflare (gratuit, respectueux de la vie privée, zéro cookie banner).
3. **Google Merchant Center (Fiches gratuites / Free Listings)** : créer le compte, valider le domaine, puis uploader le flux `google-shopping-feed.xml` généré via `generateGoogleShoppingXml(catalogV8)` (uniquement les produits avec prix vérifié).
4. **Meta Commerce Manager & WhatsApp Business Catalog** : importer le CSV produit par `generateMetaCatalogCsv(catalogV8)`.
5. **Campagnes WhatsApp / Facebook / TikTok** : générer chaque lien avec `buildCampaignUrl({ source, campaign, countryCode, brand })` pour savoir exactement quel canal apporte des commandes.
