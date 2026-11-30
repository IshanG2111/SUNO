import type { UiLanguageCode } from '../types/suno';

export interface LanguageOption {
  code: UiLanguageCode;
  nativeLabel: string;
  englishName: string;
  speechLocale: string;
  helloWord: string;
  helloLatin: string;
  sampleGreeting: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  {
    code: 'en',
    nativeLabel: 'English',
    englishName: 'English',
    speechLocale: 'en-IN',
    helloWord: 'Hello',
    helloLatin: 'Hello',
    sampleGreeting:
      'Hello! Spotted a neighbourhood issue? Speak naturally and I will help build your report.',
  },
  {
    code: 'hi',
    nativeLabel: 'हिन्दी',
    englishName: 'Hindi',
    speechLocale: 'hi-IN',
    helloWord: 'नमस्ते',
    helloLatin: 'Namaste',
    sampleGreeting:
      'नमस्ते! आपके आस-पास कोई समस्या है? बस बोलिए, मैं रिपोर्ट बनाने में मदद करूँगा।',
  },
  {
    code: 'bn',
    nativeLabel: 'বাংলা',
    englishName: 'Bengali',
    speechLocale: 'bn-IN',
    helloWord: 'নমস্কার',
    helloLatin: 'Nomoshkar',
    sampleGreeting:
      'নমস্কার! আপনার আশেপাশে কোনো সমস্যা আছে? শুধু বলুন, আমি রিপোর্ট তৈরি করতে সাহায্য করব।',
  },
  {
    code: 'mr',
    nativeLabel: 'मराठी',
    englishName: 'Marathi',
    speechLocale: 'mr-IN',
    helloWord: 'नमस्कार',
    helloLatin: 'Namaskar',
    sampleGreeting:
      'नमस्कार! तुमच्या आजूबाजूला काही समस्या आहे का? फक्त बोला, मी अहवाल तयार करण्यात मदत करतो.',
  },
  {
    code: 'ta',
    nativeLabel: 'தமிழ்',
    englishName: 'Tamil',
    speechLocale: 'ta-IN',
    helloWord: 'வணக்கம்',
    helloLatin: 'Vanakkam',
    sampleGreeting:
      'வணக்கம்! உங்கள் பகுதியில் ஏதேனும் பிரச்சனை உள்ளதா? இயல்பாகப் பேசுங்கள், நான் புகார் உருவாக்க உதவுகிறேன்.',
  },
  {
    code: 'te',
    nativeLabel: 'తెలుగు',
    englishName: 'Telugu',
    speechLocale: 'te-IN',
    helloWord: 'నమస్తే',
    helloLatin: 'Namaste',
    sampleGreeting:
      'నమస్తే! మీ చుట్టుపక్కల ఏదైనా సమస్య ఉందా? మాట్లాడండి, నేను రిపోర్ట్ తయారు చేయడంలో సహాయం చేస్తాను.',
  },
  {
    code: 'kn',
    nativeLabel: 'ಕನ್ನಡ',
    englishName: 'Kannada',
    speechLocale: 'kn-IN',
    helloWord: 'ನಮಸ್ಕಾರ',
    helloLatin: 'Namaskara',
    sampleGreeting:
      'ನಮಸ್ಕಾರ! ನಿಮ್ಮ ಸುತ್ತಮುತ್ತ ಏನಾದರೂ ಸಮಸ್ಯೆ ಇದೆಯೇ? ಸಹಜವಾಗಿ ಮಾತನಾಡಿ, ನಾನು ವರದಿ ತಯಾರಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತೇನೆ.',
  },
  {
    code: 'gu',
    nativeLabel: 'ગુજરાતી',
    englishName: 'Gujarati',
    speechLocale: 'gu-IN',
    helloWord: 'નમસ્તે',
    helloLatin: 'Namaste',
    sampleGreeting:
      'નમસ્તે! તમારી આસપાસ કોઈ સમસ્યા છે? બસ બોલો, હું રિપોર્ટ બનાવવામાં મદદ કરીશ.',
  },
  {
    code: 'ml',
    nativeLabel: 'മലയാളം',
    englishName: 'Malayalam',
    speechLocale: 'ml-IN',
    helloWord: 'നമസ്കാരം',
    helloLatin: 'Namaskaram',
    sampleGreeting:
      'നമസ്കാരം! നിങ്ങളുടെ ചുറ്റുപാടും എന്തെങ്കിലും പ്രശ്നമുണ്ടോ? സംസാരിക്കൂ, റിപ്പോർട്ട് തയ്യാറാക്കാൻ ഞാൻ സഹായിക്കാം.',
  },
  {
    code: 'pa',
    nativeLabel: 'ਪੰਜਾਬੀ',
    englishName: 'Punjabi',
    speechLocale: 'pa-IN',
    helloWord: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ',
    helloLatin: 'Sat Sri Akal',
    sampleGreeting:
      'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਤੁਹਾਡੇ ਆਲੇ-ਦੁਆਲੇ ਕੋਈ ਸਮੱਸਿਆ ਹੈ? ਬੱਸ ਬੋਲੋ, ਮੈਂ ਰਿਪୋਟ ਬਣਾਉਣ ਵਿੱਚ ਮਦਦ ਕਰਾਂਗਾ।',
  },
  {
    code: 'or',
    nativeLabel: 'ଓଡ଼ିଆ',
    englishName: 'Odia',
    speechLocale: 'or-IN',
    helloWord: 'ନମସ୍କାର',
    helloLatin: 'Namaskar',
    sampleGreeting:
      'ନମସ୍କାର! ଆପଣଙ୍କ ଆଖପାଖରେ କୌଣସି ସମସ୍ୟା ଅଛି କି? କେବଳ କୁହନ୍ତୁ, ମୁଁ ରିପୋର୍ଟ ତିଆରି କରିବାରେ ସାହାଯ୍ୟ କରିବି।',
  },
];

