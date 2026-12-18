const T={
  fr:['MARQUES OFFICIELLES & PAIEMENTS AFRIQUE','Divisions · Secteurs · Catégories','Tout','offres','INSTITUTIONS FINANCIÈRES & PROJETS','Explorer →','SERVICES AVANCÉS','Précommandes','Retours','Froid, Solaire, BTP & Industrie — 10 Pays'],
  en:['OFFICIAL BRANDS & AFRICA PAYMENTS','Divisions · Sectors · Categories','All','offers','FINANCIAL INSTITUTIONS & PROJECTS','Explore →','ADVANCED SERVICES','Pre-orders','Returns','Cooling, Solar, Construction & Industry — 10 Countries'],
  es:['MARCAS OFICIALES Y PAGOS ÁFRICA','Divisiones · Sectores · Categorías','Todo','ofertas','INSTITUCIONES FINANCIERAS','Explorar →','SERVICIOS AVANZADOS','Reservas','Devoluciones','Frío, Solar, Construcción e Industria'],
  pt:['MARCAS OFICIAIS & PAGAMENTOS','Divisões · Setores · Categorias','Tudo','ofertas','INSTITUIÇÕES FINANCEIRAS','Explorar →','SERVIÇOS AVANÇADOS','Pré-vendas','Devoluções','Frio, Solar, Construção e Indústria'],
  ar:['العلامات الرسمية والمدفوعات','الأقسام · القطاعات · الفئات','الكل','عروض','المؤسسات المالية والمشاريع','استكشف ←','خدمات متقدمة','طلبات مسبقة','إرجاع','التبريد والطاقة الشمسية والبناء'],
  de:['OFFIZIELLE MARKEN & ZAHLUNGEN','Bereiche · Sektoren · Kategorien','Alle','Angebote','FINANZINSTITUTE & PROJEKTE','Entdecken →','ERWEITERTE DIENSTE','Vorbestellungen','Rückgaben','Kälte, Solar, Bau & Industrie'],
  tr:['RESMİ MARKALAR & ÖDEMELER','Bölümler · Sektörler · Kategoriler','Tümü','teklif','FİNANS KURUMLARI & PROJELER','Keşfet →','GELİŞMİŞ HİZMETLER','Ön Sipariş','İade','Soğutma, Güneş, İnşaat'],
  zh:['官方品牌与非洲支付','部门 · 行业 · 分类','全部','优惠','金融机构与项目','探索 →','高级服务','预订','退货','制冷、太阳能、建筑与工业'],
  hi:['आधिकारिक ब्रांड और भुगतान','प्रभाग · क्षेत्र · श्रेणियाँ','सभी','ऑफ़र','वित्तीय संस्थान','खोजें →','उन्नत सेवाएँ','प्री-ऑर्डर','रिटर्न','कूलिंग, सोलर और निर्माण'],
  ru:['ОФИЦИАЛЬНЫЕ БРЕНДЫ И ПЛАТЕЖИ','Отделы · Секторы · Категории','Все','предложения','ФИНАНСОВЫЕ ИНСТИТУТЫ','Обзор →','РАСШИРЕННЫЕ СЕРВИСЫ','Предзаказ','Возврат','Холод, Солнце, Строительство'],
  ja:['公式ブランド＆決済','部門・分野・カテゴリー','すべて','件','金融機関・プロジェクト','探索 →','高度サービス','予約注文','返品','冷凍・太陽光・建設・産業'],
  he:['מותגים רשמיים ותשלומים','חטיבות · מגזרים · קטגוריות','הכל','הצעות','מוסדות פיננסיים','גלה ←','שירותים מתקדמים','הזמנה מוקדמת','החזרות','קירור, סולארי ובנייה']
};
export const tr=(lang,i)=>(T[(lang||'fr').slice(0,2)]||T.en)[i]||T.fr[i];
