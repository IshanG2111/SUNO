import { getUiText } from './translations';
import type {
  CivicCategory,
  CorroborationSignal,
  DetectedLanguage,
  ReportStatus,
  ResolutionVerificationState,
  UiLanguageCode,
  UrgencyLevel,
} from '../types/suno';

export const CATEGORY_META: Record<
  CivicCategory,
  {
    id: CivicCategory;
    domainLabel: string;
    label: { en: string; hi: string };
    shortLabel: { en: string; hi: string };
    hindiWord: string;
    colorHex: string;
    bgTintClass: string;
    textTintClass: string;
    borderClass: string;
  }
> = {
  pothole: {
    id: 'pothole',
    domainLabel: 'Roads & Potholes',
    label: { en: 'Roads & potholes', hi: 'सड़क और गड्ढे' },
    shortLabel: { en: 'Roads', hi: 'सड़क' },
    hindiWord: 'pothole',
    colorHex: '#DF5F16',
    bgTintClass: 'bg-[#FDECE1] dark:bg-[#3B2214]',
    textTintClass: 'text-[#A53C06] dark:text-[#F99D69]',
    borderClass: 'border-[#DF5F16]/35',
  },
  garbage: {
    id: 'garbage',
    domainLabel: 'Garbage & Waste',
    label: { en: 'Garbage & waste', hi: 'कचरा और गंदगी' },
    shortLabel: { en: 'Waste', hi: 'कचरा' },
    hindiWord: 'kachre ki samasya',
    colorHex: '#C87A14',
    bgTintClass: 'bg-amber-50 dark:bg-amber-950/50',
    textTintClass: 'text-amber-900 dark:text-amber-200',
    borderClass: 'border-[#D68A18]/40',
  },
  blocked_drain: {
    id: 'blocked_drain',
    domainLabel: 'Drainage & Sewage',
    label: { en: 'Drainage & sewage', hi: 'नाली और जलभराव' },
    shortLabel: { en: 'Drainage', hi: 'नाली' },
    hindiWord: 'jaam naali',
    colorHex: '#1F6F50',
    bgTintClass: 'bg-emerald-50 dark:bg-emerald-950/50',
    textTintClass: 'text-emerald-900 dark:text-emerald-200',
    borderClass: 'border-emerald-300 dark:border-emerald-800/70',
  },
  water_leak: {
    id: 'water_leak',
    domainLabel: 'Water Leaks',
    label: { en: 'Water leaks', hi: 'पानी का रिसाव' },
    shortLabel: { en: 'Water', hi: 'पानी' },
    hindiWord: 'paani leak',
    colorHex: '#256E7D',
    bgTintClass: 'bg-teal-50 dark:bg-teal-950/50',
    textTintClass: 'text-teal-900 dark:text-teal-200',
    borderClass: 'border-teal-300 dark:border-teal-800/70',
  },
  streetlight: {
    id: 'streetlight',
    domainLabel: 'Streetlights & Electricity',
    label: { en: 'Streetlights & electricity', hi: 'स्ट्रीट लाइट और बिजली' },
    shortLabel: { en: 'Electricity', hi: 'बिजली' },
    hindiWord: 'kharab streetlight',
    colorHex: '#3B4D6B',
    bgTintClass: 'bg-slate-100 dark:bg-slate-800/70',
    textTintClass: 'text-slate-800 dark:text-slate-200',
    borderClass: 'border-slate-300 dark:border-slate-700',
  },
  footpath: {
    id: 'footpath',
    domainLabel: 'Footpaths & Infra',
    label: { en: 'Footpaths & infrastructure', hi: 'फुटपाथ और ढांचा' },
    shortLabel: { en: 'Footpaths', hi: 'फुटपाथ' },
    hindiWord: 'toota footpath',
    colorHex: '#8C6248',
    bgTintClass: 'bg-stone-100 dark:bg-stone-800/70',
    textTintClass: 'text-stone-800 dark:text-stone-200',
    borderClass: 'border-stone-300 dark:border-stone-700',
  },
  public_hazard: {
    id: 'public_hazard',
    domainLabel: 'Public Hazards',
    label: { en: 'Public hazards', hi: 'सार्वजनिक खतरा' },
    shortLabel: { en: 'Hazards', hi: 'खतरा' },
    hindiWord: 'khatarnaak jagah',
    colorHex: '#B84722',
    bgTintClass: 'bg-red-50 dark:bg-red-950/50',
    textTintClass: 'text-red-900 dark:text-red-200',
    borderClass: 'border-red-300 dark:border-red-800/70',
  },
  other: {
    id: 'other',
    domainLabel: 'Other Civic',
    label: { en: 'Other civic problems', hi: 'अन्य समस्या' },
    shortLabel: { en: 'Other', hi: 'अन्य' },
    hindiWord: 'civic problem',
    colorHex: '#70766F',
    bgTintClass: 'bg-stone-100 dark:bg-stone-800/70',
    textTintClass: 'text-stone-800 dark:text-stone-200',
    borderClass: 'border-stone-300 dark:border-stone-700',
  },
};

