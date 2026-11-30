import {
  mapIntelligenceUrgencyToUi,
  mapIssueTypeToUiCategory,
} from './civicTaxonomy';
import { redactPii } from './privacy';
import type {
  AssociatedCondition,
  CivicCategory,
  CivicIssueIntelligenceRecord,
  ClarificationChoice,
  DetectedLanguage,
  IntelligenceFieldEvidence,
  IntelligenceUrgency,
  IssueSeverity,
  IssueSubType,
  PrimaryCategoryDomain,
  SpeechMode,
  UncertainWordSpan,
  UrgencyLevel,
  VoiceAnalysis,
} from '../types/suno';

interface SubtypeRule {
  issueType: IssueSubType;
  primaryCategory: PrimaryCategoryDomain;
  strongKeywords: RegExp[];
  contextualKeywords: RegExp[];
  defaultAsset: string;
}

const SUBTYPE_RULES: SubtypeRule[] = [
  // Public Safety & Electrical immediate hazards first for strong tie-breaking
  {
    issueType: 'open_manhole',
    primaryCategory: 'Public Safety',
    defaultAsset: 'manhole',
    strongKeywords: [
      /\bopen\s*manhole\b/i,
      /\bmanhole\s*(open|missing|khula|broken|cover)/i,
      /\bkhula\s*main?hole\b/i,
      /खुला\s*मैनहोल/,
      /ম্যানহোল\s*(খোলা|ভাঙা)/,
    ],
    contextualKeywords: [/\bmanhole\b/i, /\bchamber\b/i, /मैनहोल/],
  },
  {
    issueType: 'exposed_electrical_wire',
    primaryCategory: 'Electricity and Lighting',
    defaultAsset: 'electrical wire',
    strongKeywords: [
      /\blive\s*wire\b/i,
      /\bexposed\s*(?:electrical\s*)?wire\b/i,
      /\bhanging\s*wire\b/i,
      /\bcurrent\s*aa/i,
      /\bspark(?:ing)?\b/i,
      /\belectric\s*shock\b/i,
      /बिजली\s*का\s*तार/,
      /খোলা\s*তার/,
    ],
    contextualKeywords: [/\bwires?\b/i, /\bshock\b/i, /\bcurrent\b/i],
  },
  {
    issueType: 'transformer_hazard',
    primaryCategory: 'Electricity and Lighting',
    defaultAsset: 'transformer',
    strongKeywords: [
      /\btransformer\b/i,
      /\bdb\s*box\b/i,
      /\bjunction\s*box\b/i,
      /ट्रांसफार्मर/,
    ],
    contextualKeywords: [/\bfire\b/i, /\bsmoke\b/i, /\bbijli\b/i],
  },
  {
    issueType: 'damaged_electrical_pole',
    primaryCategory: 'Electricity and Lighting',
    defaultAsset: 'electrical pole',
    strongKeywords: [
      /\b(?:electric(?:al)?|bijli)\s*pole\s*(?:lean|tilt|broken|damaged|fall)/i,
      /\bkhamb[ae]\s*(?:jhuk|toot|gir)/i,
    ],
    contextualKeywords: [/\belectrical?\s*pole\b/i],
  },
  {
    issueType: 'streetlight_failure',
    primaryCategory: 'Electricity and Lighting',
    defaultAsset: 'streetlight',
    strongKeywords: [
      /\bstreet\s*lights?\b/i,
      /\blamp\s*post\b/i,
      /\blight\s*pole\b/i,
      /\bkhamb[ae]?\b/i,
      /\bbatti\b/i,
      /स्ट्रीट\s*लाइट/,
      /খুঁটি|স্ট্রিট\s*লাইট/,
      /खंभ[ाे]/,
      /बत्ती\s*(बंद|खराब)/,
      /\blight\s*(?:band|kharab|kharaab|off|not\s*working|flicker|broken|fuse)/i,
      /\bbulb\b/i,
    ],
    contextualKeywords: [/\bandher[ae]\b/i, /\bpitch\s*dark\b/i, /अंधेरा/, /অন্ধকার/, /\bbijli\b/i],
  },
  {
    issueType: 'fallen_tree',
    primaryCategory: 'Public Safety',
    defaultAsset: 'tree',
    strongKeywords: [
      /\bfallen\s*tree\b/i,
      /\bped\s*gir/i,
      /पेड़\s*गिर/,
      /গাছ\s*পড়ে/,
    ],
    contextualKeywords: [/\bbranch\b/i, /\btree\b/i],
  },
  {
    issueType: 'dangerous_debris',
    primaryCategory: 'Public Safety',
    defaultAsset: 'roadway debris',
    strongKeywords: [
      /\bcollapsed\s*wall\b/i,
      /\bdangerous\s*debris\b/i,
      /\bglass\s*(?:broken|shatter)/i,
    ],
    contextualKeywords: [/\bdebris\b/i, /\baccident\b/i],
  },

  // Roads and Mobility
  {
    issueType: 'pothole',
    primaryCategory: 'Roads and Mobility',
    defaultAsset: 'road',
    strongKeywords: [
      /\bpotholes?\b/i,
      /\bpot\s*holes?\b/i,
      /\bgaddh[ae]?\b/i,
      /\bgadd[ae]\b/i,
      /\bkhadd[ae]?\b/i,
      /गड्ढ[ाे]/,
      /खड्ड[ाे]/,
      /গর্ত/,
    ],
    contextualKeywords: [/\broad\s*pe\b/i, /\btyre\b/i, /\bscooter\b/i, /\bbike\b/i, /\bsadak\b/i],
  },
  {
    issueType: 'cracked_road',
    primaryCategory: 'Roads and Mobility',
    defaultAsset: 'road surface',
    strongKeywords: [
      /\bcracked?\s*road\b/i,
      /\broad\s*crack/i,
      /\bsadak\s*darar\b/i,
    ],
    contextualKeywords: [/\basphalt\b/i, /\bcrack\b/i],
  },
  {
    issueType: 'damaged_road_surface',
    primaryCategory: 'Roads and Mobility',
    defaultAsset: 'road surface',
    strongKeywords: [
      /\bsadak\s*(?:toot|kharab|kharaab|kacha|broken)/i,
      /\broad\s*(?:toot|kharab|kharaab|broken|damaged|uneven|caved|sunk)/i,
      /सड़क\s*(?:टूटी|खराब|धंस)/,
      /रस्ता\s*(?:खराब|तुटलेला)/,
      /রাস্তা\s*(?:ভাঙা|খারাপ)/,
      /खड्डे|ખાડો|குழி|കുഴി/,
    ],
    contextualKeywords: [/\basphalt\b/i, /\bsurface\b/i],
  },
  {
    issueType: 'broken_footpath',
    primaryCategory: 'Roads and Mobility',
    defaultAsset: 'footpath',
    strongKeywords: [
      /\bfootpath\b/i,
      /\bsidewalk\b/i,
      /\bpavement\b/i,
      /\bslabs?\s*(?:broken|missing|toot)/i,
      /फुटपाथ/,
      /ফুটপাথ/,
      /\bwalking\s*path\b/i,
      /\bpatr[iy]\b/i,
    ],
    contextualKeywords: [/\bwalk\b/i, /\bpedestrian\b/i, /\btiles?\b/i, /\bcurb\b/i],
  },
  {
    issueType: 'traffic_signal_failure',
    primaryCategory: 'Roads and Mobility',
    defaultAsset: 'traffic signal',
    strongKeywords: [
      /\btraffic\s*(?:signal|light)\s*(?:off|broken|not\s*working|fail|band)/i,
      /\bsignal\s*(?:band|kharab|fail)/i,
    ],
    contextualKeywords: [/\btraffic\s*signal\b/i, /\bred\s*light\b/i],
  },
  {
    issueType: 'missing_road_sign',
    primaryCategory: 'Roads and Mobility',
    defaultAsset: 'road sign',
    strongKeywords: [
      /\bmissing\s*(?:road|traffic)?\s*sign/i,
      /\bno\s*(?:warning|speed\s*breaker)\s*sign/i,
    ],
    contextualKeywords: [/\bsignboard\b/i],
  },
  {
    issueType: 'road_obstruction',
    primaryCategory: 'Roads and Mobility',
    defaultAsset: 'roadway',
    strongKeywords: [
      /\broad\s*(?:blocked|obstructed|encroach)/i,
      /\bbarricade\s*left\b/i,
      /\bpassage\s*blocked\b/i,
    ],
    contextualKeywords: [/\bbloque\b/i, /\bobstruct/i],
  },

  // Water and Drainage
  {
    issueType: 'sewage_overflow',
    primaryCategory: 'Water and Drainage',
    defaultAsset: 'sewer line',
    strongKeywords: [
      /\bsew(?:er|age)\s*(?:overflow|spill|back|leak|bhar)/i,
      /\bgatar\s*(?:beh|overflow|bahar)/i,
      /\bsewage\b/i,
      /सीवर\s*(?:बह|ओवरफ्लो|जाम)/,
    ],
    contextualKeywords: [/\bganda\s*paani\b/i, /\bdirty\s*water\b/i, /\bfoul\b/i],
  },
  {
    issueType: 'overflowing_drain',
    primaryCategory: 'Water and Drainage',
    defaultAsset: 'drain',
    strongKeywords: [
      /\bdrain(?:age)?\s*overflow/i,
      /\bnaal[iy]\s*(?:overflow|bah|udhal|upar)/i,
      /नाली\s*(?:ओवरफ्लो|बह)/,
    ],
    contextualKeywords: [/\bdrain\b/i, /\bnaali\b/i],
  },
  {
    issueType: 'blocked_drain',
    primaryCategory: 'Water and Drainage',
    defaultAsset: 'drain',
    strongKeywords: [
      /\bblocked\s*drain\b/i,
      /\bdrain(?:age)?\s*(?:block|clog|jam|jaam|choke)/i,
      /\bnaal[iy]\s*(?:jaam|jam|band|bhar)/i,
      /\bnal[iy]\s*(?:jaam|jam|band|overflow|bhar)/i,
      /\bnaal[iy]\b/i,
      /\bnala\b/i,
      /नाली\s*(?:जाम|बंद|भरी|ओवरफ्लो)/,
      /নর্দমা|ড্রেন\s*(?:জাম|বন্ধ)/,
      /\bgutter\b|\bgatar\b|गटर/,
    ],
    contextualKeywords: [/\bmosquit/i, /\bsilt\b/i, /\bdrain/i],
  },
  {
    issueType: 'water_leak',
    primaryCategory: 'Water and Drainage',
    defaultAsset: 'water pipeline',
    strongKeywords: [
      /\bwater\s*leak(?:age|ing)?\b/i,
      /\bpipe\s*(?:leak|burst|broken|toot|phoot|fata)/i,
      /\bpipeline\b/i,
      /\bpaani\s*(?:beh|leak|waste|barbaad|nikal|tapak)/i,
      /\bpani\s*(?:beh|leak|waste|barbaad|nikal)/i,
      /पानी\s*(?:बह|लीक|टपक)/,
      /पाइप\s*(?:फट|टूट|लीक)/,
      /পাইপ\s*(?:ফাটা|লিক)/,
      /\bjal\s*board\b/i,
      /\bwater\s*spray/i,
    ],
    contextualKeywords: [/\bvalve\b/i, /\btank[iy]\b/i, /\brisav\b/i, /\bsupply\b/i],
  },
  {
    issueType: 'water_quality_issue',
    primaryCategory: 'Water and Drainage',
    defaultAsset: 'water supply',
    strongKeywords: [
      /\bdirty\s*(?:tap|drinking)\s*water\b/i,
      /\bcontaminated\s*water\b/i,
      /\bganda\s*peene\s*ka\s*paani\b/i,
    ],
    contextualKeywords: [/\btap\s*water\b/i, /\bdrinking\s*water\b/i],
  },
  {
    issueType: 'waterlogging',
    primaryCategory: 'Water and Drainage',
    defaultAsset: 'roadway drainage',
    strongKeywords: [
      /\bwater\s*log(?:ging|ged)?\b/i,
      /\bstanding\s*water\b/i,
      /\bpaani\s*(?:bhar|jama|ruka|bhara)\b/i,
      /\bpani\s*(?:bhar|jama|ruka|bhara)\b/i,
      /\bjalbharav\b|जलभराव|पानी\s*भर/,
      /জল\s*জমে|জলমগ্ন/,
      /\bflood(?:ed|ing)?\b/i,
    ],
    contextualKeywords: [/\bpuddle\b/i, /\bkneedeep\b/i, /\bbaarish\b/i],
  },

  // Waste and Cleanliness
  {
    issueType: 'overflowing_bin',
    primaryCategory: 'Waste and Cleanliness',
    defaultAsset: 'garbage bin',
    strongKeywords: [
      /\boverflowing\s*(?:dust)?bin\b/i,
      /\bdustbin\s*(?:full|bhar|overflow)/i,
      /\bkachr[ae]\s*dabba\b/i,
    ],
    contextualKeywords: [/\bdustbin\b/i, /\bbin\b/i],
  },
  {
    issueType: 'construction_waste',
    primaryCategory: 'Waste and Cleanliness',
    defaultAsset: 'public roadside',
    strongKeywords: [
      /\bmalb[ae]\b/i,
      /\bconstruction\s*(?:waste|debris|rubble)\b/i,
      /मलबा/,
    ],
    contextualKeywords: [/\bbricks?\b/i, /\bsand\b/i, /\bcement\b/i],
  },
  {
    issueType: 'missed_waste_collection',
    primaryCategory: 'Waste and Cleanliness',
    defaultAsset: 'waste collection',
    strongKeywords: [
      /\bgarbage\s*(?:truck|van|gaadi)\s*(?:not\s*come|nahi\s*aayi|missed)/i,
      /\bkachr[ae]\s*(?:gaadi|nahi\s*utha)/i,
    ],
    contextualKeywords: [/\bsafai\b/i],
  },
  {
    issueType: 'illegal_dumping',
    primaryCategory: 'Waste and Cleanliness',
    defaultAsset: 'street corner / dumping spot',
    strongKeywords: [
      /\billegal\s*dump(?:ing)?\b/i,
      /\bgarbage\s*pile\b/i,
      /\bkachr[ae]\s*ka\s*dher\b/i,
      /\bgarbage\b|\btrash\b|\bwaste\b/i,
      /\bkachr[ae]\b|\bkood[ae]\b|\bkud[ae]\b/i,
      /कचरा|कूड़[ाे]/,
      /আবর্জনা|ময়লা/,
    ],
    contextualKeywords: [/\bghanda\b/i, /\bbadboo\b/i, /\bstink\b/i, /बदबू/],
  },

  // Public Spaces & Environment
  {
    issueType: 'damaged_park',
    primaryCategory: 'Public Spaces',
    defaultAsset: 'public park',
    strongKeywords: [/\bpark\s*(?:broken|damaged|kharab|toot)/i, /\bbenches?\s*(?:broken|toot)/i],
    contextualKeywords: [/\bpublic\s*park\b/i, /\bswings?\b/i],
  },
  {
    issueType: 'damaged_public_toilet',
    primaryCategory: 'Public Spaces',
    defaultAsset: 'public toilet',
    strongKeywords: [/\bpublic\s*toilet\b/i, /\bshauchalay\b/i, /शौचालय/],
    contextualKeywords: [/\btoilet\b/i, /\bwashing\b/i],
  },
  {
    issueType: 'damaged_bus_stop',
    primaryCategory: 'Public Spaces',
    defaultAsset: 'bus stop',
    strongKeywords: [/\bbus\s*(?:stop|shelter|stand)\s*(?:broken|damaged|toot)/i],
    contextualKeywords: [/\bbus\s*shelter\b/i],
  },
  {
    issueType: 'air_pollution',
    primaryCategory: 'Environment',
    defaultAsset: 'air quality',
    strongKeywords: [
      /\bgarbage\s*burning\b/i,
      /\bsmoke\b|\bdhuan\b/i,
      /\bair\s*pollution\b/i,
      /धुआं/,
    ],
    contextualKeywords: [/\bburning\b/i, /\bsmog\b/i],
  },
  {
    issueType: 'noise_pollution',
    primaryCategory: 'Environment',
    defaultAsset: 'ambient noise',
    strongKeywords: [/\bnoise\s*pollution\b/i, /\bloudspeaker\b/i, /\bdj\s*noise\b/i],
    contextualKeywords: [/\bloud\s*noise\b/i],
  },
  {
    issueType: 'damaged_public_greenery',
    primaryCategory: 'Environment',
    defaultAsset: 'street trees / greenery',
    strongKeywords: [/\billegal\s*tree\s*cutting\b/i, /\bcutting\s*trees\b/i],
    contextualKeywords: [/\bgreenery\b/i],
  },
];