export interface UiDictionary {
  tagline: string;
  chooseLanguageHeading: string;
  chooseLanguageSub: string;
  moreLanguagesBtn: string;
  fewerLanguagesBtn: string;
  continueBtn: string;
  navMap: string;
  navCommunity: string;
  navActivity: string;
  navSettings: string;
  pulseBtn: string;
  searchPlaceholder: string;
  heatBtn: string;
  catAll: string;
  filterAll: string;
  filterOpen: string;
  filterVerified: string;
  hotspotSingular: string;
  hotspotPlural: string;
  nearbyIssues: string;
  tapPinHint: string;
  reportIssueCta: string;
  liveMapBadge: string;
  offlineBadge: string;
  fitAllBtn: string;
  emptyNearbyTitle: string;
  emptyNearbyDesc: string;
  captureLiveStatus: string;
  captureWisprStatus: string;
  captureCamReadyStatus: string;
  captureTapPhoto: string;
  captureDictateSub: string;
  capturePlaceholder: string;
  captureWisprPlaceholder: string;
  retakePhoto: string;
  reviewTitle: string;
  quickSnapEyebrow: string;
  quickSnapSub: string;
  draftBtn: string;
  categoryHeading: string;
  aiUnsurePrompt: string;
  summaryLabel: string;
  quickNoteLabel: string;
  summaryPlaceholder: string;
  photoPrompt: string;
  exifStrippedNote: string;
  confirmPrompt: string;
  locationPrivacyLabel: string;
  exactSpot: string;
  privacyZone80m: string;
  anonymousBadge: string;
  confirmReportBtn: string;
  publishingBtn: string;
  doneBackToMapBtn: string;
  submittedMsg: string;
  pendingOfflineSaved: string;
  communityTitle: string;
  communitySub: string;
  evidenceBriefBtn: string;
  tabAllEvidence: string;
  tabBeforeAfter: string;
  tabHotspots: string;
  tabVerifiedFixed: string;
  briefBtn: string;
  anonymousReporter: string;
  pulseTitle: string;
  pulseSubtitle: string;
  kpiActive: string;
  kpiHotspots: string;
  kpiWeek: string;
  kpiFixed: string;
  topIssuesHeading: string;
  hotspotsHeading: string;
  activityTitle: string;
  activitySub: string;
  privateTokenBtn: string;
  tabSubmitted: string;
  tabDrafts: string;
  tabFollowed: string;
  settingsSub: string;
  interfaceLanguageTitle: string;
  voiceReadbackTitle: string;
  voiceReadbackSub: string;
  textSizeTitle: string;
  textStandard: string;
  textLarge: string;
  textXl: string;
  appearanceTitle: string;
  modeDark: string;
  modeLight: string;
  privacyDesignTitle: string;
  privacyRedactLabel: string;
  privacyExifLabel: string;
  privacyBlurLabel: string;
  tutorialBtn: string;
  openLabel: string;
  offlineSimLabel: string;
  offlineLabel: string;
  onlineLabel: string;
  syncLabel: string;
  saveLabel: string;
  onLabel: string;
  offLabel: string;
  voiceEngineTitle: string;
  resetDemoBtn: string;
  aboutTagline: string;
  greeting: string;
  howItWorks: string;
  listenBtn: string;
  skipBtn: string;
  nextBtn: string;
  tutorialSpeakTitle: string;
  tutorialSpeakBody: string;
  tutorialCaptureTitle: string;
  tutorialCaptureBody: string;
  tutorialTrackTitle: string;
  tutorialTrackBody: string;
}

const BASE_EN: UiDictionary = {
  tagline: 'Speak. Capture. Map. Resolve.',
  chooseLanguageHeading: 'Choose your language',
  chooseLanguageSub: 'You can change this anytime in settings.',
  moreLanguagesBtn: 'More languages',
  fewerLanguagesBtn: 'Show fewer languages',
  continueBtn: 'Continue',
  navMap: 'Map',
  navCommunity: 'Community',
  navActivity: 'Activity',
  navSettings: 'Settings',
  pulseBtn: 'Pulse',
  searchPlaceholder: 'Search area or issue...',
  heatBtn: 'Heat',
  catAll: 'All',
  filterAll: 'All',
  filterOpen: 'Open',
  filterVerified: 'Verified',
  hotspotSingular: 'Hotspot',
  hotspotPlural: 'Hotspots',
  nearbyIssues: 'Nearby Issues',
  tapPinHint: 'Tap any pin or card to inspect evidence.',
  reportIssueCta: 'Report an issue',
  liveMapBadge: 'Live Map',
  offlineBadge: 'Offline',
  fitAllBtn: 'Fit all',
  emptyNearbyTitle: 'No nearby issues match this filter',
  emptyNearbyDesc: 'Try clearing the category or status filter.',
  captureLiveStatus: 'Mic + Camera live',
  captureWisprStatus: 'Camera + Dictation ready',
  captureCamReadyStatus: 'Camera live · Dictate or snap',
  captureTapPhoto: 'Tap to capture photo',
  captureDictateSub: 'Or speak / dictate directly below',
  capturePlaceholder: 'Speak now or type what is wrong...',
  captureWisprPlaceholder: 'Dictate via hotkey or type issue...',
  retakePhoto: 'Retake photo',
  reviewTitle: 'Confirm Before Publishing',
  quickSnapEyebrow: 'Quick Snap Check',
  quickSnapSub: 'One quick check of photo, category & location before publishing',
  draftBtn: 'Draft',
  categoryHeading: 'Category',
  aiUnsurePrompt: 'Please confirm category',
  summaryLabel: 'AI-generated summary (editable)',
  quickNoteLabel: 'Quick note (optional, or publish photo directly)',
  summaryPlaceholder: 'Optional 1-line note (e.g. broken pipe near park gate)...',
  photoPrompt: 'Can you add or capture a photo?',
  exifStrippedNote: 'EXIF stripped automatically',
  confirmPrompt: 'Ready to publish this anonymous civic report to the map?',
  locationPrivacyLabel: 'Location privacy',
  exactSpot: 'Exact spot',
  privacyZone80m: '~80m privacy zone',
  anonymousBadge: 'Published publicly as “Anonymous reporter”',
  confirmReportBtn: 'Confirm report',
  publishingBtn: 'Publishing...',
  doneBackToMapBtn: 'Done - Back to Map',
  submittedMsg: 'Done! Your report has been added to the map.',
  pendingOfflineSaved:
    'No internet - saved locally as Pending Sync until connectivity returns.',
  communityTitle: 'Community Witness',
  communitySub:
    'Anonymous photographic evidence, recurring hotspots, and before/after proof.',
  evidenceBriefBtn: 'Evidence Brief',
  tabAllEvidence: 'All Evidence',
  tabBeforeAfter: 'Before / After',
  tabHotspots: 'Recurring Hotspots',
  tabVerifiedFixed: 'Verified Fixed',
  briefBtn: 'Brief',
  anonymousReporter: 'Anonymous reporter',
  pulseTitle: 'Neighbourhood Pulse',
  pulseSubtitle: 'Civic Memory Snapshot',
  kpiActive: 'Active issues',
  kpiHotspots: 'Recurring hotspots',
  kpiWeek: 'New this week',
  kpiFixed: 'Verified fixed',
  topIssuesHeading: 'Top Issues',
  hotspotsHeading: 'Civic Memory & Hotspots',
  activityTitle: 'Private Activity',
  activitySub:
    'Only visible on this device. Your public reports stay anonymous.',
  privateTokenBtn: 'Private Token',
  tabSubmitted: 'Submitted',
  tabDrafts: 'Drafts',
  tabFollowed: 'Followed',
  settingsSub: 'Language, voice, privacy safeguards, offline sync, and help.',
  interfaceLanguageTitle: 'Interface Language',
  voiceReadbackTitle: 'Voice Readback',
  voiceReadbackSub:
    'Raw audio is never published publicly; kept only briefly if needed.',
  textSizeTitle: 'Text Size',
  textStandard: 'Standard',
  textLarge: 'Large',
  textXl: 'Extra Large',
  appearanceTitle: 'Appearance',
  modeDark: 'Dark Mode',
  modeLight: 'White Pastel',
  privacyDesignTitle: 'Privacy by Design',
  privacyRedactLabel: 'Redact phone numbers & private flat numbers',
  privacyExifLabel: 'Strip EXIF / camera GPS metadata from public photos',
  privacyBlurLabel: 'Apply edge privacy blur on uploaded photos',
  tutorialBtn: 'Open 3-Step Tutorial & Help',
  openLabel: 'Open',
  offlineSimLabel: 'Offline & Sync Simulation',
  offlineLabel: 'Offline',
  onlineLabel: 'Online',
  syncLabel: 'Sync',
  saveLabel: 'Save',
  onLabel: 'On',
  offLabel: 'Off',
  voiceEngineTitle: 'Voice Input Engine (Wispr Flow)',
  resetDemoBtn: 'Reset Demo Neighbourhood Data',
  aboutTagline:
    'Speak to report. Map to discover. Evidence to corroborate. Memory to identify patterns. Collective voice to create accountability.',
  greeting:
    'Hello! Spotted a neighbourhood issue? Speak naturally and I will help build your report.',
  howItWorks: 'How SUNO Works',
  listenBtn: 'Listen',
  skipBtn: 'Skip',
  nextBtn: 'Next',
  tutorialSpeakTitle: '1. Speak',
  tutorialSpeakBody:
    'Tap the microphone and explain the civic problem in your preferred language or mixed Hinglish.',
  tutorialCaptureTitle: '2. Capture',
  tutorialCaptureBody:
    'Take a photo, confirm the issue location on the map, and review the editable summary.',
  tutorialTrackTitle: '3. Track',
  tutorialTrackBody:
    'Explore the map, add evidence to nearby reports, view updates, and compare before and after.',
};