const CATEGORY_TRANSLATIONS: Partial<
  Record<UiLanguageCode, Record<CivicCategory, { short: string; full: string }>>
> = {
  bn: {
    pothole: { short: 'রাস্তা', full: 'রাস্তা ও গর্ত' },
    garbage: { short: 'আবর্জনা', full: 'আবর্জনা ও পরিচ্ছন্নতা' },
    blocked_drain: { short: 'নর্দমা', full: 'নর্দমা ও জলজমা' },
    water_leak: { short: 'জল', full: 'জলের লিক' },
    streetlight: { short: 'বিদ্যুৎ', full: 'স্ট্রিটলাইট ও বিদ্যুৎ' },
    footpath: { short: 'ফুটপাথ', full: 'ফুটপাথ ও পরিকাঠামো' },
    public_hazard: { short: 'বিপদ', full: 'জননিরাপত্তা বিপদ' },
    other: { short: 'অন্যান্য', full: 'অন্যান্য সমস্যা' },
  },
  mr: {
    pothole: { short: 'रस्ते', full: 'रस्ते आणि खड्डे' },
    garbage: { short: 'कचरा', full: 'कचरा आणि स्वच्छता' },
    blocked_drain: { short: 'गटार', full: 'तुंबलेले गटार आणि पाणी' },
    water_leak: { short: 'पाणी', full: 'पाणी गळती' },
    streetlight: { short: 'वीज', full: 'पथदिवे आणि वीज' },
    footpath: { short: 'फुटपाथ', full: 'फुटपाथ आणि सुविधा' },
    public_hazard: { short: 'धोका', full: 'सार्वजनिक धोका' },
    other: { short: 'इतर', full: 'इतर नागरी समस्या' },
  },
  ta: {
    pothole: { short: 'சாலை', full: 'சாலை மற்றும் குழிகள்' },
    garbage: { short: 'குப்பை', full: 'குப்பை மற்றும் தூய்மை' },
    blocked_drain: { short: 'வடிகால்', full: 'அடைபட்ட வடிகால்' },
    water_leak: { short: 'நீர்', full: 'குடிநீர் கசிவு' },
    streetlight: { short: 'மின்சாரம்', full: 'தெருவிளக்கு மற்றும் மின்சாரம்' },
    footpath: { short: 'நடைபாதை', full: 'நடைபாதை மற்றும் கட்டமைப்பு' },
    public_hazard: { short: 'ஆபத்து', full: 'பொது ஆபத்து' },
    other: { short: 'மற்றவை', full: 'பிற பிரச்சனைகள்' },
  },
  te: {
    pothole: { short: 'రోడ్లు', full: 'రోడ్లు మరియు గుంతలు' },
    garbage: { short: 'చెత్త', full: 'చెత్త మరియు శుభ్రత' },
    blocked_drain: { short: 'డ్రైనేజీ', full: 'డ్రైనేజీ మరియు నీటి నిల్వ' },
    water_leak: { short: 'నీరు', full: 'నీటి లీకేజీ' },
    streetlight: { short: 'విద్యుత్', full: 'వీధిలైట్లు మరియు విద్యుత్' },
    footpath: { short: 'ఫుట్‌పాత్', full: 'ఫుట్‌పాత్ మరియు మౌలిక సదుపాయాలు' },
    public_hazard: { short: 'ప్రమాదం', full: 'ప్రజా భద్రతా ప్రమాదం' },
    other: { short: 'ఇతర', full: 'ఇతర సమస్యలు' },
  },
  kn: {
    pothole: { short: 'ರಸ್ತೆ', full: 'ರಸ್ತೆ ಮತ್ತು ಗುಂಡಿಗಳು' },
    garbage: { short: 'ಕಸ', full: 'ಕಸ ಮತ್ತು ಸ್ವಚ್ಛತೆ' },
    blocked_drain: { short: 'ಚರಂಡಿ', full: 'ಚರಂಡಿ ಮತ್ತು ನೀರು ನಿಲ್ಲುವಿಕೆ' },
    water_leak: { short: 'ನೀರು', full: 'ನೀರಿನ ಸೋರಿಕೆ' },
    streetlight: { short: 'ವಿದ್ಯುತ್', full: 'ಬೀದಿದೀಪ ಮತ್ತು ವಿದ್ಯುತ್' },
    footpath: { short: 'ಪಾದಚಾರಿ', full: 'ಪಾದಚಾರಿ ಮಾರ್ಗ' },
    public_hazard: { short: 'ಅಪಾಯ', full: 'ಸಾರ್ವಜನಿಕ ಅಪಾಯ' },
    other: { short: 'ಇತರೆ', full: 'ಇತರ ಸಮಸ್ಯೆಗಳು' },
  },
  gu: {
    pothole: { short: 'રસ્તા', full: 'રસ્તા અને ખાડા' },
    garbage: { short: 'કચરો', full: 'કચરો અને સ્વચ્છતા' },
    blocked_drain: { short: 'ગટર', full: 'ગટર અને પાણી ભરાવો' },
    water_leak: { short: 'પાણી', full: 'પાણી લીકેજ' },
    streetlight: { short: 'વીજળી', full: 'સ્ટ્રીટલાઇટ અને વીજળી' },
    footpath: { short: 'ફૂટપાથ', full: 'ફૂટપાથ અને સુવિધા' },
    public_hazard: { short: 'જોખમ', full: 'જાહેર જોખમ' },
    other: { short: 'અન્ય', full: 'અન્ય સમસ્યાઓ' },
  },
  ml: {
    pothole: { short: 'റോഡ്', full: 'റോഡുകളും കുഴികളും' },
    garbage: { short: 'മാലിന്യം', full: 'മാലിന്യവും ശുചിത്വവും' },
    blocked_drain: { short: 'ഓട', full: 'അടഞ്ഞ ഓടയും വെള്ളക്കെട്ടും' },
    water_leak: { short: 'വെള്ളം', full: 'വെള്ളം ചോർച്ച' },
    streetlight: { short: 'വൈദ്യുതി', full: 'തെരുവ് വിളക്കുകൾ' },
    footpath: { short: 'നടപ്പാത', full: 'നടപ്പാതയും സൗകര്യങ്ങളും' },
    public_hazard: { short: 'അപകടം', full: 'പൊതു അപകടം' },
    other: { short: 'മറ്റുള്ളവ', full: 'മറ്റു പ്രശ്നങ്ങൾ' },
  },
  pa: {
    pothole: { short: 'ਸੜਕਾਂ', full: 'ਸੜਕਾਂ ਅਤੇ ਟੋਏ' },
    garbage: { short: 'ਕੂੜਾ', full: 'ਕੂੜਾ ਅਤੇ ਸਫਾਈ' },
    blocked_drain: { short: 'ਨਾਲੀ', full: 'ਬੰਦ ਨਾਲੀ ਅਤੇ ਪਾਣੀ' },
    water_leak: { short: 'ਪਾਣੀ', full: 'ਪਾਣੀ ਦੀ ਲੀਕੇਜ' },
    streetlight: { short: 'ਬਿਜਲੀ', full: 'ਸਟਰੀਟ ਲਾਈਟ ਅਤੇ ਬਿਜਲੀ' },
    footpath: { short: 'ਫੁੱਟਪਾਥ', full: 'ਫੁੱਟਪਾਥ' },
    public_hazard: { short: 'ਖ਼ਤਰਾ', full: 'ਜਨਤਕ ਖ਼ਤਰਾ' },
    other: { short: 'ਹੋਰ', full: 'ਹੋਰ ਸਮੱਸਿਆਵਾਂ' },
  },
  or: {
    pothole: { short: 'ରାସ୍ତା', full: 'ରାସ୍ତା ଓ ଖାଲ' },
    garbage: { short: 'ଆବର୍ଜନା', full: 'ଆବର୍ଜନା ଓ ସଫେଇ' },
    blocked_drain: { short: 'ନାଳ', full: 'ବନ୍ଦ ନାଳ ଓ ଜଳବନ୍ଦୀ' },
    water_leak: { short: 'ପାଣି', full: 'ପାଣି ଲିକ୍' },
    streetlight: { short: 'ବିଦ୍ୟୁତ୍', full: 'ଷ୍ଟ୍ରିଟ୍‌ଲାଇଟ୍ ଓ ବିଦ୍ୟୁତ୍' },
    footpath: { short: 'ଫୁଟପାଥ୍', full: 'ଫୁଟପାଥ୍' },
    public_hazard: { short: 'ବିପଦ', full: 'ସାଧାରଣ ବିପଦ' },
    other: { short: 'ଅନ୍ୟାନ୍ୟ', full: 'ଅନ୍ୟାନ୍ୟ ସମସ୍ୟା' },
  },
};

