import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
type Language = 'en' | 'ar';
const translations = {
  en: {
    appTitle: "Cabinet Planner Pro",
    appSubTitle: "Precision workshop cutting lists & distribution",
    print: "Print",
    export: "Export Project",
    siteDimensions: "Site Dimensions",
    wallSpan: "Wall Span (cm)",
    maxCabinet: "Max Cabinet",
    totalHeight: "Total Height",
    required: "Required",
    maxWidthError: "Max width cannot exceed total wall span.",
    carcassConfig: "Carcass Config",
    enableToeKick: "Enable Toe-kick",
    plinthHeight: "Plinth Height (cm)",
    internalBottom: "Internal Bottom Panel",
    includeBack: "Include Back Panel",
    doorsInternal: "Doors & Internal",
    shelvesPerUnit: "Shelves per Unit",
    forceSingle: "Force Single Doors",
    defaultDoorRule: "Default: Double doors for >60cm",
    units: "Units",
    span: "Span",
    area: "Area",
    estSheets: "Est. Sheets",
    wasteFactor: "8x4 Sheets (+15% waste)",
    invalidConfig: "Invalid Configuration",
    invalidDesc: "Please adjust the wall length and cabinet widths to generate a valid plan.",
    projectPlan: "Project Plan",
    masterCutList: "Master Cut List",
    cabinet: "Cabinet",
    width: "Width (cm)",
    doors: "Doors",
    doorSize: "Door Size (cm)",
    unitHash: "Unit #",
    front: "Front",
    partsBreakdown: "Parts Breakdown",
    partName: "Part Name",
    qty: "Qty",
    sizeLW: "Size (L x W)",
    partIdentifier: "Part Identifier",
    lengthCm: "Length (cm)",
    widthCm: "Width (cm)",
    areaCm2: "Area (cm²)",
    totalCompositeArea: "Total Composite Surface Area",
    csvSummary: "PROJECT SUMMARY",
    csvWallLength: "Wall Length",
    csvTotalCabinets: "Total Cabinets",
    csvTotalArea: "Total Material Area",
    csvGenerated: "Generated",
    csvPlanHeader: "CABINET PLAN",
    csvMasterHeader: "MASTER CUTTING LIST",
    sidepanel: "Side Panel",
    toekicksidefiller: "Toe-kick Side Filler",
    bottompanel: "Bottom Panel",
    topsupportrail: "Top Support Rail",
    backpanel3mm: "Back Panel (3mm)",
    internalshelf: "Internal Shelf",
    frontdoor: "Front Door",
    toastCopySuccess: "Detailed CSV data copied to clipboard",
    toastDownload: "Downloading project CSV...",
  },
  ar: {
    appTitle: "مخطط خزائن محترف",
    appSubTitle: "قوائم قص وتوزيع دقيقة للورش",
    print: "طباعة",
    export: "تصد��ر المشروع",
    siteDimensions: "أبعاد الموقع",
    wallSpan: "طول الجدار (سم)",
    maxCabinet: "أقصى عرض للخزانة",
    totalHeight: "ال��رتفاع الكلي",
    required: "مطلوب",
    maxWidthError: "أقصى عرض لا يمكن أن يتجاوز طول الجدار.",
    carcassConfig: "تكوين الهيكل",
    enableToeKick: "تفعيل الوزرة (Toe-kick)",
    plinthHeight: "ارتفاع الوزرة (سم)",
    internalBottom: "لوحة قاعدة داخلية",
    includeBack: "تضمين لوحة خلفية",
    doorsInternal: "الأبواب والرفوف",
    shelvesPerUnit: "أرفف لكل وحدة",
    forceSingle: "فرض أبواب مفردة",
    defaultDoorRule: "افترا��ي: أبواب مزدوجة لأكبر من 60 سم",
    units: "الو��دات",
    span: "الطول الإجمالي",
    area: "المساحة",
    estSheets: "الألواح المقدرة",
    wasteFactor: "ألواح 8x4 (بنسبة هدر 15%+)",
    invalidConfig: "تكوين غير صالح",
    invalidDesc: "يرج�� تعديل طول الجدار وعرض الخزانات لإنشاء مخطط صالح.",
    projectPlan: "مخطط المشروع",
    masterCutList: "قائمة القص الرئيس��ة",
    cabinet: "الخزانة",
    width: "العرض (سم)",
    doors: "الأبواب",
    doorSize: "مقاس الباب (سم)",
    unitHash: "وحدة رقم ",
    front: "أمامي",
    partsBreakdown: "تفاصيل الأجزاء",
    partName: "اسم الجزء",
    qty: "الكمية",
    sizeLW: "المقاس (طول × عرض)",
    partIdentifier: "معرف الجزء",
    lengthCm: "الطول (سم)",
    widthCm: "العرض (سم)",
    areaCm2: "المساحة (سم²)",
    totalCompositeArea: "إجمالي مساحة السطح المركبة",
    csvSummary: "ملخص المشروع",
    csvWallLength: "طول الجدار",
    csvTotalCabinets: "إجمالي الخزانات",
    csvTotalArea: "إجمالي مساحة المواد",
    csvGenerated: "تم الإنشاء ��ي",
    csvPlanHeader: "مخطط الخزانات",
    csvMasterHeader: "قائمة القص الرئيسية",
    sidepanel: "لوحة جانبية",
    toekicksidefiller: "حشوة جانبية للوزرة",
    bottompanel: "لوحة القاعدة",
    topsupportrail: "سكة دعم علوية",
    backpanel3mm: "لوحة خلفية (3 ملم)",
    internalshelf: "رف داخلي",
    frontdoor: "باب أمامي",
    toastCopySuccess: "تم نسخ بيانات المشروع إلى الحافظة",
    toastDownload: "جاري تحميل ملف المشروع...",
  }
};
type TranslationKey = keyof typeof translations.en;
interface I18nContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: TranslationKey, params?: Record<string, any>) => string;
  isRtl: boolean;
}
const I18nContext = createContext<I18nContextType | undefined>(undefined);
export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem('app-lang') as Language;
    if (saved && (saved === 'en' || saved === 'ar')) return saved;
    return navigator.language.startsWith('ar') ? 'ar' : 'en';
  });
  const setLang = (newLang: Language) => {
    setLangState(newLang);
    localStorage.setItem('app-lang', newLang);
  };
  useEffect(() => {
    document.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);
  const t = (key: TranslationKey, params?: Record<string, any>) => {
    let str = (translations[lang] as any)[key] || (translations.en as any)[key] || key;
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        str = str.replace(`#{${k}}`, String(v));
      });
    }
    return str;
  };
  const isRtl = lang === 'ar';
  return (
    <I18nContext.Provider value={{ lang, setLang, t, isRtl }}>
      {children}
    </I18nContext.Provider>
  );
}
/* eslint-disable react-refresh/only-export-components */
export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) throw new Error("useI18n must be used within I18nProvider");
  return context;
}