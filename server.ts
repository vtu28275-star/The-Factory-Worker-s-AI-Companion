import express from "express";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Lazy initialization of Gemini client
let genAIClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI | null {
  if (!genAIClient && process.env.GEMINI_API_KEY) {
    genAIClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return genAIClient;
}

// ----------------------------------------------------
// In-Memory Durable State for Sriperumbudur Factory Demo
// ----------------------------------------------------

export interface NoticeAudio {
  language: "hi" | "bn" | "or" | "ta" | "te" | "en";
  audioUrl?: string; // base64 data url or mock audio
  transcript: string;
  recordedBy?: string;
  durationSec?: number;
}

export interface NoticeActionStep {
  icon: string;
  label: Record<string, string>;
  description: Record<string, string>;
}

export interface Notice {
  id: string;
  shortCode: string; // e.g. "1042"
  title: Record<string, string>; // language keyed titles
  category: "safety" | "hr" | "shift" | "health" | "emergency";
  priority: "high" | "medium" | "critical";
  departments: string[];
  validFrom: string;
  validTo: string;
  summary: Record<string, string>;
  pictogramUrl: string;
  actionSteps: NoticeActionStep[];
  audios: Record<string, NoticeAudio>;
  createdAt: string;
  author: string;
  viewsCount: number;
  audioPlaysCount: number;
  feedbackStats: { thumbsUp: number; thumbsDown: number; neededHelp: number };
}

export interface WorkerShift {
  date: string;
  dayOfWeek: string;
  shiftType: "morning" | "evening" | "night" | "general" | "off";
  shiftTime: string;
  isOvertime: boolean;
  otHours?: number;
  department: string;
  station: string;
  supervisor: string;
}

export interface WorkerProfile {
  id: string; // e.g. "W-1082"
  name: string;
  primaryLanguage: "hi" | "bn" | "or" | "ta" | "te" | "en";
  nativeState: string;
  department: string;
  line: string;
  designation: string;
  contactNumber: string;
  leaveBalance: {
    casual: number;
    sick: number;
    earned: number;
  };
  shifts: WorkerShift[];
  currentPayPeriod: {
    month: string;
    grossPay: number;
    daysWorked: number;
    otHours: number;
    otPay: number;
    netPay: number;
    deductions: number;
    disbursalDate: string;
  };
}

export interface Grievance {
  id: string;
  workerId?: string;
  isAnonymous: boolean;
  department: string;
  category: "safety_hazard" | "unpaid_ot_wage" | "supervisor_harassment" | "hostel_food_sanitation" | "medical_health" | "other";
  language: "hi" | "bn" | "or" | "ta" | "te" | "en";
  audioBase64?: string;
  originalTranscript: string;
  englishTranslation: string;
  priority: "urgent" | "normal" | "high";
  status: "submitted" | "under_investigation" | "action_taken" | "resolved";
  assignedTo?: string;
  supervisorNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsEvent {
  id: string;
  timestamp: string;
  eventType: "notice_view" | "audio_play" | "grievance_submit" | "shift_check" | "feedback";
  noticeId?: string;
  department: string;
  language: string;
  kioskId: string;
  feedbackType?: "thumbs_up" | "thumbs_down" | "need_help";
}

// Initial Sample Notices
let notices: Notice[] = [
  {
    id: "notif-001",
    shortCode: "1042",
    title: {
      en: "Mandatory Heat & Acid Gloves in Chemical Dip Line B",
      hi: "केमिकल डिप लाइन B में अनिवार्य सुरक्षा दस्ताने पहनें",
      bn: "কেমিক্যাল ডিপ লাইন B-তে সুরক্ষামূলক গ্লাভস পরা বাধ্যতামূলক",
      or: "କେମିକାଲ୍ ଡିପ୍ ଲାଇନ୍ B ରେ ସୁରକ୍ଷା ଗ୍ଲୋଭ୍ସ ପିନ୍ଧିବା ବାଧ୍ୟତାମୂଳକ",
      ta: "இரசாயன டிப் லைன் B இல் பாதுகாப்பு கையுறைகள் கட்டாயம்",
      te: "కెమికల్ డిప్ లైన్ B లో భద్రతా గ్లోవ్స్ ధరించడం తప్పనిసరి",
    },
    category: "safety",
    priority: "critical",
    departments: ["Chemical Dip Line", "Assembly Line B", "Surface Treatment"],
    validFrom: "2026-08-25",
    validTo: "2026-09-30",
    summary: {
      en: "All workers handling acid baths and degreasing tanks must inspect nitrile heavy-duty gloves for pinholes before starting work. Report damaged PPE immediately to Line Leader.",
      hi: "एसिड बाथ और डिग्रेसिंग टैंक पर काम करने वाले सभी श्रमिक काम शुरू करने से पहले नाइट्राइल दस्ताने की जांच करें। फटे दस्ताने तुरंत सुपरवाइजर को बताएं।",
      bn: "অ্যাসিড বাথ এবং ডিগ্রেসিং ট্যাঙ্কে কাজ করা সমস্ত কর্মীদের কাজ শুরু করার আগে ভারী নাইট্রাইল গ্লাভস পরীক্ষা করতে হবে। ক্ষতিগ্রস্ত গ্লাভস অবিলম্বে লাইন লিডারকে জানান।",
      or: "ଏସିଡ୍ ବାଥ୍ ଏବଂ କେମିକାଲ୍ ଟ୍ୟାଙ୍କରେ କାମ କରୁଥିବା ସମସ୍ତ ଶ୍ରମିକ କାମ ଆରମ୍ଭ କରିବା ପୂର୍ବରୁ ସୁରକ୍ଷା ଗ୍ଲୋଭ୍ସ ଯାଞ୍ଚ କରନ୍ତୁ।",
      ta: "அமிலத் தொட்டிகளில் பணிபுரியும் அனைத்து தொழிலாளர்களும் கையுறைகளை பரிசோதிக்க வேண்டும்.",
      te: "యాసిడ్ బాత్‌లు మరియు డిగ్రీసింగ్ ట్యాంకులలో పనిచేసే కార్మికులు పని ప్రారంభించే ముందు నైట్రైల్ గ్లోవ్స్‌ను పరీక్షించాలి. దెబ్బతిన్న గ్లోవ్స్‌ను వెంటనే మార్చండి.",
    },
    pictogramUrl: "https://images.unsplash.com/photo-1578496781985-4be37704e584?w=400&q=80",
    actionSteps: [
      {
        icon: "shield-alert",
        label: { en: "Inspect Gloves", hi: "दस्ताने जांचें", bn: "গ্লাভস পরীক্ষা করুন", or: "ଗ୍ଲୋଭ୍ସ ଯାଞ୍ଚ କରନ୍ତୁ", ta: "கையுறையை சோதிக்கவும்", te: "గ్లోవ్స్ తనిఖీ చేయండి" },
        description: { en: "Check for cuts or micro-tears with air squeeze", hi: "हवा भरकर देखें कहीं कोई छेद तो नहीं", bn: "বাতাস ভরে ছিদ্র আছে কিনা দেখুন", or: "କାଟ କିମ୍ବା ଛିଦ୍ର ଯାଞ୍ଚ କରନ୍ତୁ", ta: "கசிவு உள்ளதா என சரிபார்க்கவும்", te: "గాలి నొక్కి రంధ్రాలు ఉన్నాయో లేదో చూడండి" }
      },
      {
        icon: "glasses",
        label: { en: "Wear Splash Goggles", hi: "सुरक्षा चश्मा पहनें", bn: "সুরক্ষা চশমা পরুন", or: "ସୁରକ୍ଷା ଚଷମା ପିନ୍ଧନ୍ତୁ", ta: "பாதுகாப்பு கண்ணாடி அணியுங்கள்", te: "రక్షణ కళ్ళద్దాలు ధరించండి" },
        description: { en: "Keep eye protection on during chemical transfer", hi: "केमिकल डालते समय चश्मा न उतारें", bn: "কেমিক্যাল ঢালার সময় চশমা খুলে ফেলবেন না", or: "କେମିକାଲ୍ ବ୍ୟବହାର ବେଳେ ଚଷମା ଲଗାନ୍ତୁ", ta: "வேலை முடியும் வரை கழற்ற வேண்டாம்", te: "రసాయనాలు పోసేటప్పుడు కళ్ళద్దాలు తీయవద్దు" }
      },
      {
        icon: "shower-head",
        label: { en: "Emergency Eye Wash Station", hi: "आपातकालीन आईवॉश स्टेशन", bn: "জরুরী আইওয়াশ স্টেশন", or: "ଜରୁରୀକାଳୀନ ଆଖି ଧୋଇବା ସ୍ଥାନ", ta: "அவசர கண் கழுவும் இடம்", te: "అత్యవసర కన్ను కడిగే ప్రదేశం" },
        description: { en: "Pillar #14 has continuous fresh water eyewash", hi: "पिलर नंबर 14 के पास पानी का फव्वारा उपलब्ध है", bn: "পিলার ১৪ এর কাছে পরিষ্কার জল রয়েছে", or: "ଖୁମ୍ବ ନଂ ୧୪ ନିକଟରେ ପାଣି ରହିଛି", ta: "தூண் 14 அருகில் உள்ளது", te: "పిల్లర్ 14 దగ్గర మంచినీటి ఐవాష్ ఉంది" }
      }
    ],
    audios: {
      hi: {
        language: "hi",
        transcript: "ध्यान दें! केमिकल डिप लाइन बी में काम करने वाले सभी भाइयों के लिए यह जरूरी सूचना है। एसिड टैंक पर काम शुरू करने से पहले अपने रबर के दस्ताने अच्छी तरह जांच लें। यदि दस्ताने कटे-फटे हों तो तुरंत लाइन इंचार्ज से नया दस्ताना लें। पिलर नंबर 14 पर इमरजेंसी पानी की व्यवस्था है।",
        durationSec: 18,
      },
      bn: {
        language: "bn",
        transcript: "মনোযোগ দিন! কেমিক্যাল ডিপ লাইন B-তে কর্মরত সমস্ত ভাইদের জন্য এটি একটি অত্যন্ত গুরুত্বপূর্ণ সতর্কতা। অ্যাসিড বাথে কাজ শুরু করার আগে আপনার সুরক্ষা গ্লাভস পরীক্ষা করুন। কোনো ছেঁড়া থাকলে সাথে সাথে নতুন গ্লাভস চেয়ে নিন।",
        durationSec: 17,
      },
      or: {
        language: "or",
        transcript: "ଦୟାକରି ଧ୍ୟାନ ଦିଅନ୍ତୁ! କେମିକାଲ୍ ଡିପ୍ ଲାଇନ୍ B ରେ କାମ କରୁଥିବା ସମସ୍ତ ଶ୍ରମିକ ଭାଇମାନଙ୍କ ପାଇଁ ଜରୁରୀ ସୂଚନା। କାମ ଆରମ୍ଭ କରିବା ପୂର୍ବରୁ ସୁରକ୍ଷା ଗ୍ଲୋଭ୍ସ ଯାଞ୍ଚ କରନ୍ତୁ ଏବଂ ଚଷମା ନିଶ୍ଚୟ ପିନ୍ଧନ୍ତୁ।",
        durationSec: 19,
      },
      ta: {
        language: "ta",
        transcript: "கவனிக்கவும்! கெமிக்கல் டிப் லைன் B தொழிலாளர்கள் வேலை தொடங்கும் முன் கையுறைகள் மற்றும் கண்ணாடிகளை அணிய வேண்டும்.",
        durationSec: 14,
      },
      te: {
        language: "te",
        transcript: "దయచేసి గమనించండి! కెమికల్ డిప్ లైన్ B లో పనిచేసే కార్మికులు పని ప్రారంభించే ముందు రసాయన రక్షణ గ్లోవ్స్ మరియు కళ్ళద్దాలు ధరించడం తప్పనిసరి. పిల్లర్ నంబర్ 14 వద్ద అత్యవసర ఐవాష్ ఉంది.",
        durationSec: 16,
      },
      en: {
        language: "en",
        transcript: "Attention all workers in Chemical Dip Line B. Ensure you inspect your chemical-resistant gloves and splash goggles before operating the acid bath tanks. Report any damage immediately.",
        durationSec: 15,
      }
    },
    createdAt: "2026-08-25T08:30:00Z",
    author: "R. Ramanathan (Safety Officer)",
    viewsCount: 342,
    audioPlaysCount: 298,
    feedbackStats: { thumbsUp: 182, thumbsDown: 8, neededHelp: 14 }
  },
  {
    id: "notif-002",
    shortCode: "1055",
    title: {
      en: "Bus Route 4 & 7 Timings Changed for Night Shift",
      hi: "नाइट शिफ्ट के लिए बस रूट 4 और 7 का समय बदला",
      bn: "নাইট শিফটের জন্য বাস রুট ৪ ও ৭ এর সময় পরিবর্তন হয়েছে",
      or: "ରାତି ଶିଫ୍ଟ ପାଇଁ ବସ୍ ରୁଟ୍ ୪ ଏବଂ ୭ ସମୟ ବଦଳିଲା",
      ta: "இரவு ஷிப்ட் பேருந்து வழித்தடம் 4 & 7 நேரம் மாற்றம்",
    },
    category: "hr",
    priority: "medium",
    departments: ["All Departments", "Stamping", "Assembly", "Paint Shop"],
    validFrom: "2026-08-28",
    validTo: "2026-09-15",
    summary: {
      en: "Due to highway maintenance on NH-48 near Sunguvarchatram, Bus Route 4 (Kanchipuram hostel) and Route 7 (Oragadam) will arrive 20 minutes earlier at 08:40 PM.",
      hi: "सुंगुवारचत्रम के पास रोड के काम के कारण कांचीपुरम और ओरागाडम हॉस्टल वाली बसें रात 8:40 बजे 20 मिनट पहले निकलेंगी।",
      bn: "হাইওয়ে মেরামতের কারণে কাঞ্চিপুরম হোস্টেল বাস রুট ৪ ও ৭ রাত ৮:৪০ এ ২০ মিনিট আগে পৌঁছাবে।",
      or: "ରାସ୍ତା ମରାମତି ଯୋଗୁଁ କାଞ୍ଚିପୁରମ ହଷ୍ଟେଲ ବସ୍ ରାତି ୮:୪୦ ରେ ୨୦ ମିନିଟ୍ ପୂର୍ବରୁ ଆସିବ।",
      ta: "நெடுஞ்சாலை பராமரிப்பு காரணமாக இரவு 8:40 மணிக்கு பேருந்து முன்னதாக புறப்படும்.",
    },
    pictogramUrl: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=400&q=80",
    actionSteps: [
      {
        icon: "bus",
        label: { en: "Board at 8:40 PM", hi: "8:40 बजे बस में बैठें", bn: "রাত ৮:৪০ এ বাসে উঠুন", or: "ରାତି ୮:୪୦ ରେ ବସରେ ବସନ୍ତୁ", ta: "8:40 மணிக்கு வரவும்" },
        description: { en: "Bus will not wait past 8:45 PM at gate", hi: "गेट पर बस 8:45 के बाद नहीं रुकेगी", bn: "গেট থেকে বাস ৮:৪৫ এ ছেড়ে দেবে", or: "ଗେଟ୍ ରୁ ବସ୍ ୮:୪୫ ରେ ଛାଡିବ", ta: "8:45க்கு பேருந்து புறப்படும்" }
      },
      {
        icon: "badge-check",
        label: { en: "Show Factory ID", hi: "अपना आईडी कार्ड दिखाएं", bn: "আইডি কার্ড দেখান", or: "ଆଇଡି କାର୍ଡ଼ ଦେଖାନ୍ତୁ", ta: "அடையாள அட்டை காட்டவும்" },
        description: { en: "New RFID scanner installed on bus doors", hi: "बस के दरवाजे पर कार्ड टच करें", bn: "বাসের দরজায় কার্ড স্ক্যান করুন", or: "ବସ୍ ଦ୍ୱାରରେ କାର୍ଡ଼ ସ୍କାନ୍ କରନ୍ତୁ", ta: "ஸ்கேனர் மூலம் சரிபார்க்கவும்" }
      }
    ],
    audios: {
      hi: {
        language: "hi",
        transcript: "हॉस्टल में रहने वाले सभी भाइयों के लिए जरूरी सूचना। सुंगुवारचत्रम हाईवे पर काम चलने के कारण नाइट शिफ्ट की बस नंबर 4 और 7 आज रात से 20 मिनट पहले यानी 8:40 बजे आपके हॉस्टल गेट पर आएगी। कृपया समय से तैयार रहें ताकि आपकी हाजिरी न छूटे।",
        durationSec: 16,
      },
      bn: {
        language: "bn",
        transcript: "হোস্টেলের কর্মীদের জন্য বিজ্ঞপ্তি। রোডের কাজের কারণে নাইট শিফটের বাস রুট ৪ এবং ৭ রাত ৮:৪০ এ আসবে। সবাই সময়মতো রেডি থাকবেন।",
        durationSec: 14,
      },
      or: {
        language: "or",
        transcript: "ହଷ୍ଟେଲରେ ରହୁଥିବା ସମସ୍ତ କର୍ମଚାରୀଙ୍କ ପାଇଁ ସୂଚନା। ରାସ୍ତା କାମ ଯୋଗୁଁ ନାଇଟ୍ ଶିଫ୍ଟ ବସ୍ ଆଜି ରାତି ୮:୪୦ ରେ ଆସିବ। ଦୟାକରି ଠିକ୍ ସମୟରେ ବସରେ ପହଞ୍ଚନ୍ତୁ।",
        durationSec: 15,
      },
      ta: {
        language: "ta",
        transcript: "இரவு ஷிப்ட் பேருந்து எண் 4 மற்றும் 7 வழக்கத்தை விட 20 நிமிடங்கள் முன்னதாக இரவு 8:40 மணிக்கு வரும்.",
        durationSec: 12,
      },
      en: {
        language: "en",
        transcript: "Important announcement for hostel residents. Night shift buses on routes 4 and 7 will depart 20 minutes earlier at 8:40 PM due to road repairs on NH-48.",
        durationSec: 13,
      }
    },
    createdAt: "2026-08-28T11:15:00Z",
    author: "Deepak Sharma (HR Transport)",
    viewsCount: 420,
    audioPlaysCount: 389,
    feedbackStats: { thumbsUp: 230, thumbsDown: 4, neededHelp: 6 }
  },
  {
    id: "notif-003",
    shortCode: "1068",
    title: {
      en: "Overtime OT Rate & Special Sunday Allowance for September",
      hi: "सितंबर महीने में ओवर-टाइम (OT) और रविवार विशेष भत्ता",
      bn: "সেপ্টেম্বর মাসে ওভারটাইম ও রবিবার বিশেষ ভাতার নিয়ম",
      or: "ସେପ୍ଟେମ୍ବର ମାସରେ ଓଭରଟାଇମ୍ (OT) ଏବଂ ରବିବାର ସ୍ୱତନ୍ତ୍ର ଭତ୍ତା",
      ta: "செப்டம்பர் மாத கூடுதல் நேர ஊதியம் மற்றும் ஞாயிறு சிறப்பு படி",
    },
    category: "hr",
    priority: "high",
    departments: ["Stamping Line", "Assembly Line A", "Assembly Line B", "Quality Control"],
    validFrom: "2026-08-29",
    validTo: "2026-09-30",
    summary: {
      en: "Double OT rates apply for all extra hours in September customer ramp-up. Sunday volunteers receive additional ₹350 meal and attendance coupon.",
      hi: "सितंबर में दोगुना ओटी (Double OT) रेट मिलेगा। रविवार को काम करने वाले भाइयों को ₹350 का अतिरिक्त खाना और बोनस कूपन मिलेगा।",
      bn: "সেপ্টেম্বরে দ্বিগুণ ওভারটাইম রেট দেওয়া হবে। রবিবার কাজ করলে অতিরিক্ত ৩৫০ টাকার বোনাস মিলবে।",
      or: "ସେପ୍ଟେମ୍ବର ମାସରେ ଡବଲ୍ ଓଭରଟାଇମ୍ ରେଟ୍ ମିଳିବ। ରବିବାର କାମ କଲେ ଅତିରିକ୍ତ ୩୫୦ ଟଙ୍କାର ବୋନସ୍ ମିଳିବ।",
      ta: "செப்டம்பர் மாதத்தில் இரட்டிப்பு OT ஊதியம் மற்றும் ஞாயிற்றுக்கிழமை ₹350 சிறப்பு படி வழங்கப்படும்.",
    },
    pictogramUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=400&q=80",
    actionSteps: [
      {
        icon: "banknote",
        label: { en: "Double OT Hourly", hi: "दोगुना दर", bn: "দ্বিগুণ রেট", or: "ଦୁଇଗୁଣ ଦରମା", ta: "இரட்டிப்பு OT" },
        description: { en: "₹180/hr instead of standard ₹90/hr", hi: "₹90 की जगह ₹180 प्रति घंटा", bn: "প্রতি ঘণ্টায় ১৮০ টাকা", or: "ଘଣ୍ଟା ପ୍ରତି ୧୮୦ ଟଙ୍କା", ta: "மணிக்கு ₹180" }
      },
      {
        icon: "fingerprint",
        label: { en: "Punch Biometric", hi: "फिंगरप्रिंट लगाएं", bn: "বায়োমেট্রিক পাঞ্চ করুন", or: "ବାୟୋମେଟ୍ରିକ୍ ପାଞ୍ଚ୍ କରନ୍ତୁ", ta: "கைரேகை பதிவு" },
        description: { en: "Ensure Out-Punch is recorded at kiosk", hi: "निकलते समय कियोस्क पर अंगूठा लगाना जरूरी है", bn: "বেরোবার সময় কিওস্কে ফিঙ্গারপ্রিন্ট দিন", or: "ବାହାରିବା ବେଳେ ଆଙ୍ଗୁଠି ଛାପ ଦିଅନ୍ତୁ", ta: "வெளியேறும்போது பஞ்ச் செய்யவும்" }
      }
    ],
    audios: {
      hi: {
        language: "hi",
        transcript: "खुशखबरी! इस सितंबर महीने में फैक्ट्री में बड़ा ऑर्डर होने के कारण सभी ओवर-टाइम (OT) घंटों का भुगतान डबल रेट यानी ₹180 प्रति घंटे के हिसाब से होगा। इसके अलावा जो भाई रविवार को काम करेंगे उन्हें ₹350 का एक्स्ट्रा बोनस मिलेगा। जाते समय कियोस्क पर अपना अंगूठा जरूर लगाएं।",
        durationSec: 18,
      },
      bn: {
        language: "bn",
        transcript: "ভালো খবর! এই সেপ্টেম্বর মাসে ওভারটাইমের জন্য প্রতি ঘণ্টায় ১৮০ টাকা ডবল রেট দেওয়া হবে। রবিবারের কাজের জন্য আরও ৩৫০ টাকা অতিরিক্ত পাবেন।",
        durationSec: 15,
      },
      or: {
        language: "or",
        transcript: "ଖୁସି ଖବର! ସେପ୍ଟେମ୍ବର ମାସରେ ଓଭରଟାଇମ୍ କଲେ ଘଣ୍ଟା ପ୍ରତି ୧୮୦ ଟଙ୍କା ମିଳିବ। ରବିବାର କାମ କଲେ ଅତିରିକ୍ତ ୩୫୦ ଟଙ୍କାର ବୋନସ୍ ମିଳିବ।",
        durationSec: 16,
      },
      ta: {
        language: "ta",
        transcript: "செப்டம்பர் மாதத்தில் கூடுதல் வேலை நேரத்திற்கு இரட்டிப்பு ஊதியம் மற்றும் ஞாயிறு பணிக்கு ₹350 சிறப்பு படி வழங்கப்படும்.",
        durationSec: 13,
      },
      en: {
        language: "en",
        transcript: "Good news for all shopfloor teams. Double overtime rate of ₹180/hour is active for September, plus ₹350 attendance bonus for Sunday shifts.",
        durationSec: 14,
      }
    },
    createdAt: "2026-08-29T09:00:00Z",
    author: "Ananya Roy (HR Operations)",
    viewsCount: 680,
    audioPlaysCount: 615,
    feedbackStats: { thumbsUp: 410, thumbsDown: 3, neededHelp: 9 }
  },
  {
    id: "notif-004",
    shortCode: "1072",
    title: {
      en: "Lockout / Tagout (LOTO) Lock Procedure on Stamping Press #3",
      hi: "स्टैम्पिंग प्रेस 3 पर मशीन की सफाई के समय बिजली बंद (LOTO) का नियम",
      bn: "স্ট্যাম্পিং প্রেস ৩ মেশিনে রক্ষণাবেক্ষণের সময় পাওয়ার লকআউট নিয়ম",
      or: "ଷ୍ଟାମ୍ପିଂ ପ୍ରେସ୍ ୩ ମେସିନ୍ ସଫା ବେଳେ ବିଦ୍ୟୁତ୍ ବନ୍ଦ (LOTO) ନିୟମ",
      ta: "ஸ்டாம்பிங் பிரஸ் 3 மெஷின் பராமரிப்பில் பவர் லாக் அவுட் (LOTO)",
    },
    category: "safety",
    priority: "critical",
    departments: ["Stamping Line", "Maintenance", "Tool Room"],
    validFrom: "2026-08-30",
    validTo: "2026-10-15",
    summary: {
      en: "Never insert hands or tools into Stamping Press #3 die area without applying your yellow personal padlock and isolating main power switch.",
      hi: "स्टैम्पिंग प्रेस 3 के डाई एरिया में हाथ डालने से पहले अपना पीला ताला (Padlock) लगाएं और मुख्य बिजली का स्विच बंद करें।",
      bn: "স্ট্যাম্পিং প্রেস ৩ এর ডাই এরিয়ায় হাত দেওয়ার আগে নিজের হলুদ প্যাডলক লাগান এবং প্রধান পাওয়ার বন্ধ করুন।",
      or: "ଷ୍ଟାମ୍ପିଂ ପ୍ରେସ୍ ୩ ରେ ହାତ ଦେବା ପୂର୍ବରୁ ନିଜର ହଳଦିଆ ତାଲା ଲଗାନ୍ତୁ ଏବଂ ମେନ୍ ପାୱାର୍ ବନ୍ଦ କରନ୍ତୁ।",
      ta: "பிரஸ் மெஷினை சுத்தம் செய்யும் முன் உங்கள் பூட்டை போட்டு பவரை ஆஃப் செய்யவும்.",
    },
    pictogramUrl: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=400&q=80",
    actionSteps: [
      {
        icon: "lock",
        label: { en: "Apply Yellow Lock", hi: "पीला ताला लगाएं", bn: "হলুদ তালা লাগান", or: "ହଳଦିଆ ତାଲା ଲଗାନ୍ତୁ", ta: "மஞ்சள் பூட்டு போடுங்கள்" },
        description: { en: "Keep key in your pocket during cleaning", hi: "ताले की चाबी अपनी जेब में रखें", bn: "চাবি নিজের পকেটে রাখুন", or: "ଚାବି ନିଜ ପକେଟରେ ରଖନ୍ତୁ", ta: "சாவியை உங்களுடன் வையுங்கள்" }
      },
      {
        icon: "power-off",
        label: { en: "Verify Zero Pressure", hi: "जीरो प्रेशर चेक करें", bn: "জিরো প্রেশার পরীক্ষা করুন", or: "ଜିରୋ ପ୍ରେସର୍ ଯାଞ୍ଚ କରନ୍ତୁ", ta: "பிரஷர் அளவை பார்க்கவும்" },
        description: { en: "Hydraulic gauge must show 0.0 bar", hi: "प्रेशर गेज पर कांटा 0 पर होना चाहिए", bn: "হাইড্রলিক মিটার ০ তে থাকতে হবে", or: "ମିଟର୍ ୦ ରେ ଥିବା ଦରକାର", ta: "மீட்டர் 0 வில் இருக்க வேண்டும்" }
      }
    ],
    audios: {
      hi: {
        language: "hi",
        transcript: "सावधान! स्टैम्पिंग प्रेस 3 पर काम करने वाले सभी ऑपरेटर ध्यान दें। जब भी मशीन की सफाई या डाई बदलना हो, तो सबसे पहले मेन पावर स्विच बंद करके अपना पीला ताला लगाएं और चाबी अपनी जेब में रखें। किसी भी सूरत में चलती मशीन में हाथ न डालें।",
        durationSec: 18,
      },
      bn: {
        language: "bn",
        transcript: "সাবধান! স্ট্যাম্পিং প্রেস ৩ এ কাজ করা সমস্ত কর্মী注意 দিন। মেশিনে হাত দেওয়ার আগে হলুদ তালা লাগিয়ে মেইন পাওয়ার বন্ধ করুন। চাবি নিজের কাছে রাখুন।",
        durationSec: 16,
      },
      or: {
        language: "or",
        transcript: "ସାବଧାନ! ଷ୍ଟାମ୍ପିଂ ପ୍ରେସ୍ ୩ ରେ କାମ କରୁଥିବା ସମସ୍ତ ଭାଇମାନେ ଧ୍ୟାନ ଦିଅନ୍ତୁ। ମେସିନ୍ ସଫା କରିବା ପୂର୍ବରୁ ହଳଦିଆ ତାଲା ଲଗାନ୍ତୁ ଏବଂ ବିଦ୍ୟୁତ୍ ସୁଇଚ୍ ବନ୍ଦ କରନ୍ତୁ।",
        durationSec: 17,
      },
      ta: {
        language: "ta",
        transcript: "எச்சரிக்கை! ஸ்டாம்பிங் பிரஸ் 3 ஐ சுத்தம் செய்வதற்கு முன் முக்கிய மின் சுவிட்சை அணைத்து உங்கள் பூட்டை பூட்டவும்.",
        durationSec: 14,
      },
      en: {
        language: "en",
        transcript: "Critical Safety Notice. Follow standard Lockout Tagout protocol on Stamping Press #3. Zero energy state must be verified before entering the die area.",
        durationSec: 14,
      }
    },
    createdAt: "2026-08-30T07:45:00Z",
    author: "M. Murugan (Plant Safety Head)",
    viewsCount: 215,
    audioPlaysCount: 198,
    feedbackStats: { thumbsUp: 120, thumbsDown: 2, neededHelp: 5 }
  }
];

// Initial Sample Workers (Sriperumbudur Factory Shopfloor)
let workers: WorkerProfile[] = [
  {
    id: "W-1082",
    name: "Bijoy Kumar Nayak",
    primaryLanguage: "or",
    nativeState: "Odisha (Ganjam)",
    department: "Assembly Line B",
    line: "Sub-Assembly Line 4",
    designation: "Machine Operator II",
    contactNumber: "+91 98412 34501",
    leaveBalance: {
      casual: 2,
      sick: 4,
      earned: 8,
    },
    shifts: [
      { date: "2026-08-31", dayOfWeek: "Monday", shiftType: "morning", shiftTime: "06:00 AM - 02:30 PM", isOvertime: false, department: "Assembly Line B", station: "Sub-Assembly 4B", supervisor: "G. Venkatesh" },
      { date: "2026-09-01", dayOfWeek: "Tuesday", shiftType: "morning", shiftTime: "06:00 AM - 02:30 PM", isOvertime: true, otHours: 2, department: "Assembly Line B", station: "Sub-Assembly 4B", supervisor: "G. Venkatesh" },
      { date: "2026-09-02", dayOfWeek: "Wednesday", shiftType: "morning", shiftTime: "06:00 AM - 02:30 PM", isOvertime: false, department: "Assembly Line B", station: "Sub-Assembly 4B", supervisor: "G. Venkatesh" },
      { date: "2026-09-03", dayOfWeek: "Thursday", shiftType: "morning", shiftTime: "06:00 AM - 02:30 PM", isOvertime: false, department: "Assembly Line B", station: "Sub-Assembly 4B", supervisor: "G. Venkatesh" },
      { date: "2026-09-04", dayOfWeek: "Friday", shiftType: "morning", shiftTime: "06:00 AM - 02:30 PM", isOvertime: true, otHours: 2, department: "Assembly Line B", station: "Sub-Assembly 4B", supervisor: "G. Venkatesh" },
      { date: "2026-09-05", dayOfWeek: "Saturday", shiftType: "morning", shiftTime: "06:00 AM - 02:30 PM", isOvertime: false, department: "Assembly Line B", station: "Sub-Assembly 4B", supervisor: "G. Venkatesh" },
      { date: "2026-09-06", dayOfWeek: "Sunday", shiftType: "off", shiftTime: "Weekly Rest Day", isOvertime: false, department: "Assembly Line B", station: "-", supervisor: "G. Venkatesh" },
    ],
    currentPayPeriod: {
      month: "August 2026",
      grossPay: 21450,
      daysWorked: 26,
      otHours: 18,
      otPay: 3240,
      deductions: 1850,
      netPay: 22840,
      disbursalDate: "05-Sep-2026"
    }
  },
  {
    id: "W-1045",
    name: "Mukesh Kumar Yadav",
    primaryLanguage: "hi",
    nativeState: "Bihar (Muzaffarpur)",
    department: "Stamping Line",
    line: "Press Line #2",
    designation: "Press Operator",
    contactNumber: "+91 97910 88219",
    leaveBalance: {
      casual: 3,
      sick: 2,
      earned: 5,
    },
    shifts: [
      { date: "2026-08-31", dayOfWeek: "Monday", shiftType: "evening", shiftTime: "02:00 PM - 10:30 PM", isOvertime: false, department: "Stamping Line", station: "Press 2-C", supervisor: "R. Selvakumar" },
      { date: "2026-09-01", dayOfWeek: "Tuesday", shiftType: "evening", shiftTime: "02:00 PM - 10:30 PM", isOvertime: true, otHours: 3, department: "Stamping Line", station: "Press 2-C", supervisor: "R. Selvakumar" },
      { date: "2026-09-02", dayOfWeek: "Wednesday", shiftType: "evening", shiftTime: "02:00 PM - 10:30 PM", isOvertime: false, department: "Stamping Line", station: "Press 2-C", supervisor: "R. Selvakumar" },
      { date: "2026-09-03", dayOfWeek: "Thursday", shiftType: "evening", shiftTime: "02:00 PM - 10:30 PM", isOvertime: false, department: "Stamping Line", station: "Press 2-C", supervisor: "R. Selvakumar" },
      { date: "2026-09-04", dayOfWeek: "Friday", shiftType: "evening", shiftTime: "02:00 PM - 10:30 PM", isOvertime: true, otHours: 2, department: "Stamping Line", station: "Press 2-C", supervisor: "R. Selvakumar" },
      { date: "2026-09-05", dayOfWeek: "Saturday", shiftType: "evening", shiftTime: "02:00 PM - 10:30 PM", isOvertime: false, department: "Stamping Line", station: "Press 2-C", supervisor: "R. Selvakumar" },
      { date: "2026-09-06", dayOfWeek: "Sunday", shiftType: "off", shiftTime: "Weekly Rest Day", isOvertime: false, department: "Stamping Line", station: "-", supervisor: "R. Selvakumar" },
    ],
    currentPayPeriod: {
      month: "August 2026",
      grossPay: 22800,
      daysWorked: 25,
      otHours: 24,
      otPay: 4320,
      deductions: 1920,
      netPay: 25200,
      disbursalDate: "05-Sep-2026"
    }
  },
  {
    id: "W-1099",
    name: "Sourav Mondal",
    primaryLanguage: "bn",
    nativeState: "West Bengal (Bankura)",
    department: "Surface Treatment",
    line: "Dip Tank A",
    designation: "Chemical Handler",
    contactNumber: "+91 94441 55672",
    leaveBalance: {
      casual: 1,
      sick: 5,
      earned: 11,
    },
    shifts: [
      { date: "2026-08-31", dayOfWeek: "Monday", shiftType: "night", shiftTime: "10:00 PM - 06:30 AM", isOvertime: false, department: "Surface Treatment", station: "Dip Station 1", supervisor: "P. Karthik" },
      { date: "2026-09-01", dayOfWeek: "Tuesday", shiftType: "night", shiftTime: "10:00 PM - 06:30 AM", isOvertime: false, department: "Surface Treatment", station: "Dip Station 1", supervisor: "P. Karthik" },
      { date: "2026-09-02", dayOfWeek: "Wednesday", shiftType: "night", shiftTime: "10:00 PM - 06:30 AM", isOvertime: true, otHours: 2, department: "Surface Treatment", station: "Dip Station 1", supervisor: "P. Karthik" },
      { date: "2026-09-03", dayOfWeek: "Thursday", shiftType: "night", shiftTime: "10:00 PM - 06:30 AM", isOvertime: false, department: "Surface Treatment", station: "Dip Station 1", supervisor: "P. Karthik" },
      { date: "2026-09-04", dayOfWeek: "Friday", shiftType: "night", shiftTime: "10:00 PM - 06:30 AM", isOvertime: false, department: "Surface Treatment", station: "Dip Station 1", supervisor: "P. Karthik" },
      { date: "2026-09-05", dayOfWeek: "Saturday", shiftType: "night", shiftTime: "10:00 PM - 06:30 AM", isOvertime: true, otHours: 3, department: "Surface Treatment", station: "Dip Station 1", supervisor: "P. Karthik" },
      { date: "2026-09-06", dayOfWeek: "Sunday", shiftType: "off", shiftTime: "Weekly Rest Day", isOvertime: false, department: "Surface Treatment", station: "-", supervisor: "P. Karthik" },
    ],
    currentPayPeriod: {
      month: "August 2026",
      grossPay: 20900,
      daysWorked: 26,
      otHours: 14,
      otPay: 2520,
      deductions: 1750,
      netPay: 21670,
      disbursalDate: "05-Sep-2026"
    }
  },
  {
    id: "W-1033",
    name: "S. Muruganandam",
    primaryLanguage: "ta",
    nativeState: "Tamil Nadu (Tiruvallur)",
    department: "Quality Control",
    line: "Final Inspection",
    designation: "Senior Quality Inspector",
    contactNumber: "+91 98840 12390",
    leaveBalance: {
      casual: 4,
      sick: 3,
      earned: 14,
    },
    shifts: [
      { date: "2026-08-31", dayOfWeek: "Monday", shiftType: "general", shiftTime: "08:30 AM - 05:00 PM", isOvertime: false, department: "Quality Control", station: "Dock Inspection", supervisor: "M. Sundaram" },
      { date: "2026-09-01", dayOfWeek: "Tuesday", shiftType: "general", shiftTime: "08:30 AM - 05:00 PM", isOvertime: false, department: "Quality Control", station: "Dock Inspection", supervisor: "M. Sundaram" },
      { date: "2026-09-02", dayOfWeek: "Wednesday", shiftType: "general", shiftTime: "08:30 AM - 05:00 PM", isOvertime: false, department: "Quality Control", station: "Dock Inspection", supervisor: "M. Sundaram" },
      { date: "2026-09-03", dayOfWeek: "Thursday", shiftType: "general", shiftTime: "08:30 AM - 05:00 PM", isOvertime: true, otHours: 2, department: "Quality Control", station: "Dock Inspection", supervisor: "M. Sundaram" },
      { date: "2026-09-04", dayOfWeek: "Friday", shiftType: "general", shiftTime: "08:30 AM - 05:00 PM", isOvertime: false, department: "Quality Control", station: "Dock Inspection", supervisor: "M. Sundaram" },
      { date: "2026-09-05", dayOfWeek: "Saturday", shiftType: "general", shiftTime: "08:30 AM - 05:00 PM", isOvertime: false, department: "Quality Control", station: "Dock Inspection", supervisor: "M. Sundaram" },
      { date: "2026-09-06", dayOfWeek: "Sunday", shiftType: "off", shiftTime: "Weekly Rest Day", isOvertime: false, department: "Quality Control", station: "-", supervisor: "M. Sundaram" },
    ],
    currentPayPeriod: {
      month: "August 2026",
      grossPay: 26500,
      daysWorked: 26,
      otHours: 8,
      otPay: 1440,
      deductions: 2100,
      netPay: 25840,
      disbursalDate: "05-Sep-2026"
    }
  }
];

// Initial Sample Grievances
let grievances: Grievance[] = [
  {
    id: "GRV-3041",
    workerId: "W-1082",
    isAnonymous: false,
    department: "Assembly Line B",
    category: "safety_hazard",
    language: "or",
    originalTranscript: "ସୁବ୍-ଆସେମ୍ବଲି ଲାଇନ୍ ୪ ରେ କନଭେୟର୍ ବେଲ୍ଟ୍ ର ଜରୁରୀକାଳୀନ ଷ୍ଟପ୍ ସୁଇଚ୍ କାମ କରୁନାହିଁ। ଗତକାଲି ଜଣେ ଭାଇଙ୍କ ହାତ ଚାପି ହେବାରୁ ବଞ୍ଚିଗଲା। ଦୟାକରି ତୁରନ୍ତ ମରାମତି କରନ୍ତୁ।",
    englishTranslation: "The emergency stop switch on Conveyor Belt #4 in Sub-Assembly is not working properly. Yesterday an operator narrowly avoided a severe crush injury. Please dispatch maintenance immediately.",
    priority: "urgent",
    status: "under_investigation",
    assignedTo: "K. Rajendran (Maintenance Head)",
    supervisorNotes: "Technician sent to inspect emergency trip wire on Line 4. Safety lock placed.",
    createdAt: "2026-08-29T14:22:00Z",
    updatedAt: "2026-08-30T09:10:00Z"
  },
  {
    id: "GRV-3042",
    workerId: "W-1045",
    isAnonymous: false,
    department: "Stamping Line",
    category: "unpaid_ot_wage",
    language: "hi",
    originalTranscript: "नमस्ते सर, पिछले हफ्ते शनिवार को मैंने 4 घंटे एक्स्ट्रा ओवर-टाइम किया था लेकिन पे-स्लिप रिकॉर्ड में केवल 2 घंटे ही दिख रहा है। कृपया बायोमेट्रिक पंच चेक करके मेरा पूरा ओटी जोड़ें।",
    englishTranslation: "Hello sir, last Saturday I worked 4 hours of overtime on the press line, but the kiosk record only shows 2 hours. Kindly check the biometric punch log and adjust my remaining OT wages.",
    priority: "normal",
    status: "action_taken",
    assignedTo: "Deepak Sharma (Payroll)",
    supervisorNotes: "Biometric timestamp verified. Additional 2 OT hours credited for next payout.",
    createdAt: "2026-08-28T16:05:00Z",
    updatedAt: "2026-08-29T11:00:00Z"
  },
  {
    id: "GRV-3043",
    isAnonymous: true,
    department: "Surface Treatment",
    category: "hostel_food_sanitation",
    language: "bn",
    originalTranscript: "কাঞ্চিপুরম হোস্টেল ২ এ পানীয় জলের ফিল্টারটি গত ৩ দিন ধরে নষ্ট হয়ে আছে। জল থেকে দুর্গন্ধ বের হচ্ছে। নাইট শিফট করে আসার পর অনেক কর্মীর পেট খারাপ হয়েছে। দ্রুত ফিল্টার পরিষ্কার করুন।",
    englishTranslation: "The drinking water RO filter at Kanchipuram Hostel #2 has been faulty for 3 days and smells bad. Multiple night-shift workers are suffering from stomach illness. Please service the filter urgently.",
    priority: "high",
    status: "submitted",
    createdAt: "2026-08-30T22:15:00Z",
    updatedAt: "2026-08-30T22:15:00Z"
  }
];

// Initial Analytics Events for Sriperumbudur Factory
let analyticsEvents: AnalyticsEvent[] = [
  // Seed realistic historical events for department x language matrix
  { id: "e-1", timestamp: "2026-08-30T06:15:00Z", eventType: "notice_view", noticeId: "notif-001", department: "Chemical Dip Line", language: "hi", kioskId: "Kiosk-01-ShopFloor" },
  { id: "e-2", timestamp: "2026-08-30T06:17:00Z", eventType: "audio_play", noticeId: "notif-001", department: "Chemical Dip Line", language: "hi", kioskId: "Kiosk-01-ShopFloor" },
  { id: "e-3", timestamp: "2026-08-30T06:22:00Z", eventType: "notice_view", noticeId: "notif-001", department: "Chemical Dip Line", language: "bn", kioskId: "Kiosk-01-ShopFloor" },
  { id: "e-4", timestamp: "2026-08-30T06:23:00Z", eventType: "audio_play", noticeId: "notif-001", department: "Chemical Dip Line", language: "bn", kioskId: "Kiosk-01-ShopFloor" },
  { id: "e-5", timestamp: "2026-08-30T06:30:00Z", eventType: "notice_view", noticeId: "notif-001", department: "Chemical Dip Line", language: "or", kioskId: "Kiosk-01-ShopFloor" },
  { id: "e-6", timestamp: "2026-08-30T06:31:00Z", eventType: "audio_play", noticeId: "notif-001", department: "Chemical Dip Line", language: "or", kioskId: "Kiosk-01-ShopFloor" },
  { id: "e-7", timestamp: "2026-08-30T07:10:00Z", eventType: "shift_check", department: "Assembly Line B", language: "or", kioskId: "Kiosk-02-Assembly" },
  { id: "e-8", timestamp: "2026-08-30T08:00:00Z", eventType: "notice_view", noticeId: "notif-002", department: "Assembly Line B", language: "hi", kioskId: "Kiosk-02-Assembly" },
  { id: "e-9", timestamp: "2026-08-30T08:01:00Z", eventType: "audio_play", noticeId: "notif-002", department: "Assembly Line B", language: "hi", kioskId: "Kiosk-02-Assembly" },
  { id: "e-10", timestamp: "2026-08-30T08:15:00Z", eventType: "notice_view", noticeId: "notif-003", department: "Stamping Line", language: "hi", kioskId: "Kiosk-03-Stamping" },
  { id: "e-11", timestamp: "2026-08-30T08:16:00Z", eventType: "audio_play", noticeId: "notif-003", department: "Stamping Line", language: "hi", kioskId: "Kiosk-03-Stamping" },
  { id: "e-12", timestamp: "2026-08-30T09:40:00Z", eventType: "feedback", noticeId: "notif-001", department: "Chemical Dip Line", language: "hi", kioskId: "Kiosk-01-ShopFloor", feedbackType: "thumbs_up" }
];

// Helper to log event
function logEvent(eventType: AnalyticsEvent["eventType"], details: Partial<AnalyticsEvent>) {
  const event: AnalyticsEvent = {
    id: `e-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    timestamp: new Date().toISOString(),
    eventType,
    department: details.department || "General",
    language: details.language || "hi",
    kioskId: details.kioskId || "Kiosk-01-Main",
    noticeId: details.noticeId,
    feedbackType: details.feedbackType
  };
  analyticsEvents.push(event);
  return event;
}

// ----------------------------------------------------
// API Routes
// ----------------------------------------------------

// 1. Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", app: "SafeShift Info Kiosk Engine", timestamp: new Date().toISOString() });
});

// 2. Notices APIs
app.get("/api/notices", (req, res) => {
  const { department, category, search } = req.query;
  let filtered = [...notices];

  if (department && department !== "all") {
    filtered = filtered.filter(n => n.departments.includes(String(department)) || n.departments.includes("All Departments"));
  }
  if (category && category !== "all") {
    filtered = filtered.filter(n => n.category === category);
  }
  if (search) {
    const q = String(search).toLowerCase();
    filtered = filtered.filter(n => 
      n.shortCode.includes(q) || 
      Object.values(n.title).some(t => t.toLowerCase().includes(q))
    );
  }

  res.json({ notices: filtered });
});

app.get("/api/notices/:id", (req, res) => {
  const { id } = req.params;
  const notice = notices.find(n => n.id === id || n.shortCode === id);
  if (!notice) {
    return res.status(404).json({ error: "Notice not found" });
  }

  // Increment view counter
  notice.viewsCount += 1;
  const lang = String(req.query.lang || "hi");
  const dept = String(req.query.department || notice.departments[0] || "General");
  const kiosk = String(req.query.kioskId || "Kiosk-01-Main");

  logEvent("notice_view", { noticeId: notice.id, language: lang, department: dept, kioskId: kiosk });

  res.json({ notice });
});

app.post("/api/notices/:id/audio-play", (req, res) => {
  const { id } = req.params;
  const { language, department, kioskId } = req.body;
  const notice = notices.find(n => n.id === id || n.shortCode === id);
  if (notice) {
    notice.audioPlaysCount += 1;
    logEvent("audio_play", {
      noticeId: notice.id,
      language: language || "hi",
      department: department || notice.departments[0] || "General",
      kioskId: kioskId || "Kiosk-01-Main"
    });
  }
  res.json({ success: true, audioPlaysCount: notice?.audioPlaysCount || 0 });
});

app.post("/api/notices/:id/feedback", (req, res) => {
  const { id } = req.params;
  const { feedbackType, language, department, kioskId } = req.body;
  const notice = notices.find(n => n.id === id || n.shortCode === id);
  if (!notice) {
    return res.status(404).json({ error: "Notice not found" });
  }

  if (feedbackType === "thumbs_up") notice.feedbackStats.thumbsUp += 1;
  else if (feedbackType === "thumbs_down") notice.feedbackStats.thumbsDown += 1;
  else if (feedbackType === "need_help") notice.feedbackStats.neededHelp += 1;

  logEvent("feedback", {
    noticeId: notice.id,
    language: language || "hi",
    department: department || notice.departments[0] || "General",
    kioskId: kioskId || "Kiosk-01-Main",
    feedbackType
  });

  res.json({ success: true, feedbackStats: notice.feedbackStats });
});

// Manager create notice
app.post("/api/notices", async (req, res) => {
  try {
    const { title, category, priority, departments, validFrom, validTo, summary, actionSteps, audios, author, pictogramUrl } = req.body;

    // Generate unique short numeric code (4 digits)
    let shortCode = Math.floor(1000 + Math.random() * 9000).toString();
    while (notices.some(n => n.shortCode === shortCode)) {
      shortCode = Math.floor(1000 + Math.random() * 9000).toString();
    }

    const newNotice: Notice = {
      id: `notif-${Date.now()}`,
      shortCode,
      title: title || { en: "New Factory Announcement", hi: "नई फैक्ट्री सूचना", bn: "নতুন কারখানা বিজ্ঞপ্তি", or: "ନୂତନ କାରଖାନା ସୂଚନା", ta: "புதிய தொழிற்சாலை அறிவிப்பு" },
      category: category || "safety",
      priority: priority || "medium",
      departments: Array.isArray(departments) && departments.length > 0 ? departments : ["All Departments"],
      validFrom: validFrom || new Date().toISOString().split("T")[0],
      validTo: validTo || new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
      summary: summary || { en: "Important shopfloor notice." },
      pictogramUrl: pictogramUrl || "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=400&q=80",
      actionSteps: Array.isArray(actionSteps) ? actionSteps : [],
      audios: audios || {},
      createdAt: new Date().toISOString(),
      author: author || "Floor Supervisor",
      viewsCount: 0,
      audioPlaysCount: 0,
      feedbackStats: { thumbsUp: 0, thumbsDown: 0, neededHelp: 0 }
    };

    notices.unshift(newNotice);
    res.status(201).json({ success: true, notice: newNotice });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to create notice" });
  }
});

// 3. Workers & Shift/Leave Roster APIs
app.get("/api/workers", (req, res) => {
  res.json({ workers });
});

app.get("/api/workers/:id", (req, res) => {
  const { id } = req.params;
  const worker = workers.find(w => w.id.toLowerCase() === id.toLowerCase() || w.contactNumber.includes(id));
  if (!worker) {
    return res.status(404).json({ error: "Worker ID not recognized in factory database." });
  }

  logEvent("shift_check", {
    department: worker.department,
    language: worker.primaryLanguage,
    kioskId: String(req.query.kioskId || "Kiosk-01-Main")
  });

  res.json({ worker });
});

// Spreadsheet / CSV import and sync
app.post("/api/shifts/sync", (req, res) => {
  try {
    const { csvData, sheetUrl } = req.body;
    // If csvData provided, we parse sample rows
    if (csvData && typeof csvData === "string") {
      const lines = csvData.trim().split("\n");
      // Format: WorkerID, Name, Language, Dept, Line, ShiftTime, OT_Flag, Date
      let count = 0;
      for (let i = 1; i < lines.length; i++) {
        const parts = lines[i].split(",").map(s => s.trim());
        if (parts.length >= 4) {
          const [wId, name, lang, dept, line, shiftTime, otFlag] = parts;
          let existing = workers.find(w => w.id.toLowerCase() === wId.toLowerCase());
          if (existing) {
            existing.name = name || existing.name;
            existing.department = dept || existing.department;
            existing.line = line || existing.line;
            count++;
          }
        }
      }
      return res.json({ success: true, message: `Synced ${count} worker records from CSV/Sheet.` });
    }

    // Default mock resync
    res.json({
      success: true,
      message: `Successfully synchronized roster from Central Google Sheet (${sheetUrl || "Sriperumbudur_Shift_Roster_Live"}). Updated 4 worker schedules.`
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to sync spreadsheet" });
  }
});

// 4. Voice Grievances APIs with Gemini AI Transcription & Translation
app.get("/api/grievances", (req, res) => {
  res.json({ grievances });
});

app.post("/api/grievances", async (req, res) => {
  try {
    const { workerId, isAnonymous, department, category, language, audioBase64, spokenText } = req.body;

    let transcript = spokenText || "";
    let englishTranslation = "";

    const ai = getGemini();

    // If text or audio is supplied, use Gemini 3.7 Flash for robust Indian dialect transcription & translation
    if (ai) {
      try {
        const langNameMap: Record<string, string> = {
          hi: "Hindi (हिंदी)",
          bn: "Bengali (বাংলা)",
          or: "Odia (ଓଡ଼ିଆ)",
          ta: "Tamil (தமிழ்)",
          en: "English"
        };
        const langName = langNameMap[language] || "Hindi/Odia/Bengali";

        const prompt = `You are an AI assistant in a manufacturing plant in Sriperumbudur, Tamil Nadu. A migrant worker has submitted a shopfloor grievance in ${langName}.
Worker spoken text: "${transcript}"
Category selected: "${category}"
Department: "${department}"

Please perform two tasks and return JSON ONLY:
1. "originalTranscript": Accurate cleaned-up transcript in the original language (${langName}). If the provided text was already a summary or rough note, polish it respectfully as the worker's voice.
2. "englishTranslation": Clear, professional English translation for the plant manager and HR officer.
3. "priority": Either "urgent", "high", or "normal" based on safety hazard or severity.
4. "keyIssueSummary": 1-sentence summary of the core grievance.

Output valid JSON with keys: "originalTranscript", "englishTranslation", "priority", "keyIssueSummary".`;

        const response = await ai.models.generateContent({
          model: "gemini-3.7-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
          }
        });

        if (response.text) {
          const parsed = JSON.parse(response.text);
          transcript = parsed.originalTranscript || transcript;
          englishTranslation = parsed.englishTranslation || transcript;
        }
      } catch (e) {
        console.error("Gemini grievance translation error:", e);
        if (!englishTranslation) {
          englishTranslation = `[Auto-Translated from ${language}]: ${transcript}`;
        }
      }
    } else {
      if (!englishTranslation) {
        englishTranslation = `[Worker Grievance in ${language}]: ${transcript}`;
      }
    }

    const newGrievance: Grievance = {
      id: `GRV-${Math.floor(1000 + Math.random() * 9000)}`,
      workerId: isAnonymous ? undefined : workerId,
      isAnonymous: Boolean(isAnonymous),
      department: department || "Assembly Line B",
      category: category || "safety_hazard",
      language: language || "hi",
      audioBase64,
      originalTranscript: transcript,
      englishTranslation: englishTranslation || transcript,
      priority: "high",
      status: "submitted",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    grievances.unshift(newGrievance);

    logEvent("grievance_submit", {
      department: newGrievance.department,
      language: newGrievance.language,
      kioskId: String(req.body.kioskId || "Kiosk-01-Main")
    });

    res.status(201).json({ success: true, grievance: newGrievance });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to process grievance" });
  }
});

app.patch("/api/grievances/:id", (req, res) => {
  const { id } = req.params;
  const { status, supervisorNotes, assignedTo } = req.body;
  const g = grievances.find(item => item.id === id);
  if (!g) {
    return res.status(404).json({ error: "Grievance not found" });
  }

  if (status) g.status = status;
  if (supervisorNotes !== undefined) g.supervisorNotes = supervisorNotes;
  if (assignedTo !== undefined) g.assignedTo = assignedTo;
  g.updatedAt = new Date().toISOString();

  res.json({ success: true, grievance: g });
});

// 5. AI Multilingual Translation / Speech Generation Helper
app.post("/api/ai/translate-notice", async (req, res) => {
  try {
    const { titleEn, summaryEn, category } = req.body;
    const ai = getGemini();

    if (!ai) {
      return res.json({
        title: {
          en: titleEn,
          hi: `${titleEn} (हिंदी)`,
          bn: `${titleEn} (বাংলা)`,
          or: `${titleEn} (ଓଡ଼ିଆ)`,
          ta: `${titleEn} (தமிழ்)`
        },
        summary: {
          en: summaryEn,
          hi: `${summaryEn} (हिंदी अनुवाद)`,
          bn: `${summaryEn} (বাংলা অনুবাদ)`,
          or: `${summaryEn} (ଓଡ଼ିଆ ଅନୁବାଦ)`,
          ta: `${summaryEn} (தமிழ் மொழிபெயர்ப்பு)`
        },
        spokenScripts: {
          hi: `ध्यान दें! ${summaryEn}`,
          bn: `মনোযোগ দিন! ${summaryEn}`,
          or: `ଧ୍ୟାନ ଦିଅନ୍ତୁ! ${summaryEn}`,
          ta: `கவனிக்கவும்! ${summaryEn}`,
          en: `Attention! ${summaryEn}`
        }
      });
    }

    const prompt = `You are an expert multilingual communications officer in an Indian factory (Sriperumbudur).
Translate this factory notice for migrant workers with low literacy into simple, colloquial, respectful Hindi, Bengali, Odia, and Tamil.

Notice Title (English): "${titleEn}"
Notice Details (English): "${summaryEn}"
Category: "${category}"

Generate:
1. Short clear titles in: en, hi, bn, or, ta
2. Simple summaries in: en, hi, bn, or, ta
3. Natural audio speech scripts (to be spoken aloud slowly and clearly) for factory workers in: hi, bn, or, ta, en.

Respond with JSON format:
{
  "title": { "en": "...", "hi": "...", "bn": "...", "or": "...", "ta": "..." },
  "summary": { "en": "...", "hi": "...", "bn": "...", "or": "...", "ta": "..." },
  "spokenScripts": { "hi": "...", "bn": "...", "or": "...", "ta": "...", "en": "..." }
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text);
      return res.json(data);
    }
    res.status(500).json({ error: "Empty translation response" });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Translation failed" });
  }
});