export function getCategoryLabel(
  cat: CivicCategory,
  lang: UiLanguageCode,
  short = false,
): string {
  const meta = CATEGORY_META[cat];
  if (lang === 'hi') {
    return short ? meta.shortLabel.hi : meta.label.hi;
  }
  const translated = CATEGORY_TRANSLATIONS[lang]?.[cat];
  if (translated) {
    return short ? translated.short : translated.full;
  }
  return short ? meta.shortLabel.en : meta.label.en;
}

export const LANGUAGE_LABELS: Record<DetectedLanguage, string> = {
  hinglish: 'Hinglish (Hindi + English)',
  hindi: 'Hindi (हिन्दी)',
  english: 'English',
  marathi: 'Marathi (मराठी)',
  tamil: 'Tamil (தமிழ்)',
  telugu: 'Telugu (తెలుగు)',
  bengali: 'Bengali (বাংলা)',
  kannada: 'Kannada (ಕನ್ನಡ)',
  gujarati: 'Gujarati (ગુજરાતી)',
  malayalam: 'Malayalam (മലയാളം)',
  punjabi: 'Punjabi (ਪੰਜਾਬੀ)',
  odia: 'Odia (ଓଡ଼ିଆ)',
};

export const HONEST_TIMELINE_STAGES: Array<{
  status: ReportStatus;
  label: string;
  honestNote: string;
}> = [
  {
    status: 'added_to_suno',
    label: 'Added to SUNO',
    honestNote: 'Anonymous report recorded in SUNO.',
  },
  {
    status: 'community_confirmed',
    label: 'Shared with the community',
    honestNote: 'Other residents confirmed this issue on site.',
  },
  {
    status: 'ready_to_submit',
    label: 'Ready to submit externally',
    honestNote: 'Directory routing & evidence brief prepared; manual official channel available.',
  },
  {
    status: 'submitted_to_authority',
    label: 'Submitted to external authority',
    honestNote: 'Only shown when an actual submission reference is verified.',
  },
  {
    status: 'in_progress',
    label: 'External authority / work update',
    honestNote: 'Only shown when verified work evidence exists.',
  },
  {
    status: 'resolution_verified',
    label: 'Resolution evidence confirmed',
    honestNote: 'Verified through before-and-after evidence, not just a claim.',
  },
];

