import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'en' | 'ar';

interface LanguageContextType {
  language: Language;
  isRTL: boolean;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Brand & General
    app_name: 'AgriMind-AI',
    tagline: 'Intelligent Agricultural Ecosystem & Supply Chain Intelligence',
    hero_title: 'Connecting Farms to Factories with AI & Data Science',
    hero_subtitle: 'The intelligent SaaS platform that bridges agricultural producers directly with industrial manufacturing, powered by deterministic smart matching, data analytics, and yield forecasting.',
    get_started: 'Get Started',
    explore_platform: 'Explore Platform',
    sign_in: 'Sign In',
    sign_up: 'Create Account',
    logout: 'Log Out',
    demo_role_login: 'Quick Demo Access',
    demo_note: 'Instant test sign-in with pre-configured role perspectives:',

    // Roles
    farmer: 'Farmer',
    factory: 'Factory',
    admin: 'Administrator',
    analyst: 'Data Analyst',
    role_farmer_desc: 'Manage crops, receive factory orders & track price trends',
    role_factory_desc: 'Procure raw materials, discover certified farmers & automate supply',
    role_admin_desc: 'Oversee users, listings, AI operations & platform audit logs',
    role_analyst_desc: 'Deep-dive datasets, build charts & interrogate AI models',

    // Navigation
    nav_landing: 'Home',
    nav_farmer: 'Farmer Hub',
    nav_factory: 'Factory Portal',
    nav_matching: 'AI Smart Matching',
    nav_studio: 'AI Data Studio',
    nav_intelligence: 'Agri AI Intelligence',
    nav_orders: 'Orders & Logistics',
    nav_analytics: 'Platform Analytics',
    nav_admin: 'Admin Center',

    // Common
    crop: 'Crop',
    quantity: 'Quantity (Tons)',
    price: 'Price ($/Ton)',
    quality_grade: 'Quality Grade',
    status: 'Status',
    location: 'Location',
    actions: 'Actions',
    search: 'Search...',
    filter: 'Filter',
    export_report: 'Export Report',
    view_details: 'View Details',
    close: 'Close',
    save: 'Save',
    cancel: 'Cancel',
    loading: 'Processing...',
    active: 'Active',
    verified: 'Verified',
    match_score: 'Match Score',
    overall_score: 'Overall AI Score',
    reasons: 'Recommendation Factors',
    order_now: 'Place Purchase Order',
    in_transit: 'In Transit',
    delivered: 'Delivered',
    escrowed: 'Escrow Secured',
    distance: 'Distance',
    transit_distance: 'Transit Distance',

    // Studio & AI
    studio_title: 'AI Data Analysis Studio',
    studio_subtitle: 'Upload agricultural datasets (CSV, XLSX, JSON, PDF) for automated profiling, instant charts, and conversational AI questioning.',
    upload_dataset: 'Upload Dataset',
    drag_drop_text: 'Drag & drop your dataset file here, or click to browse',
    supported_formats: 'Supports CSV, XLSX, XLS, JSON, and PDF files up to 25MB',
    chat_with_data: 'Chat With Your Dataset',
    chat_placeholder: 'Ask a question (e.g. Which crop is most profitable? Show outliers in price)...',
    data_health_score: 'Data Quality Health',
    completeness: 'Completeness',
    duplicates_detected: 'Duplicate Records',
    outliers_detected: 'Outliers Detected',
    dimensions: 'Dimensions',
    clean_data_btn: 'Auto-Clean Dataset',
    download_cleaned: 'Download Cleaned Data',
    custom_chart_builder: 'Custom Chart Visualizer',
    select_chart_type: 'Chart Type',
    x_axis: 'X-Axis',
    y_axis: 'Y-Axis',
    aggregation: 'Aggregation',