const OVERRIDES: Partial<Record<UiLanguageCode, Partial<UiDictionary>>> = {
  hi: {
    tagline: 'बोलें। कैप्चर करें। मैप देखें। समाधान पाएं।',
    chooseLanguageHeading: 'अपनी भाषा चुनें',
    chooseLanguageSub: 'आप इसे सेटिंग्स में कभी भी बदल सकते हैं।',
    moreLanguagesBtn: 'और भाषाएं',
    fewerLanguagesBtn: 'कम भाषाएं दिखाएं',
    continueBtn: 'आगे बढ़ें',
    navMap: 'मैप',
    navCommunity: 'समुदाय',
    navActivity: 'गतिविधि',
    navSettings: 'सेटिंग्स',
    pulseBtn: 'पल्स',
    searchPlaceholder: 'इलाका या समस्या खोजें...',
    heatBtn: 'हीटमैप',
    catAll: 'सभी',
    filterAll: 'सभी',
    filterOpen: 'सक्रिय',
    filterVerified: 'सत्यापित',
    hotspotSingular: 'हॉटस्पॉट',
    hotspotPlural: 'हॉटस्पॉट्स',
    nearbyIssues: 'आस-पास की समस्याएं',
    tapPinHint: 'सबूत देखने के लिए किसी पिन या कार्ड पर टैप करें।',
    reportIssueCta: 'समस्या रिपोर्ट करें',
    liveMapBadge: 'लाइव मैप',
    offlineBadge: 'ऑफलाइन',
    fitAllBtn: 'सभी दिखाएं',
    emptyNearbyTitle: 'इस फ़िल्टर से कोई समस्या नहीं मिली',
    emptyNearbyDesc: 'श्रेणी या स्थिति फ़िल्टर हटाकर देखें।',
    captureLiveStatus: 'माइक + कैमरा चालू',
    captureWisprStatus: 'कैमरा + डिक्टेशन तैयार',
    captureCamReadyStatus: 'कैमरा चालू · बोलें या फोटो लें',
    captureTapPhoto: 'फोटो लेने के लिए टैप करें',
    captureDictateSub: 'या नीचे सीधे बोलें / लिखें',
    capturePlaceholder: 'अभी बोलें या समस्या लिखें...',
    captureWisprPlaceholder: 'हॉटकी से बोलें या समस्या लिखें...',
    retakePhoto: 'दूसरी फोटो लें',
    reviewTitle: 'प्रकाशित करने से पहले जांचें',
    quickSnapEyebrow: 'त्वरित स्नैप जांच',
    quickSnapSub: 'प्रकाशित करने से पहले फोटो, श्रेणी और स्थान जांचें',
    draftBtn: 'ड्राफ्ट',
    categoryHeading: 'श्रेणी',
    aiUnsurePrompt: 'कृपया सही श्रेणी चुनें',
    summaryLabel: 'सारांश (बदल सकते हैं)',
    quickNoteLabel: 'संक्षिप्त नोट (वैकल्पिक, या सीधे फोटो जोड़ें)',
    summaryPlaceholder: 'वैकल्पिक नोट लिखें (जैसे पार्क गेट के पास पाइप टूटा)...',
    photoPrompt: 'क्या आप इसकी फोटो जोड़ सकते हैं?',
    exifStrippedNote: 'EXIF डेटा स्वतः हटा दिया जाता है',
    confirmPrompt: 'क्या यह गुमनाम रिपोर्ट मैप पर प्रकाशित की जाए?',
    locationPrivacyLabel: 'स्थान गोपनीयता',
    exactSpot: 'सटीक स्थान',
    privacyZone80m: '~80मी गोपनीय क्षेत्र',
    anonymousBadge: 'सार्वजनिक रूप से "अनाम रिपोर्टर" के रूप में प्रकाशित',
    confirmReportBtn: 'रिपोर्ट पक्की करें',
    publishingBtn: 'प्रकाशन हो रहा है...',
    doneBackToMapBtn: 'हो गया - मैप पर जाएं',
    submittedMsg: 'हो गया! आपकी रिपोर्ट मैप पर जोड़ दी गई है।',
    pendingOfflineSaved:
      'इंटरनेट नहीं है - रिपोर्ट ऑफलाइन (Pending Sync) के रूप में सेव हो गई है।',
    communityTitle: 'कम्युनिटी गवाह',
    communitySub: 'गुमनाम फोटो सबूत, बार-बार आने वाले हॉटस्पॉट और पहले/बाद का प्रमाण।',
    evidenceBriefBtn: 'सबूत संक्षेप',
    tabAllEvidence: 'सभी सबूत',
    tabBeforeAfter: 'पहले / बाद में',
    tabHotspots: 'बार-बार हॉटस्पॉट',
    tabVerifiedFixed: 'सत्यापित ठीक',
    briefBtn: 'संक्षेप',
    anonymousReporter: 'अनाम रिपोर्टर',
    pulseTitle: 'नेबरहुड पल्स',
    pulseSubtitle: 'नागरिक स्मृति सारांश',
    kpiActive: 'सक्रिय समस्याएं',
    kpiHotspots: 'हॉटस्पॉट्स',
    kpiWeek: 'इस सप्ताह नई',
    kpiFixed: 'सत्यापित ठीक',
    topIssuesHeading: 'प्रमुख समस्याएं',
    hotspotsHeading: 'हॉटस्पॉट और पैटर्न',
    activityTitle: 'निजी गतिविधि',
    activitySub: 'केवल इसी डिवाइस पर दिखती है। आपकी सार्वजनिक रिपोर्ट गुमनाम रहती है।',
    privateTokenBtn: 'निजी टोकन',
    tabSubmitted: 'भेजी गई',
    tabDrafts: 'ड्राफ्ट्स',
    tabFollowed: 'फॉलो की गई',
    settingsSub: 'भाषा, आवाज़, गोपनीयता सुरक्षा, ऑफलाइन सिंक और मदद।',
    interfaceLanguageTitle: 'इंटरफ़ेस भाषा',
    voiceReadbackTitle: 'वॉइस रीडबैक',
    voiceReadbackSub: 'कच्चा ऑडियो कभी सार्वजनिक नहीं होता।',
    textSizeTitle: 'टेक्स्ट का आकार',
    textStandard: 'सामान्य',
    textLarge: 'बड़ा',
    textXl: 'बहुत बड़ा',
    appearanceTitle: 'थीम',
    modeDark: 'डार्क मोड',
    modeLight: 'सफेद पेस्टल',
    privacyDesignTitle: 'गोपनीयता सुरक्षा',
    privacyRedactLabel: 'फ़ोन नंबर और मकान नंबर स्वतः छिपाएं',
    privacyExifLabel: 'सार्वजनिक फोटो से EXIF / GPS मेटाडेटा हटाएं',
    privacyBlurLabel: 'अपलोड किए गए फोटो पर प्राइवेसी ब्लर लागू करें',
    tutorialBtn: '3-चरण गाइड और मदद खोलें',
    openLabel: 'खोलें',
    offlineSimLabel: 'ऑफलाइन और सिंक सिमुलेशन',
    offlineLabel: 'ऑफलाइन',
    onlineLabel: 'ऑनलाइन',
    syncLabel: 'सिंक',
    saveLabel: 'सेव',
    onLabel: 'चालू',
    offLabel: 'बंद',
    voiceEngineTitle: 'वॉइस इनपुट इंजन (Wispr Flow)',
    resetDemoBtn: 'डेमो डेटा रीसेट करें',
    aboutTagline: 'बोलकर रिपोर्ट करें। मैप पर खोजें। सबूत से पुष्टि करें।',
    greeting:
      'नमस्ते! आपके आस-पास कोई समस्या है? बस बोलिए, मैं रिपोर्ट बनाने में मदद करूँगा।',
    howItWorks: 'SUNO कैसे काम करता है',
    listenBtn: 'सुनें',
    skipBtn: 'छोड़ें',
    nextBtn: 'आगे',
    tutorialSpeakTitle: '1. बोलें',
    tutorialSpeakBody: 'माइक दबाएं और अपनी भाषा या हिंग्लिश में समस्या बताएं।',
    tutorialCaptureTitle: '2. कैप्चर करें',
    tutorialCaptureBody: 'फोटो लें, मैप पर सही जगह चुनें और सारांश जांचें।',
    tutorialTrackTitle: '3. ट्रैक करें',
    tutorialTrackBody: 'मैप देखें, सबूत जोड़ें और पहले व बाद की स्थिति की तुलना करें।',
  },
  bn: {
    tagline: 'বলুন। ছবি তুলুন। ম্যাপ দেখুন। সমাধান পান।',
    chooseLanguageHeading: 'আপনার ভাষা বেছে নিন',
    chooseLanguageSub: 'আপনি সেটিংস থেকে যেকোনো সময় ভাষা বদলাতে পারবেন।',
    moreLanguagesBtn: 'আরও ভাষা',
    fewerLanguagesBtn: 'কম ভাষা দেখান',
    continueBtn: 'এগিয়ে যান',
    navMap: 'ম্যাপ',
    navCommunity: 'কমিউনিটি',
    navActivity: 'কার্যকলাপ',
    navSettings: 'সেটিংস',
    pulseBtn: 'পালস',
    searchPlaceholder: 'এলাকা বা সমস্যা খুঁজুন...',
    heatBtn: 'হিটম্যাপ',
    catAll: 'সব',
    filterAll: 'সব',
    filterOpen: 'সক্রিয়',
    filterVerified: 'যাচাইকৃত',
    hotspotSingular: 'হটস্পট',
    hotspotPlural: 'হটস্পট',
    nearbyIssues: 'কাছাকাছি সমস্যা',
    tapPinHint: 'প্রমাণ দেখতে যেকোনো পিন বা কার্ডে ট্যাপ করুন।',
    reportIssueCta: 'সমস্যা জানান',
    liveMapBadge: 'লাইভ ম্যাপ',
    offlineBadge: 'অফলাইন',
    fitAllBtn: 'সব দেখুন',
    emptyNearbyTitle: 'এই ফিল্টারে কোনো সমস্যা নেই',
    emptyNearbyDesc: 'বিভাগ বা অবস্থান ফিল্টার পরিবর্তন করুন।',
    captureLiveStatus: 'মাইক + ক্যামেরা চালু',
    captureWisprStatus: 'ক্যামেরা + ডিক্টেশন প্রস্তুত',
    captureCamReadyStatus: 'ক্যামেরা চালু · বলুন বা ছবি তুলুন',
    captureTapPhoto: 'ছবি তুলতে ট্যাপ করুন',
    captureDictateSub: 'অথবা নিচে সরাসরি বলুন / লিখুন',
    capturePlaceholder: 'এখন বলুন বা সমস্যা লিখুন...',
    captureWisprPlaceholder: 'হটকি দিয়ে বলুন বা লিখুন...',
    retakePhoto: 'আবার ছবি তুলুন',
    reviewTitle: 'প্রকাশের আগে যাচাই করুন',
    quickSnapEyebrow: 'দ্রুত স্ন্যাপ যাচাই',
    quickSnapSub: 'প্রকাশের আগে ছবি, বিভাগ ও স্থান দেখে নিন',
    draftBtn: 'খসড়া',
    categoryHeading: 'বিভাগ',
    aiUnsurePrompt: 'দয়া করে সঠিক বিভাগ নিশ্চিত করুন',
    summaryLabel: 'সারসংক্ষেপ (সম্পাদনাযোগ্য)',
    quickNoteLabel: 'সংক্ষিপ্ত নোট (ঐচ্ছিক)',
    summaryPlaceholder: 'ঐচ্ছিক নোট লিখুন...',
    photoPrompt: 'ছবি যোগ করবেন?',
    exifStrippedNote: 'EXIF তথ্য স্বয়ংক্রিয়ভাবে মুছে ফেলা হয়',
    confirmPrompt: 'এই বেনামী রিপোর্টটি ম্যাপে প্রকাশ করবেন?',
    locationPrivacyLabel: 'অবস্থানের গোপনীয়তা',
    exactSpot: 'সঠিক স্থান',
    privacyZone80m: '~৮০মি গোপনীয় এলাকা',
    anonymousBadge: '"বেনামী রিপোর্টার" হিসেবে প্রকাশিত',
    confirmReportBtn: 'রিপোর্ট নিশ্চিত করুন',
    publishingBtn: 'প্রকাশিত হচ্ছে...',
    doneBackToMapBtn: 'সম্পন্ন - ম্যাপে ফিরুন',
    submittedMsg: 'হয়ে গেছে! আপনার রিপোর্ট ম্যাপে যোগ হয়েছে।',
    pendingOfflineSaved: 'ইন্টারনেট নেই - অফলাইনে সংরক্ষিত হয়েছে।',
    communityTitle: 'কমিউনিটি সাক্ষ্য',
    communitySub: 'বেনামী ছবির প্রমাণ, বারবার ঘটা হটস্পট ও আগে/পরের তুলনা।',
    evidenceBriefBtn: 'প্রমাণ সারসংক্ষেপ',
    tabAllEvidence: 'সব প্রমাণ',
    tabBeforeAfter: 'আগে / পরে',
    tabHotspots: 'বারবার হটস্পট',
    tabVerifiedFixed: 'সমাধান যাচাইকৃত',
    briefBtn: 'সারসংক্ষেপ',
    anonymousReporter: 'বেনামী রিপোর্টার',
    pulseTitle: 'এলাকার পালস',
    pulseSubtitle: 'নাগরিক স্মৃতি',
    kpiActive: 'সক্রিয় সমস্যা',
    kpiHotspots: 'হটস্পট',
    kpiWeek: 'এই সপ্তাহে নতুন',
    kpiFixed: 'যাচাইকৃত সমাধান',
    topIssuesHeading: 'শীর্ষ সমস্যা',
    hotspotsHeading: 'হটস্পট ও ধারা',
    activityTitle: 'ব্যক্তিগত কার্যকলাপ',
    activitySub: 'শুধু এই ডিভাইসেই দৃশ্যমান। আপনার রিপোর্ট বেনামী থাকে।',
    privateTokenBtn: 'প্রাইভেট টোকেন',
    tabSubmitted: 'জমা দেওয়া',
    tabDrafts: 'খসড়া',
    tabFollowed: 'অনুসৃত',
    settingsSub: 'ভাষা, ভয়েস, গোপনীয়তা, অফলাইন সিঙ্ক ও সাহায্য।',
    interfaceLanguageTitle: 'ইন্টারফেস ভাষা',
    voiceReadbackTitle: 'ভয়েস রিডব্যাক',
    voiceReadbackSub: 'অডিও কখনো প্রকাশ্যে শেয়ার হয় না।',
    textSizeTitle: 'লেখার আকার',
    textStandard: 'স্বাভাবিক',
    textLarge: 'বড়',
    textXl: 'অতিরিক্ত বড়',
    appearanceTitle: 'থিম',
    modeDark: 'ডার্ক মোড',
    modeLight: 'সাদা প্যাস্টেল',
    privacyDesignTitle: 'গোপনীয়তা সুরক্ষা',
    privacyRedactLabel: 'ফোন নম্বর ও বাড়ির নম্বর লুকান',
    privacyExifLabel: 'ছবি থেকে EXIF / GPS মুছুন',
    privacyBlurLabel: 'ছবিতে প্রাইভেসি ব্লার প্রয়োগ করুন',
    tutorialBtn: '৩-ধাপের গাইড দেখুন',
    openLabel: 'খুলুন',
    offlineSimLabel: 'অফলাইন ও সিঙ্ক সিমুলেশন',
    offlineLabel: 'অফলাইন',
    onlineLabel: 'অনলাইন',
    syncLabel: 'সিঙ্ক',
    saveLabel: 'সেভ',
    onLabel: 'চালু',
    offLabel: 'বন্ধ',
    voiceEngineTitle: 'ভয়েস ইনপুট ইঞ্জিন',
    resetDemoBtn: 'ডেমো ডেটা রিসেট করুন',
    aboutTagline: 'বলে রিপোর্ট করুন। ম্যাপে দেখুন। প্রমাণ দিয়ে সমাধান আনুন।',
    greeting:
      'নমস্কার! আপনার আশেপাশে কোনো সমস্যা আছে? শুধু বলুন, আমি রিপোর্ট তৈরি করতে সাহায্য করব।',
    howItWorks: 'SUNO কীভাবে কাজ করে',
    listenBtn: 'শুনুন',
    skipBtn: 'এড়িয়ে যান',
    nextBtn: 'পরবর্তী',
    tutorialSpeakTitle: '১. বলুন',
    tutorialSpeakBody: 'আপনার নিজের ভাষায় সমস্যা বলুন।',
    tutorialCaptureTitle: '২. ছবি তুলুন',
    tutorialCaptureBody: 'ছবি তুলুন এবং ম্যাপে অবস্থান নিশ্চিত করুন।',
    tutorialTrackTitle: '৩. ট্র্যাক করুন',
    tutorialTrackBody: 'আগে ও পরের প্রমাণ তুলনা করুন।',
  },
  mr: {
    tagline: 'बोला. फोटो काढा. नकाशावर पहा. निराकरण करा.',
    chooseLanguageHeading: 'तुमची भाषा निवडा',
    chooseLanguageSub: 'तुम्ही सेटिंग्जमध्ये कधीही भाषा बदलू शकता.',
    moreLanguagesBtn: 'आणखी भाषा',
    fewerLanguagesBtn: 'कमी भाषा दाखवा',
    continueBtn: 'पुढे जा',
    navMap: 'नकाशा',
    navCommunity: 'समुदाय',
    navActivity: 'माझे अहवाल',
    navSettings: 'सेटिंग्ज',
    pulseBtn: 'पल्स',
    searchPlaceholder: 'परिसर किंवा समस्या शोधा...',
    heatBtn: 'हीटमॅप',
    catAll: 'सर्व',
    filterAll: 'सर्व',
    filterOpen: 'सक्रिय',
    filterVerified: 'पडताळलेले',
    hotspotSingular: 'हॉटस्पॉट',
    hotspotPlural: 'हॉटस्पॉट्स',
    nearbyIssues: 'जवळच्या समस्या',
    tapPinHint: 'पुरावे पाहण्यासाठी पिन किंवा कार्डवर टॅप करा.',
    reportIssueCta: 'समस्या नोंदवा',
    liveMapBadge: 'लाइव्ह नकाशा',
    offlineBadge: 'ऑफलाइन',
    fitAllBtn: 'सर्व दाखवा',
    reviewTitle: 'प्रकाशित करण्यापूर्वी तपासा',
    draftBtn: 'मसुदा',
    categoryHeading: 'प्रकार',
    summaryLabel: 'सारांश (संपादित करा)',
    anonymousBadge: 'सार्वजनिकरित्या "निनावी नागरिक" म्हणून प्रकाशित',
    confirmReportBtn: 'अहवाल निश्चित करा',
    doneBackToMapBtn: 'पूर्ण - नकाशावर परत या',
    submittedMsg: 'पूर्ण झाले! तुमचा अहवाल नकाशावर जोडला आहे.',
    communityTitle: 'समुदाय साक्ष',
    evidenceBriefBtn: 'पुरावा सारांश',
    tabAllEvidence: 'सर्व पुरावे',
    tabBeforeAfter: 'आधी / नंतर',
    tabHotspots: 'वारंवार हॉटस्पॉट्स',
    tabVerifiedFixed: 'पूर्ण झालेले',
    activityTitle: 'खाजगी क्रियाकलाप',
    interfaceLanguageTitle: 'अॅपची भाषा',
    voiceReadbackTitle: 'आवाज वाचन',
    textSizeTitle: 'मजकूर आकार',
    appearanceTitle: 'थीम',
    privacyDesignTitle: 'गोपनीयता सुरक्षा',
    tutorialBtn: '३-टप्प्यांची मदत उघडा',
    greeting:
      'नमस्कार! तुमच्या आजूबाजूला काही समस्या आहे का? फक्त बोला, मी अहवाल तयार करण्यात मदत करतो.',
  },
  ta: {
    tagline: 'பேசுங்கள். படமெடுக்கவும். வரைபடத்தில் காண்க. தீர்வு காண்க.',
    chooseLanguageHeading: 'உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்',
    chooseLanguageSub: 'அமைப்புகளில் எப்போது வேண்டுமானாலும் மாற்றலாம்.',
    moreLanguagesBtn: 'மேலும் மொழிகள்',
    fewerLanguagesBtn: 'குறைவான மொழிகள்',
    continueBtn: 'தொடரவும்',
    navMap: 'வரைபடம்',
    navCommunity: 'சமூகம்',
    navActivity: 'செயல்பாடு',
    navSettings: 'அமைப்புகள்',
    pulseBtn: 'துடிப்பு',
    searchPlaceholder: 'இடம் அல்லது பிரச்சனையைத் தேடு...',
    heatBtn: 'வெப்ப வரைபடம்',
    catAll: 'அனைத்தும்',
    filterAll: 'அனைத்தும்',
    filterOpen: 'செயலில்',
    filterVerified: 'சரிபார்க்கப்பட்டது',
    hotspotSingular: 'மையம்',
    hotspotPlural: 'மையங்கள்',
    nearbyIssues: 'அருகிலுள்ள பிரச்சனைகள்',
    tapPinHint: 'ஆதாரத்தைப் பார்க்க பின் அல்லது கார்டைத் தட்டவும்.',
    reportIssueCta: 'பிரச்சனை புகார்',
    liveMapBadge: 'நேரலை வரைபடம்',
    offlineBadge: 'ஆஃப்லைன்',
    fitAllBtn: 'அனைத்தும்',
    reviewTitle: 'வெளியிடும் முன் சரிபார்க்கவும்',
    draftBtn: 'வரைவு',
    categoryHeading: 'வகை',
    summaryLabel: 'சுருக்கம் (திருத்தலாம்)',
    anonymousBadge: '"அடையாளம் தெரியாதவர்" எனப் பொதுவில் வெளியிடப்படும்',
    confirmReportBtn: 'புகாரை உறுதிசெய்க',
    doneBackToMapBtn: 'முடிந்தது - வரைபடத்திற்குச் செல்லவும்',
    submittedMsg: 'முடிந்தது! உங்கள் புகார் வரைபடத்தில் சேர்க்கப்பட்டது.',
    communityTitle: 'சமூக சாட்சியம்',
    evidenceBriefBtn: 'ஆதாரச் சுருக்கம்',
    tabAllEvidence: 'அனைத்து ஆதாரம்',
    tabBeforeAfter: 'முன் / பின்',
    tabHotspots: 'தொடர் மையங்கள்',
    tabVerifiedFixed: 'சரிசெய்யப்பட்டது',
    activityTitle: 'தனிப்பட்ட செயல்பாடு',
    interfaceLanguageTitle: 'இடைமுக மொழி',
    voiceReadbackTitle: 'குரல் வாசிப்பு',
    textSizeTitle: 'எழுத்து அளவு',
    appearanceTitle: 'தோற்றம்',
    privacyDesignTitle: 'தனியுரிமை பாதுகாப்பு',
    tutorialBtn: 'வழிகாட்டி & உதவி',
    greeting:
      'வணக்கம்! உங்கள் பகுதியில் ஏதேனும் பிரச்சனை உள்ளதா? பேசுங்கள், நான் புகார் உருவாக்க உதவுகிறேன்.',
  },
  te: {
    tagline: 'మాట్లాడండి. ఫోటో తీయండి. మ్యాప్ చూడండి. పరిష్కరించండి.',
    chooseLanguageHeading: 'మీ భాషను ఎంచుకోండి',
    chooseLanguageSub: 'మీరు దీన్ని సెట్టింగ్స్‌లో ఎప్పుడైనా మార్చుకోవచ్చు.',
    moreLanguagesBtn: 'మరిన్ని భాషలు',
    fewerLanguagesBtn: 'తక్కువ భాషలు',
    continueBtn: 'కొనసాగించు',
    navMap: 'మ్యాప్',
    navCommunity: 'కమ్యూనిటీ',
    navActivity: 'నా నివేదికలు',
    navSettings: 'సెట్టింగ్స్',
    pulseBtn: 'పల్స్',
    searchPlaceholder: 'ప్రాంతం లేదా సమస్యను వెతకండి...',
    heatBtn: 'హీట్‌మ్యాప్',
    catAll: 'అన్నీ',
    filterAll: 'అన్నీ',
    filterOpen: 'యాక్టివ్',
    filterVerified: 'ధృవీకరించబడింది',
    nearbyIssues: 'సమీపంలోని సమస్యలు',
    tapPinHint: 'ఆధారాలు చూడటానికి పిన్ లేదా కార్డ్‌ను నొక్కండి.',
    reportIssueCta: 'సమస్యను నివేదించండి',
    liveMapBadge: 'లైవ్ మ్యాప్',
    offlineBadge: 'ఆఫ్‌లైన్',
    fitAllBtn: 'అన్నీ చూపు',
    reviewTitle: 'ప్రచురించే ముందు నిర్ధారించండి',
    draftBtn: 'డ్రాఫ్ట్',
    categoryHeading: 'వర్గం',
    summaryLabel: 'సారాంశం (సవరించవచ్చు)',
    confirmReportBtn: 'నివేదికను నిర్ధారించండి',
    doneBackToMapBtn: 'పూర్తయింది - మ్యాప్‌కి వెళ్ళండి',
    submittedMsg: 'పూర్తయింది! మీ నివేదిక మ్యాప్‌లో చేర్చబడింది.',
    communityTitle: 'కమ్యూనిటీ సాక్ష్యం',
    activityTitle: 'ప్రైవేట్ కార్యాచరణ',
    interfaceLanguageTitle: 'భాష',
    voiceReadbackTitle: 'వాయిస్ రీడ్‌బ్యాక్',
    textSizeTitle: 'అక్షరాల పరిమాణం',
    appearanceTitle: 'థీమ్',
    privacyDesignTitle: 'గోప్యత రక్షణ',
    tutorialBtn: 'గైడ్ & సహాయం తెరవండి',
    greeting:
      'నమస్తే! మీ చుట్టుపక్కల ఏదైనా సమస్య ఉందా? మాట్లాడండి, నేను రిపోర్ట్ తయారు చేయడంలో సహాయం చేస్తాను.',
  },
  kn: {
    tagline: 'ಮಾತನಾಡಿ. ಸೆರೆಹಿಡಿಯಿರಿ. ನಕ್ಷೆ ನೋಡಿ. ಪರಿಹರಿಸಿ.',
    chooseLanguageHeading: 'ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    chooseLanguageSub: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ನೀವು ಇದನ್ನು ಯಾವಾಗ ಬೇಕಾದರೂ ಬದಲಾಯಿಸಬಹುದು.',
    moreLanguagesBtn: 'ಹೆಚ್ಚು ಭಾಷೆಗಳು',
    fewerLanguagesBtn: 'ಕಡಿಮೆ ಭಾಷೆಗಳು',
    continueBtn: 'ಮುಂದುವರಿಸಿ',
    navMap: 'ನಕ್ಷೆ',
    navCommunity: 'ಸಮುದಾಯ',
    navActivity: 'ನನ್ನ ವರದಿಗಳು',
    navSettings: 'ಸೆಟ್ಟಿಂಗ್ಸ್',
    pulseBtn: 'ಪಲ್ಸ್',
    searchPlaceholder: 'ಪ್ರದೇಶ ಅಥವಾ ಸಮಸ್ಯೆ ಹುಡುಕಿ...',
    heatBtn: 'ಹೀಟ್‌ಮ್ಯಾಪ್',
    catAll: 'ಎಲ್ಲಾ',
    filterAll: 'ಎಲ್ಲಾ',
    filterOpen: 'ಸಕ್ರಿಯ',
    filterVerified: 'ದೃಢೀಕೃತ',
    nearbyIssues: 'ಹತ್ತಿರದ ಸಮಸ್ಯೆಗಳು',
    reportIssueCta: 'ಸಮಸ್ಯೆ ವರದಿ ಮಾಡಿ',
    reviewTitle: 'ಪ್ರಕಟಿಸುವ ಮೊದಲು ದೃಢೀಕರಿಸಿ',
    confirmReportBtn: 'ವರದಿ ದೃಢೀಕರಿಸಿ',
    doneBackToMapBtn: 'ಮುಗಿಯಿತು - ನಕ್ಷೆಗೆ ಹಿಂತಿರುಗಿ',
    submittedMsg: 'ಮುಗಿಯಿತು! ನಿಮ್ಮ ವರದಿಯನ್ನು ನಕ್ಷೆಗೆ ಸೇರಿಸಲಾಗಿದೆ.',
    communityTitle: 'ಸಮುದಾಯ ಸಾಕ್ಷ್ಯ',
    activityTitle: 'ಖಾಸಗಿ ಚಟುವಟಿಕೆ',
    interfaceLanguageTitle: 'ಭಾಷೆ',
    greeting:
      'ನಮಸ್ಕಾರ! ನಿಮ್ಮ ಸುತ್ತಮುತ್ತ ಸಮಸ್ಯೆ ಇದೆಯೇ? ಮಾತನಾಡಿ, ವರದಿ ತಯಾರಿಸಲು ನಾನು ಸಹಾಯ ಮಾಡುತ್ತೇನೆ.',
  },
  gu: {
    tagline: 'બોલો. ફોટો પાડો. નકશો જુઓ. ઉકેલ લાવો.',
    chooseLanguageHeading: 'તમારી ભાષા પસંદ કરો',
    chooseLanguageSub: 'તમે સેટિંગ્સમાં ગમે ત્યારે બદલી શકો છો.',
    moreLanguagesBtn: 'વધુ ભાષાઓ',
    fewerLanguagesBtn: 'ઓછી ભાષાઓ',
    continueBtn: 'આગળ વધો',
    navMap: 'નકશો',
    navCommunity: 'સમુદાય',
    navActivity: 'મારી પ્રવૃત્તિ',
    navSettings: 'સેટિંગ્સ',
    pulseBtn: 'પલ્સ',
    searchPlaceholder: 'વિસ્તાર અથવા સમસ્યા શોધો...',
    heatBtn: 'હીટમેપ',
    catAll: 'બધા',
    filterAll: 'બધા',
    filterOpen: 'સક્રિય',
    filterVerified: 'ચકાસાયેલ',
    nearbyIssues: 'નજીકની સમસ્યાઓ',
    reportIssueCta: 'સમસ્યા નોંધાવો',
    reviewTitle: 'પ્રકાશિત કરતા પહેલા ચકાસો',
    confirmReportBtn: 'રિપોર્ટ કન્ફર્મ કરો',
    doneBackToMapBtn: 'પૂર્ણ - નકશા પર પાછા જાઓ',
    submittedMsg: 'થઈ ગયું! તમારો રિપોર્ટ નકશા પર ઉમેરાયો છે.',
    communityTitle: 'સમુદાય સાક્ષી',
    activityTitle: 'ખાનગી પ્રવૃત્તિ',
    interfaceLanguageTitle: 'ભાષા',
    greeting:
      'નમસ્તે! તમારી આસપાસ કોઈ સમસ્યા છે? બસ બોલો, હું રિપોર્ટ બનાવવામાં મદદ કરીશ.',
  },
  ml: {
    tagline: 'സംസാരിക്കൂ. പകർത്തൂ. മാപ്പിൽ കാണൂ. പരിഹരിക്കൂ.',
    chooseLanguageHeading: 'നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക',
    chooseLanguageSub: 'സെറ്റിംഗുകളിൽ എപ്പോൾ വേണമെങ്കിലും മാറ്റാം.',
    moreLanguagesBtn: 'കൂടുതൽ ഭാഷകൾ',
    fewerLanguagesBtn: 'കുറവ് ഭാഷകൾ',
    continueBtn: 'തുടരുക',
    navMap: 'മാപ്പ്',
    navCommunity: 'കമ്മ്യൂണിറ്റി',
    navActivity: 'പ്രവർത്തനം',
    navSettings: 'ക്രമീകരണങ്ങൾ',
    pulseBtn: 'പൾസ്',
    searchPlaceholder: 'സ്ഥലം അല്ലെങ്കിൽ പ്രശ്നം തിരയുക...',
    heatBtn: 'ഹീറ്റ്‌മാപ്പ്',
    catAll: 'എല്ലാം',
    filterAll: 'എല്ലാം',
    filterOpen: 'സജീവം',
    filterVerified: 'സ്ഥിരീകരിച്ചത്',
    nearbyIssues: 'അടുത്തുള്ള പ്രശ്നങ്ങൾ',
    reportIssueCta: 'പ്രശ്നം അറിയിക്കുക',
    reviewTitle: 'പ്രസിദ്ധീകരിക്കുന്നതിന് മുമ്പ് പരിശോധിക്കുക',
    confirmReportBtn: 'റിപ്പോർട്ട് സ്ഥിരീകരിക്കുക',
    doneBackToMapBtn: 'പൂർത്തിയായി - മാപ്പിലേക്ക് മടങ്ങുക',
    submittedMsg: 'പൂർത്തിയായി! നിങ്ങളുടെ റിപ്പോർട്ട് മാപ്പിൽ ചേർത്തു.',
    communityTitle: 'കമ്മ്യൂണിറ്റി സാക്ഷ്യം',
    activityTitle: 'സ്വകാര്യ പ്രവർത്തനം',
    interfaceLanguageTitle: 'ഭാഷ',
    greeting:
      'നമസ്കാരം! നിങ്ങളുടെ ചുറ്റുപാടും എന്തെങ്കിലും പ്രശ്നമുണ്ടോ? സംസാരിക്കൂ, ഞാൻ സഹായിക്കാം.',
  },
  pa: {
    tagline: 'ਬੋਲੋ। ਕੈਪਚਰ ਕਰੋ। ਨਕਸ਼ਾ ਵੇਖੋ। ਹੱਲ ਪਾਓ।',
    chooseLanguageHeading: 'ਆਪਣੀ ਭਾਸ਼ਾ ਚੁਣੋ',
    chooseLanguageSub: 'ਤੁਸੀਂ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਕਦੇ ਵੀ ਬਦਲ ਸਕਦੇ ਹੋ।',
    moreLanguagesBtn: 'ਹੋਰ ਭਾਸ਼ਾਵਾਂ',
    fewerLanguagesBtn: 'ਘੱਟ ਭਾਸ਼ਾਵਾਂ',
    continueBtn: 'ਅੱਗੇ ਵਧੋ',
    navMap: 'ਨਕਸ਼ਾ',
    navCommunity: 'ਭਾਈਚਾਰਾ',
    navActivity: 'ਮੇਰੀਆਂ ਰਿਪੋਰਟਾਂ',
    navSettings: 'ਸੈਟਿੰਗਾਂ',
    pulseBtn: 'ਪਲਸ',
    searchPlaceholder: 'ਇਲਾਕਾ ਜਾਂ ਸਮੱਸਿਆ ਲੱਭੋ...',
    heatBtn: 'ਹੀਟਮੈਪ',
    catAll: 'ਸਭ',
    filterAll: 'ਸਭ',
    filterOpen: 'ਸਰਗਰਮ',
    filterVerified: 'ਤਸਦੀਕਸ਼ੁਦਾ',
    nearbyIssues: 'ਨੇੜਲੇ ਮਸਲੇ',
    reportIssueCta: 'ਸਮੱਸਿਆ ਦੱਸੋ',
    reviewTitle: 'ਪ੍ਰਕਾਸ਼ਿਤ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਜਾਂਚੋ',
    confirmReportBtn: 'ਰਿਪੋਰਟ ਪੱਕੀ ਕਰੋ',
    doneBackToMapBtn: 'ਹੋ ਗਿਆ - ਨਕਸ਼ੇ ਤੇ ਵਾਪਸ',
    submittedMsg: 'ਹੋ ਗਿਆ! ਤੁਹਾਡੀ ਰਿਪੋਰਟ ਨਕਸ਼ੇ ਤੇ ਜੋੜੀ ਗਈ ਹੈ।',
    communityTitle: 'ਭਾਈਚਾਰਕ ਗਵਾਹੀ',
    activityTitle: 'ਨਿੱਜੀ ਗਤੀਵਿਧੀ',
    interfaceLanguageTitle: 'ਭਾਸ਼ਾ',
    greeting:
      'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਤੁਹਾਡੇ ਆਲੇ-ਦੁਆਲੇ ਕੋਈ ਸਮੱਸਿਆ ਹੈ? ਬੱਸ ਬੋਲੋ, ਮੈਂ ਰਿਪੋਰਟ ਬਣਾਉਣ ਵਿੱਚ ਮਦਦ ਕਰਾਂਗਾ।',
  },
  or: {
    tagline: 'କୁହନ୍ତୁ। ଫଟୋ ଉଠାନ୍ତୁ। ମାନଚିତ୍ର ଦେଖନ୍ତୁ। ସମାଧାନ କରନ୍ତୁ।',
    chooseLanguageHeading: 'ଆପଣଙ୍କ ଭାଷା ବାଛନ୍ତୁ',
    chooseLanguageSub: 'ସେଟିଂସ୍‌ରେ ଯେକୌଣସି ସମୟରେ ବଦଳାଇ ପାରିବେ।',
    moreLanguagesBtn: 'ଅଧିକ ଭାଷା',
    fewerLanguagesBtn: 'କମ୍ ଭାଷା',
    continueBtn: 'ଆଗକୁ ବଢନ୍ତୁ',
    navMap: 'ମାନଚିତ୍ର',
    navCommunity: 'ସମ୍ପ୍ରଦାୟ',
    navActivity: 'ମୋ ରିପୋର୍ଟ',
    navSettings: 'ସେଟିଂସ୍',
    pulseBtn: 'ପଲ୍ସ',
    searchPlaceholder: 'ଅଞ୍ଚଳ କିମ୍ବା ସମସ୍ୟା ଖୋଜନ୍ତୁ...',
    heatBtn: 'ହିଟ୍‌ମ୍ୟାପ୍',
    catAll: 'ସବୁ',
    filterAll: 'ସବୁ',
    filterOpen: 'ସକ୍ରିୟ',
    filterVerified: 'ଯାଞ୍ଚ ହୋଇଛି',
    nearbyIssues: 'ପାଖାପାଖି ସମସ୍ୟା',
    reportIssueCta: 'ସମସ୍ୟା ଜଣାନ୍ତୁ',
    reviewTitle: 'ପ୍ରକାଶ ପୂର୍ବରୁ ଯାଞ୍ଚ କରନ୍ତୁ',
    confirmReportBtn: 'ରିପୋର୍ଟ ନିଶ୍ଚିତ କରନ୍ତୁ',
    doneBackToMapBtn: 'ସମ୍ପୂର୍ଣ୍ଣ - ମାନଚିତ୍ରକୁ ଫେରନ୍ତୁ',
    submittedMsg: 'ହୋଇଗଲା! ଆପଣଙ୍କ ରିପୋର୍ଟ ମାନଚିତ୍ରରେ ଯୋଗ ହୋଇଛି।',
    communityTitle: 'ସମ୍ପ୍ରଦାୟ ସାକ୍ଷୀ',
    activityTitle: 'ବ୍ୟକ୍ତିଗତ କାର୍ଯ୍ୟକଳାପ',
    interfaceLanguageTitle: 'ଭାଷା',
    greeting:
      'ନମସ୍କାର! ଆପଣଙ୍କ ଆଖପାଖରେ କୌଣସି ସମସ୍ୟା ଅଛି କି? କୁହନ୍ତୁ, ମୁଁ ରିପୋର୍ଟ ତିଆରି କରିବାରେ ସାହାଯ୍ୟ କରିବି।',
  },
};

export function getUiText(code: UiLanguageCode): UiDictionary {
  return { ...BASE_EN, ...(OVERRIDES[code] ?? {}) };
}

export function getLanguageMeta(code: UiLanguageCode): LanguageOption {
  return (
    SUPPORTED_LANGUAGES.find((l) => l.code === code) ?? SUPPORTED_LANGUAGES[0]
  );
}