export const STATUS_LABELS: Record<ReportStatus, string> = {
  added_to_suno: 'Added to SUNO',
  community_confirmed: 'Community confirmed',
  ready_to_submit: 'Ready to submit externally',
  submitted_to_authority: 'Submitted externally',
  in_progress: 'Work in progress',
  resolution_verified: 'Resolution verified',
};

export const RESOLUTION_STATE_LABELS: Record<
  ResolutionVerificationState,
  { label: string; isVerified: boolean }
> = {
  open: { label: 'Open - Active issue', isVerified: false },
  resolution_suggested: {
    label: 'Resolution suggested (Unverified)',
    isVerified: false,
  },
  verification_pending: {
    label: 'Verification pending (Unverified)',
    isVerified: false,
  },
  community_verified: {
    label: 'Community verified resolved',
    isVerified: true,
  },
  resolution_evidence_confirmed: {
    label: 'Resolution evidence confirmed',
    isVerified: true,
  },
};

export const CORROBORATION_SIGNAL_META: Record<
  CorroborationSignal,
  { id: CorroborationSignal; label: string; helper: string }
> = {
  still_exists: {
    id: 'still_exists',
    label: 'Still exists',
    helper: 'Confirm this issue is still present on site',
  },
  getting_worse: {
    id: 'getting_worse',
    label: 'Getting worse',
    helper: 'Report worsening damage or hazard',
  },
  added_evidence: {
    id: 'added_evidence',
    label: 'Add evidence',
    helper: 'Upload an updated photograph or field note',
  },
  report_changed: {
    id: 'report_changed',
    label: 'Report changed',
    helper: 'Note partial repair or condition change',
  },
  suggest_fixed: {
    id: 'suggest_fixed',
    label: 'Suggest fixed',
    helper: 'Suggest resolution (requires verification before closing)',
  },
};