    // Intelligence
    price_prediction_title: 'Crop Price Forecasting',
    yield_forecasting_title: 'Yield & Production Estimator',
    demand_forecasting_title: 'Factory Demand Projections',
    smart_irrigation_title: 'Smart Irrigation Advisor',
    supplier_evaluation_title: 'Supplier Performance Scorecard',
    market_intelligence_title: 'Agricultural Market Intelligence'
  },
  ar: {
    // Brand & General
    app_name: 'أجري مايند AI',
    tagline: 'المنظومة الزراعية الذكية وذكاء سلاسل الإمداد والتصنيع',
    hero_title: 'ربط المزارع بالمصانع عبر الذكاء الاصطناعي وتحليل البيانات',
    hero_subtitle: 'المنصة السحابية المتقدمة لربط المنتجين الزراعيين مباشرة بمصانع الأغذية والتصنيع الزراعي، مدعومة بمحرك مطابقة ذكي، وتحليلات بيانات متقدمة، ونماذج تنبؤ بالأسعار والمحاصيل.',
    get_started: 'ابدأ الآن',
    explore_platform: 'استكشف المنصة',
    sign_in: 'تسجيل الدخول',
    sign_up: 'إنشاء حساب جديد',
    logout: 'تسجيل الخروج',
    demo_role_login: 'دخول تجريبي سريع',
    demo_note: 'اختبر المنصة فوراً من منظور أي من الأدوار الأربعة:',

    // Roles
    farmer: 'مزارع / منتج',
    factory: 'مصنع / مشتري',
    admin: 'مدير المنصة',
    analyst: 'محلل بيانات زراعية',
    role_farmer_desc: 'إدارة المحاصيل، استلام طلبات الشراء من المصانع ومتابعة مؤشرات الأسعار',
    role_factory_desc: 'شراء المواد الخام الزراعية، اكتشاف الموردين المعتمدين وتأمين التوريد',
    role_admin_desc: 'إدارة المستخدمين والمحاصيل والتحقق من العمليات وسجلات النظام',
    role_analyst_desc: 'تحليل مجموعات البيانات الزراعية، توليد الرسوم البيانية ومحاورة الذكاء الاصطناعي',

    // Navigation
    nav_landing: 'الرئيسية',
    nav_farmer: 'بوابة المزارع',
    nav_factory: 'بوابة المصانع',
    nav_matching: 'المطابقة الذكية',
    nav_studio: 'استوديو تحليل البيانات',
    nav_intelligence: 'الذكاء الاصطناعي الزراعي',
    nav_orders: 'الطلبات واللوجستيات',
    nav_analytics: 'تحليلات المنصة',
    nav_admin: 'لوحة التحكم الإدارية',

    // Common
    crop: 'المحصول',
    quantity: 'الكمية (بالطن)',
    price: 'السعر (دولار/طن)',
    quality_grade: 'درجة الجودة',
    status: 'الحالة',
    location: 'الموقع الجغرافي',
    actions: 'الإجراءات',
    search: 'بحث...',
    filter: 'تصفية',
    export_report: 'تصدير التقرير',
    view_details: 'عرض التفاصيل',
    close: 'إغلاق',
    save: 'حفظ',
    cancel: 'إلغاء',
    loading: 'جاري التحميل...',
    active: 'نشط',
    verified: 'موثق ومعتمد',
    match_score: 'نسبة التوافق',
    overall_score: 'تقييم الذكاء الاصطناعي',
    reasons: 'أسباب ومبررات التوصية',
    order_now: 'إنشاء أمر توريد',
    in_transit: 'قيد الشحن',
    delivered: 'تم التسليم',
    escrowed: 'مضمون بحساب الضمان',
    distance: 'المسافة',
    transit_distance: 'مسافة النقل',

    // Studio & AI
    studio_title: 'استوديو تحليل البيانات بالذكاء الاصطناعي',
    studio_subtitle: 'ارفع ملفات البيانات (CSV, Excel, JSON, PDF) للحصول على كشف فوري لجودة البيانات، ورسوم بيانية تلقائية، ومحاورة بياناتك باللغة الطبيعية.',
    upload_dataset: 'رفع مجموعة بيانات',
    drag_drop_text: 'اسحب وأفلت ملف البيانات هنا، أو اضغط للتصفح',
    supported_formats: 'يدعم ملفات CSV و XLSX و XLS و JSON و PDF حتى حجم 25 ميجابايت',
    chat_with_data: 'اسأل الذكاء الاصطناعي عن بياناتك',
    chat_placeholder: 'اطرح سؤالاً (مثال: ما هو المحصول الأكثر ربحية؟ هل توجد قيم شاذة في الأسعار؟)...',
    data_health_score: 'مؤشر صحة وجودة البيانات',
    completeness: 'اكتمال السجلات',
    duplicates_detected: 'سجلات مكررة',
    outliers_detected: 'قيم شاذة ومستبعدة',
    dimensions: 'أبعاد البيانات',
    clean_data_btn: 'تنظيف البيانات آلياً',
    download_cleaned: 'تحميل البيانات المنظفة',
    custom_chart_builder: 'بناء المخططات البيانية المخصصة',
    select_chart_type: 'نوع المخطط',
    x_axis: 'المحور الأفقي (X)',
    y_axis: 'المحور الرأسي (Y)',
    aggregation: 'طريقة التجميع',

    // Intelligence
    price_prediction_title: 'التنبؤ بأسعار المحاصيل المستقبلية',
    yield_forecasting_title: 'توقع إنتاجية الحصاد والمحاصيل',
    demand_forecasting_title: 'توقعات طلب المصانع السنوي',
    smart_irrigation_title: 'المستشار الذكي للري وترشيد المياه',
    supplier_evaluation_title: 'بطاقة تقييم أداء الموردين والمزارع',
    market_intelligence_title: 'ذكاء السوق والتوازن بين العرض والطلب'
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem('agrimind_lang') as Language) || 'en';
  });

  const isRTL = language === 'ar';

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('agrimind_lang', lang);
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  };

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'ar' : 'en');
  };

  useEffect(() => {
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language, isRTL]);

  const t = (key: string): string => {
    return translations[language][key] || translations['en'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, isRTL, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
};