const LOCATION_PATTERNS: RegExp[] = [
  /\b(?:near|outside|opposite|behind|beside|front\s+of|in\s+front\s+of|at)\s+([a-zA-Z0-9\u0900-\u09FF\s'-]{3,38}?)(?=[,.]|$|\b(?:aur|and|hai|pe|par|mein|where|which|that)\b)/gi,
  /([a-zA-Z0-9\u0900-\u09FF\s'-]{3,34}?)\s+(?:ke\s+(?:paas|samne|saamne|bahar|peeche|bagal\s+mein|corner\s+par)|par|pe)\b/gi,
  /([a-zA-Z0-9\u0900-\u09FF\s'-]{3,32}?)\s*(?:के\s+(?:पास|सामने|बाहर|पीछे))\b/g,
  /\b((?:sector|block|phase|ward|lane|gali|street|road|marg|chowk|gate|metro|school|hospital|park|market|mandir|masjid|temple|stand|colony|enclave)\s*[a-zA-Z0-9-]*)\b/gi,
];

const HINGLISH_MARKERS = [
  /\b(yahan|wahan|idhar|udhar|aas-paas|aaspas|sadak|road\s*pe|paas|bahar|samne|peeche)\b/i,
  /\b(hai|hain|nahi|nahin|aur|mein|pe|par|ko|se|ka|ki|ke|bhai|bhaiya|didi|sir|madam)\b/i,
  /\b(baarish|paani|pani|bhar\s*jaata|bhar\s*gaya|jaata|dikhai|deta|toot|gaya|rahi|raha|raat|din)\b/i,
  /\b(gaddha|kachra|kooda|naali|jaam|kharaab|kharab|badboo|bijli|batti)\b/i,
];

const CONCRETE_DANGER_PATTERNS: Array<{ pattern: RegExp; weight: number; reason: string }> = [
  {
    pattern:
      /\b(open\s*manhole|khula\s*main?hole|live\s*wire|exposed\s*wire|current\s*aa|spark(?:ing)?|electric\s*shock|collapsed\s*wall|fallen\s*tree)\b|खुला\s*मैनहोल|बिजली\s*का\s*तार|करंट/i,
    weight: 4,
    reason: 'Concrete physical or electrical safety hazard reported',
  },
  {
    pattern:
      /\b(accident|gir\s*gaya|fall|fell|injur|hurt|crash|hospital|ambulance|school|bacch[ae]|children)\b|गिर|चोट|अस्पताल|स्कूल|बच्च/i,
    weight: 3,
    reason: 'Direct pedestrian, student, or traffic safety impact noted',
  },
  {
    pattern:
      /\b(raat\s*ko|dikhai\s*nahi|pitch\s*dark|andher[ae]|at\s*night|darkness)\b|रात|दिखाई\s*नहीं|अंधेरा|অন্ধকার/i,
    weight: 2,
    reason: 'Poor visibility or nighttime hazard condition reported',
  },
  {
    pattern:
      /\b(baarish|rain|paani\s*bhar|water\s*log|slip|skid|flood)\b|बारिश|पानी\s*भर|जलभराव|জল\s*জমে/i,
    weight: 2,
    reason: 'Water accumulation / slippery surface condition noted',
  },
];

const EXAGGERATED_OR_INTENSITY_WORDS =
  /\b(bahut\s*bada|huge|deep|gehra|terrible|worst|massive|extreme)\b|गहरा|बड़ा/i;

const NOISE_MARKERS = /\[inaudible\]|\[noise\]|\?\?\?|\.\.\./i;
const VAGUE_WORDS =
  /^(kuch|something|anything|toot|hua|hai|yahan|wahan|uh+|hmm+|\.\.\.|\[inaudible\]|\[noise\])$/i;

export function detectLanguage(text: string): DetectedLanguage {
  const trimmed = text.trim();
  if (!trimmed) return 'hinglish';

  if (/[\u0B80-\u0BFF]/.test(trimmed)) return 'tamil';
  if (/[\u0C00-\u0C7F]/.test(trimmed)) return 'telugu';
  if (/[\u0980-\u09FF]/.test(trimmed)) return 'bengali';
  if (/[\u0C80-\u0CFF]/.test(trimmed)) return 'kannada';
  if (/[\u0A80-\u0AFF]/.test(trimmed)) return 'gujarati';
  if (/[\u0D00-\u0D7F]/.test(trimmed)) return 'malayalam';
  if (/[\u0A00-\u0A7F]/.test(trimmed)) return 'punjabi';
  if (/[\u0B00-\u0B7F]/.test(trimmed)) return 'odia';

  if (/[\u0900-\u097F]/.test(trimmed)) {
    const marathiHints = /(आहे|नाही|रस्ता|खड्डा|पाणी|येथे|तुटलेला|गटार|लवकर)/;
    return marathiHints.test(trimmed) ? 'marathi' : 'hindi';
  }

  let hinglishHits = 0;
  for (const re of HINGLISH_MARKERS) {
    if (re.test(trimmed)) hinglishHits += 1;
  }

  if (hinglishHits >= 1) return 'hinglish';
  return 'english';
}

export function classifyCivicIssue(text: string): {
  category: CivicCategory;
  primaryCategory: PrimaryCategoryDomain;
  issueType: IssueSubType;
  affectedAsset: string | null;
  confidence: number;
  runnerUp?: {
    primaryCategory: PrimaryCategoryDomain;
    issueType: IssueSubType;
    score: number;
  };
} {
  const scored: Array<{ rule: SubtypeRule; score: number }> = [];

  for (const rule of SUBTYPE_RULES) {
    let score = 0;
    for (const re of rule.strongKeywords) {
      if (re.test(text)) score += 5;
    }
    for (const re of rule.contextualKeywords) {
      if (re.test(text)) score += 1.5;
    }
    if (score > 0) {
      scored.push({ rule, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  const top = scored[0];
  const second = scored[1];

  if (!top || top.score < 2) {
    return {
      category: 'other',
      primaryCategory: 'Other',
      issueType: 'unknown_issue',
      affectedAsset: null,
      confidence: 0.35,
    };
  }

  const confidence = Math.min(0.96, 0.58 + top.score * 0.06);
  const uiCategory = mapIssueTypeToUiCategory(
    top.rule.issueType,
    top.rule.primaryCategory,
  );

  return {
    category: uiCategory,
    primaryCategory: top.rule.primaryCategory,
    issueType: top.rule.issueType,
    affectedAsset: top.rule.defaultAsset,
    confidence: Number(confidence.toFixed(2)),
    runnerUp:
      second && second.score >= 3 && second.rule.issueType !== top.rule.issueType
        ? {
            primaryCategory: second.rule.primaryCategory,
            issueType: second.rule.issueType,
            score: second.score,
          }
        : undefined,
  };
}

export function extractLocationClues(text: string): string[] {
  const clues = new Set<string>();
  const stopWords = new Set([
    'yahan',
    'wahan',
    'idhar',
    'udhar',
    'here',
    'there',
    'problem',
    'issue',
    'pothole',
    'garbage',
    'kachra',
    'paani',
    'light',
    'baat',
  ]);

  for (const pattern of LOCATION_PATTERNS) {
    const regex = new RegExp(pattern.source, pattern.flags);
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      const candidate = (match[1] ?? match[0])
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/^(?:the|a|an|ek|koi|yahan|wahan)\s+/i, '');

      if (
        candidate.length >= 3 &&
        candidate.length <= 42 &&
        !stopWords.has(candidate.toLowerCase())
      ) {
        clues.add(candidate);
      }
    }
  }

  if (clues.size === 0 && /\broad\s*pe\b|\byahan\s*road\b|सड़क\s*पर/i.test(text)) {
    clues.add('Roadside (landmark not named)');
  }

  return Array.from(clues).slice(0, 3);
}

export function extractAssociatedConditions(
  text: string,
  issueType: IssueSubType,
): {
  conditions: AssociatedCondition[];
  environmentalContext: string[];
  temporalClues: string[];
  recurringHint: boolean;
  worseningHint: boolean;
  affectedUsers: string[];
  safetyNotice?: string;
} {
  const conditions = new Set<AssociatedCondition>();
  const environmentalContext: string[] = [];
  const temporalClues: string[] = [];
  const affectedUsers = new Set<string>();

  if (
    issueType === 'waterlogging' ||
    /\b(baarish|rain|monsoon|wet|water\s*log|paani\s*bhar|paani\s*jama)\b|बारिश|पानी\s*भर|জল\s*জমে/i.test(
      text,
    )
  ) {
    conditions.add('waterlogging');
    environmentalContext.push('Monsoon / rain water accumulation');
  }
  if (
    /\b(raat|night|dark|andher[ae]|evening|shaam|dikhai\s*nahi)\b|रात|शाम|अंधेरा|অন্ধকার/i.test(
      text,
    )
  ) {
    conditions.add('poor_visibility');
    environmentalContext.push('Low visibility at night');
  }
  if (/\b(smell|stink|badboo|foul|rotten|gandha)\b|बदबू|গন্ধ/i.test(text)) {
    conditions.add('foul_odor');
  }
  if (/\b(block|obstruct|encroach|choked|band|rasta\s*band)\b/i.test(text)) {
    conditions.add('physical_obstruction');
  }
  if (
    /\b(traffic|jam|busy\s*road|main\s*road|commuter|vehicle|car|scooter|bike|bus)\b/i.test(
      text,
    )
  ) {
    conditions.add('traffic_disruption');
    environmentalContext.push('High foot or vehicle traffic zone');
    affectedUsers.add('commuters');
  }
  if (
    /\b(footpath|walk|pedestrian|school|bacch[ae]|children|kids|elderly|senior)\b|स्कूल|बच्च/i.test(
      text,
    )
  ) {
    conditions.add('pedestrian_risk');
    if (/\b(school|bacch[ae]|children|kids)\b|स्कूल|बच्च/i.test(text)) {
      affectedUsers.add('schoolchildren');
    } else {
      affectedUsers.add('pedestrians');
    }
  }
  if (
    issueType === 'exposed_electrical_wire' ||
    issueType === 'transformer_hazard' ||
    /\b(live\s*wire|exposed\s*wire|current|spark|shock|voltage)\b|करंट|बिजली\s*का\s*तार/i.test(
      text,
    )
  ) {
    conditions.add('electrical_risk');
  }
  if (
    issueType === 'sewage_overflow' ||
    issueType === 'water_quality_issue' ||
    /\b(sewage|contamina|dirty\s*water|toxic|ganda\s*paani)\b/i.test(text)
  ) {
    conditions.add('contamination');
  }

  const timeMatches = text.match(
    /\b(\d+\s*(?:din|days?|weeks?|haft[ae]|months?|mahine)|subah|shaam|kal|since\s+\w+|teen\s+din)\b/gi,
  );
  if (timeMatches) {
    for (const m of timeMatches) temporalClues.push(m);
  }

  const recurringHint =
    /\b(baar\s*baar|every\s*(?:rain|monsoon|week|time)|again\s*and\s*again|recurring|har\s*(?:baar|baarish|hafte)|phir\s*se)\b|बार-बार|हर\s*बारिश/i.test(
      text,
    );
  if (recurringHint) conditions.add('recurring');

  const worseningHint =
    /\b(worsen|worse|getting\s*bigger|bada\s*ho\s*gaya|fael|spread|increasing)\b|बढ़\s*रहा/i.test(
      text,
    );
  if (worseningHint) conditions.add('worsening');

  let safetyNotice: string | undefined;
  if (
    issueType === 'open_manhole' ||
    issueType === 'exposed_electrical_wire' ||
    issueType === 'transformer_hazard' ||
    /\b(live\s*wire|exposed\s*wire|current\s*aa|spark|electric\s*shock|open\s*manhole|khula\s*main?hole)\b|करंट|मैनहोल/i.test(
      text,
    )
  ) {
    safetyNotice =
      'Safety notice: Stay clear of live wires or open manholes. SUNO records civic evidence and does not dispatch emergency services; dial 112 or utility helpline 1912 for immediate danger.';
  }

  return {
    conditions: Array.from(conditions),
    environmentalContext: Array.from(new Set(environmentalContext)),
    temporalClues: Array.from(new Set(temporalClues)).slice(0, 3),
    recurringHint,
    worseningHint,
    affectedUsers: Array.from(affectedUsers),
    safetyNotice,
  };
}

export function extractContextDetails(text: string): {
  environmentalContext: string[];
  temporalClues: string[];
  recurringHint: boolean;
  safetyNotice?: string;
} {
  const res = extractAssociatedConditions(text, 'unknown_issue');
  return {
    environmentalContext: res.environmentalContext,
    temporalClues: res.temporalClues,
    recurringHint: res.recurringHint,
    safetyNotice: res.safetyNotice,
  };
}

export function extractSeverityAndUrgency(
  text: string,
  issueType: IssueSubType,
  conditions: AssociatedCondition[],
): {
  severity: IssueSeverity;
  intelligenceUrgency: IntelligenceUrgency;
  uiUrgency: UrgencyLevel;
  reasons: string[];
} {
  let dangerScore = 0;
  const reasons: string[] = [];

  for (const sig of CONCRETE_DANGER_PATTERNS) {
    if (sig.pattern.test(text)) {
      dangerScore += sig.weight;
      reasons.push(sig.reason);
    }
  }

  const hasExaggerationOnly = EXAGGERATED_OR_INTENSITY_WORDS.test(text);

  let severity: IssueSeverity = 'minor';
  if (
    issueType === 'open_manhole' ||
    issueType === 'exposed_electrical_wire' ||
    issueType === 'transformer_hazard'
  ) {
    severity = 'critical';
  } else if (dangerScore >= 4 || (hasExaggerationOnly && dangerScore >= 2)) {
    severity = 'severe';
  } else if (dangerScore >= 2 || hasExaggerationOnly || conditions.length >= 2) {
    severity = 'moderate';
  } else if (!text.trim()) {
    severity = 'unknown';
  }

  // Rule: Do not assign immediate_safety_concern on exaggerated wording alone.
  let intelligenceUrgency: IntelligenceUrgency = 'normal';
  if (
    issueType === 'open_manhole' ||
    issueType === 'exposed_electrical_wire' ||
    issueType === 'transformer_hazard' ||
    conditions.includes('electrical_risk')
  ) {
    intelligenceUrgency = 'immediate_safety_concern';
  } else if (dangerScore >= 4) {
    intelligenceUrgency = 'urgent';
  } else if (!text.trim()) {
    intelligenceUrgency = 'unknown';
  } else if (dangerScore === 0) {
    intelligenceUrgency = 'normal';
  }

  const uiUrgency = mapIntelligenceUrgencyToUi(intelligenceUrgency, severity);
  return { severity, intelligenceUrgency, uiUrgency, reasons };
}

export function extractUrgency(text: string): {
  urgency: UrgencyLevel;
  reasons: string[];
} {
  const cls = classifyCivicIssue(text);
  const cond = extractAssociatedConditions(text, cls.issueType);
  const res = extractSeverityAndUrgency(text, cls.issueType, cond.conditions);
  return { urgency: res.uiUrgency, reasons: res.reasons };
}

export function computeUncertainSpans(
  transcript: string,
  asrConfidence: number,
  noisyAudioFlag: boolean,
): UncertainWordSpan[] {
  const parts = transcript.split(/(\s+)/);
  return parts
    .filter((p) => p.length > 0)
    .map((part) => {
      if (/^\s+$/.test(part)) return { text: part, uncertain: false };
      const cleanToken = part.replace(/^[,.!?;:]+|[,.!?;:]+$/g, '');
      const hasNoiseToken = NOISE_MARKERS.test(part);
      const isVagueInNoise =
        (noisyAudioFlag || asrConfidence < 0.7) && VAGUE_WORDS.test(cleanToken);
      return {
        text: part,
        uncertain: hasNoiseToken || isVagueInNoise,
      };
    });
}

function buildFriendlySummary(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean || clean.length < 4) return '';
  if (clean.length <= 165) {
    return clean.charAt(0).toUpperCase() + clean.slice(1);
  }
  const truncated = clean.slice(0, 160).replace(/\s+\S*$/, '');
  return `${truncated}...`;
}

export function analyzeVoiceTranscript(
  transcript: string,
  options?: {
    asrConfidence?: number;
    noisyAudioFlag?: boolean;
    speechMode?: SpeechMode;
    autoRedactPii?: boolean;
    imageCount?: number;
    locationLabel?: string;
  },
): VoiceAnalysis {
  const rawTranscript = transcript.trim();
  const speechMode = options?.speechMode ?? 'live_mic';
  const asrConfidence = options?.asrConfidence ?? 0.88;
  const noisyAudioFlag = options?.noisyAudioFlag ?? false;
  const shouldRedact = options?.autoRedactPii ?? true;
  const imageCount = options?.imageCount ?? 0;

  const { sanitized, redactedItems } = shouldRedact
    ? redactPii(rawTranscript)
    : { sanitized: rawTranscript, redactedItems: [] };

  const detectedLanguage = detectLanguage(rawTranscript);
  const classification = classifyCivicIssue(rawTranscript);
  const locationClues = extractLocationClues(sanitized);
  const contextRes = extractAssociatedConditions(sanitized, classification.issueType);
  const sevUrg = extractSeverityAndUrgency(
    sanitized,
    classification.issueType,
    contextRes.conditions,
  );

  const uncertainSpans = computeUncertainSpans(
    sanitized,
    asrConfidence,
    noisyAudioFlag,
  );

  const tokens = sanitized
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);

  const hasNoiseMarker = NOISE_MARKERS.test(sanitized);
  const missingProblem =
    imageCount === 0 && classification.category === 'other' && tokens.length < 5;
  const missingLocationHint =
    locationClues.length === 0 || locationClues[0].startsWith('Roadside');

  const isTooShort = imageCount === 0 && tokens.length < 3;
  const lowAsr = asrConfidence < 0.5;
  const isNoisyOrUnclear =
    noisyAudioFlag || hasNoiseMarker || isTooShort || lowAsr || missingProblem;

  // Symptom vs cause disambiguation: standing water without named drain/pipe/rain cause
  const isUnexplainedWaterlogging =
    classification.issueType === 'waterlogging' &&
    !/\b(baarish|rain|monsoon|naal[iy]|drain|sewer|pipe|leak)\b|बारिश|नाली|पाइप/i.test(
      rawTranscript,
    );

  let needsClarification = classification.issueType === 'unknown_issue' || isUnexplainedWaterlogging;
  let clarificationQuestion: string | null = null;
  let alternativeCandidate: CivicIssueIntelligenceRecord['alternative_candidate'] =
    classification.runnerUp
      ? {
          primary_category: classification.runnerUp.primaryCategory,
          issue_type: classification.runnerUp.issueType,
          reason: 'Also partially matches wording in the resident description.',
        }
      : null;
  let clarificationChoices: ClarificationChoice[] | undefined;

  if (isUnexplainedWaterlogging) {
    needsClarification = true;
    clarificationQuestion =
      'Is this standing water due to rainfall, a blocked drain, or a leaking water pipe?';
    alternativeCandidate = {
      primary_category: 'Water and Drainage',
      issue_type: 'blocked_drain',
      reason:
        'Standing water is a visible symptom; the underlying cause may be rainfall, blocked drain, or water leak.',
    };
    clarificationChoices = [
      {
        label: 'Blocked drain',
        appendNote: 'Drain appears blocked/clogged',
        suggestedCategory: 'blocked_drain',
        suggestedIssueType: 'blocked_drain',
      },
      {
        label: 'Leaking pipe',
        appendNote: 'Water pipe is leaking continuously',
        suggestedCategory: 'water_leak',
        suggestedIssueType: 'water_leak',
      },
      {
        label: 'Rainwater only',
        appendNote: 'Accumulated after rainfall',
        suggestedCategory: 'blocked_drain',
        suggestedIssueType: 'waterlogging',
      },
    ];
  } else if (classification.issueType === 'unknown_issue' && rawTranscript.length > 0) {
    clarificationQuestion =
      'Could you specify what civic asset is affected (e.g., road pothole, drain, streetlight, garbage, or hazard)?';
  }

  const evidence: IntelligenceFieldEvidence[] = [];
  if (sanitized) {
    evidence.push({
      field: 'issue_type',
      source: 'transcript',
      excerpt: sanitized.slice(0, 120),
    });
  }
  if (locationClues.length > 0) {
    evidence.push({
      field: 'location_clues',
      source: 'transcript',
      excerpt: locationClues.join(', '),
    });
  } else if (options?.locationLabel) {
    evidence.push({
      field: 'location_clues',
      source: 'location',
      excerpt: options.locationLabel,
    });
  }
  if (imageCount > 0) {
    evidence.push({
      field: 'supporting_visual_evidence',
      source: 'image',
      excerpt: `${imageCount} resident photo(s) attached as supporting evidence`,
    });
  }

  const intelligence: CivicIssueIntelligenceRecord = {
    primary_category: classification.primaryCategory,
    issue_type: classification.issueType,
    affected_asset: classification.affectedAsset,
    associated_conditions: contextRes.conditions,
    severity: sevUrg.severity,
    urgency: sevUrg.intelligenceUrgency,
    affected_users: contextRes.affectedUsers,
    recurrence: contextRes.recurringHint ? 'recurring' : 'unknown',
    location_clues: locationClues,
    evidence,
    confidence: Number(
      Math.min(
        asrConfidence,
        isNoisyOrUnclear ? 0.52 : classification.confidence,
      ).toFixed(2),
    ),
    needs_clarification: needsClarification,
    clarification_question: clarificationQuestion,
    alternative_candidate: alternativeCandidate,
    clarification_choices: clarificationChoices,
  };

  const aiNeedsConfirmation =
    classification.category === 'other' ||
    classification.confidence < 0.72 ||
    needsClarification;

  let unclearReason: string | undefined;
  let unclearPrompt: string | undefined;
  let followUpQuestion: string | undefined;

  if (isNoisyOrUnclear) {
    if (classification.category !== 'other' && (hasNoiseMarker || noisyAudioFlag || lowAsr)) {
      unclearReason = 'Background noise blurred part of your sentence';
      unclearPrompt =
        'Thoda shor tha, highlighted hissa saaf nahi aaya. Kya aap sirf unclear sentence dobara bol sakte hain?';
    } else if (locationClues.length > 0 && missingProblem) {
      unclearReason = 'Location heard, but issue description was unclear';
      unclearPrompt = `Jagah (${locationClues[0]}) sunai di, par problem saaf nahi aayi. Sirf problem dobara bol dein.`;
    } else {
      unclearReason = isTooShort
        ? 'Speech was too short to identify the full issue'
        : 'Background noise made parts of speech hard to hear';
      unclearPrompt =
        'Thoda shor tha, saaf sunai nahi diya. Kya aap sirf unclear hissa dobara bol sakte hain?';
    }
  } else if (clarificationQuestion) {
    followUpQuestion = clarificationQuestion;
  } else if (aiNeedsConfirmation) {
    followUpQuestion =
      'AI is unsure which category fits best. Please choose the accurate category below instead of letting SUNO guess.';
  } else if (missingLocationHint) {
    followUpQuestion =
      'Issue samajh aa gayi hai. Map par pin drag karke exact jagah confirm karein.';
  }

  const extractedProblem =
    classification.category !== 'other' ? buildFriendlySummary(sanitized) : sanitized;

  return {
    rawTranscript,
    sanitizedTranscript: sanitized,
    redactedItems,
    uncertainSpans,
    cleanedSummary: extractedProblem,
    extractedProblem,
    detectedLanguage,
    confidence: intelligence.confidence,
    isNoisyOrUnclear,
    aiNeedsConfirmation,
    unclearReason,
    unclearPrompt,
    followUpQuestion,
    missingProblem,
    missingLocationHint,
    category: classification.category,
    categoryConfidence: classification.confidence,
    locationClues,
    environmentalContext: contextRes.environmentalContext,
    temporalClues: contextRes.temporalClues,
    recurringHint: contextRes.recurringHint,
    safetyNotice: contextRes.safetyNotice,
    urgency: sevUrg.uiUrgency,
    urgencyReasons: sevUrg.reasons,
    speechMode,
    intelligence,
  };
}

export function mergePartialRepeat(
  previousTranscript: string,
  followUpTranscript: string,
): VoiceAnalysis {
  const globalNoiseRegex = new RegExp(NOISE_MARKERS.source, 'gi');
  const cleanedPrev = previousTranscript
    .replace(globalNoiseRegex, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const cleanedFollowUp = followUpTranscript
    .replace(globalNoiseRegex, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const combined = [cleanedPrev, cleanedFollowUp].filter(Boolean).join('. ');

  return analyzeVoiceTranscript(combined, {
    asrConfidence: 0.9,
    noisyAudioFlag: false,
    speechMode: 'live_mic',
  });
}