export const URGENCY_LABELS: Record<UrgencyLevel, string> = {
  normal: 'Standard',
  elevated: 'Elevated concern',
  urgent: 'Safety concern noted',
};

const HI_STATUS_LABELS: Record<ReportStatus, string> = {
  added_to_suno: 'SUNO में जोड़ा गया',
  community_confirmed: 'समुदाय द्वारा पुष्टि',
  ready_to_submit: 'अधिकारी को भेजने हेतु तैयार',
  submitted_to_authority: 'अधिकारी को भेजा गया',
  in_progress: 'कार्य प्रगति पर',
  resolution_verified: 'समाधान सत्यापित',
};

const HI_RESOLUTION_LABELS: Record<ResolutionVerificationState, string> = {
  open: 'सक्रिय समस्या',
  resolution_suggested: 'समाधान सुझाया गया (असत्यापित)',
  verification_pending: 'सत्यापन लंबित',
  community_verified: 'समुदाय द्वारा ठीक सत्यापित',
  resolution_evidence_confirmed: 'सबूत के साथ ठीक सत्यापित',
};

const HI_URGENCY_LABELS: Record<UrgencyLevel, string> = {
  normal: 'सामान्य',
  elevated: 'उच्च ध्यान आवश्यक',
  urgent: 'सुरक्षा चिंता दर्ज',
};

export function getStatusLabel(
  status: ReportStatus,
  lang: UiLanguageCode,
): string {
  if (lang === 'hi') return HI_STATUS_LABELS[status];
  return STATUS_LABELS[status];
}

export function getResolutionLabel(
  state: ResolutionVerificationState,
  lang: UiLanguageCode,
): { label: string; isVerified: boolean } {
  const base = RESOLUTION_STATE_LABELS[state];
  if (lang === 'hi') {
    return { label: HI_RESOLUTION_LABELS[state], isVerified: base.isVerified };
  }
  return base;
}

export function getUrgencyLabel(
  urgency: UrgencyLevel,
  lang: UiLanguageCode,
): string {
  if (lang === 'hi') return HI_URGENCY_LABELS[urgency];
  return URGENCY_LABELS[urgency];
}

export function buildConversationalConfirmation(
  category: CivicCategory,
  hasRainWater: boolean,
  hasNightHazard: boolean,
  lang: UiLanguageCode,
): string {
  if (lang === 'hi') {
    const catHi = CATEGORY_META[category].label.hi;
    if (category === 'pothole' && hasRainWater && hasNightHazard) {
      return 'समझ गया। यहाँ सड़क पर बड़ा गड्ढा है जिसमें बारिश का पानी भर जाता है और रात में दिखाई नहीं देता। क्या यह जानकारी सही है?';
    }
    return `समझ गया। यह ${catHi} से जुड़ी समस्या है। कृपया विवरण जांच लें, क्या यह सही है?`;
  }
  if (lang === 'en') {
    if (category === 'pothole' && hasRainWater && hasNightHazard) {
      return 'Got it. There is a pothole here that fills with rainwater and can be dangerous at night due to low visibility. Is this accurate?';
    }
    return `Got it. I extracted a ${CATEGORY_META[category].label.en.toLowerCase()} report. Please verify or edit any detail below before publishing.`;
  }
  const dict = getUiText(lang);
  return `${dict.confirmPrompt} (${getCategoryLabel(category, lang)})`;
}