// 6. Analytics & Heatmap Dashboard APIs
app.get("/api/analytics", (req, res) => {
  const departments = ["Chemical Dip Line", "Assembly Line B", "Stamping Line", "Surface Treatment", "Quality Control", "Warehouse / Logistics"];
  const languages = ["hi", "bn", "or", "ta", "en"];

  // Aggregate views & plays by department and language
  const heatmap: Record<string, Record<string, { views: number; plays: number; coldSpot: boolean }>> = {};

  departments.forEach(dept => {
    heatmap[dept] = {};
    languages.forEach(lang => {
      heatmap[dept][lang] = { views: 0, plays: 0, coldSpot: false };
    });
  });

  // Populate from real events + base weights for realistic audit view
  analyticsEvents.forEach(evt => {
    if (heatmap[evt.department] && heatmap[evt.department][evt.language]) {
      if (evt.eventType === "notice_view") heatmap[evt.department][evt.language].views += 1;
      if (evt.eventType === "audio_play") heatmap[evt.department][evt.language].plays += 1;
    }
  });

  // Compute total stats
  let totalViews = notices.reduce((acc, n) => acc + n.viewsCount, 0);
  let totalAudioPlays = notices.reduce((acc, n) => acc + n.audioPlaysCount, 0);
  let audioRatio = totalViews > 0 ? Math.round((totalAudioPlays / totalViews) * 100) : 85;

  // Language coverage check (Notices missing Odia/Bengali/Hindi audio)
  const coverageGaps = notices.map(n => {
    const missingLangs = ["hi", "bn", "or"].filter(l => !n.audios[l] || !n.audios[l].transcript);
    return {
      noticeId: n.id,
      shortCode: n.shortCode,
      title: n.title.en,
      missingLangs,
      hasGap: missingLangs.length > 0
    };
  }).filter(g => g.hasGap);

  // Mark cold spots in heatmap (where migrant languages have low engagement despite active shifts)
  departments.forEach(dept => {
    languages.forEach(lang => {
      if ((lang === "or" || lang === "bn") && heatmap[dept][lang].views < 3) {
        heatmap[dept][lang].coldSpot = true;
      }
    });
  });

  res.json({
    totalViews,
    totalAudioPlays,
    audioRatioPercent: audioRatio,
    totalGrievances: grievances.length,
    openGrievances: grievances.filter(g => g.status !== "resolved").length,
    activeKiosksCount: 4,
    departments,
    languages,
    heatmap,
    coverageGaps,
    topNotices: notices.slice(0, 5).map(n => ({
      id: n.id,
      shortCode: n.shortCode,
      title: n.title.en,
      viewsCount: n.viewsCount,
      audioPlaysCount: n.audioPlaysCount,
      category: n.category
    })),
    grievancesSummary: {
      byCategory: {
        safety_hazard: grievances.filter(g => g.category === "safety_hazard").length,
        unpaid_ot_wage: grievances.filter(g => g.category === "unpaid_ot_wage").length,
        supervisor_harassment: grievances.filter(g => g.category === "supervisor_harassment").length,
        hostel_food_sanitation: grievances.filter(g => g.category === "hostel_food_sanitation").length,
        medical_health: grievances.filter(g => g.category === "medical_health").length,
      },
      byLanguage: {
        hi: grievances.filter(g => g.language === "hi").length,
        bn: grievances.filter(g => g.language === "bn").length,
        or: grievances.filter(g => g.language === "or").length,
        ta: grievances.filter(g => g.language === "ta").length,
        en: grievances.filter(g => g.language === "en").length,
      }
    }
  });
});

// ----------------------------------------------------
// Vite Middleware / Production Static Assets
// ----------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SafeShift Info Kiosk Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
