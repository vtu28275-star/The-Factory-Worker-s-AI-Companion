import React from "react";
import { SupportedLanguage } from "../types";
import { UI_TEXT, LANGUAGES } from "../utils/i18n";
import { speakText, playAudioFeedbackTone } from "../utils/audioSpeech";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Volume2,
  QrCode,
  Smartphone,
  Mic,
  CalendarClock,
  Sparkles,
  HelpCircle,
  ShieldAlert,
  Play,
  Languages,
} from "lucide-react";

interface HowToUseGuideProps {
  currentLang: SupportedLanguage;
  onBack: () => void;
  onOpenLanguageModal: () => void;
}

export const HowToUseGuide: React.FC<HowToUseGuideProps> = ({
  currentLang,
  onBack,
  onOpenLanguageModal,
}) => {
  const t = UI_TEXT[currentLang] || UI_TEXT.hi;
  const activeLangInfo = LANGUAGES.find((l) => l.code === currentLang) || LANGUAGES[0];

  const steps = [
    {
      stepNumber: "01",
      titleHi: "पोस्टर पर QR कोड देखें",
      titleEn: "Locate QR & 4-Digit Code",
      descHi: "फैक्ट्री में दीवार या बोर्ड पर लगे किसी भी नोटिस पोस्टर पर क्यूआर कोड और 4 नंबर का कोड दिया होता है।",
      descEn: "Find the QR code and 4-digit numeric PIN printed on physical notice boards.",
      icon: QrCode,
      color: "border-amber-500/40 bg-amber-500/15 text-amber-300",
      speechHi: "कदम 1: नोटिस बोर्ड पर लगे पोस्टर पर QR कोड और 4 नंबर का कोड देखें।",
      speechEn: "Step 1: Locate the QR code and 4-digit PIN on the factory poster.",
    },
    {
      stepNumber: "02",
      titleHi: "कैमरे के सामने लाएं या कोड दबाएं",
      titleEn: "Scan QR or Enter PIN",
      descHi: "कियोस्क के कैमरे के सामने पोस्टर का QR कोड रखें या स्क्रीन के कीपैड पर 4 नंबर दबाएं।",
      descEn: "Hold the notice before the kiosk camera or type the 4-digit PIN on the touch keypad.",
      icon: Smartphone,
      color: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
      speechHi: "कदम 2: कियोस्क कैमरे के सामने पोस्टर दिखाएं या कीपैड पर 4 नंबर दबाएं।",
      speechEn: "Step 2: Present notice to camera or type the 4-digit PIN on the touch keypad.",
    },
    {
      stepNumber: "03",
      titleHi: "भाषा चुनें और आवाज में सुनें",
      titleEn: "Listen in Hindi or English",
      descHi: "प्ले बटन दबाकर पूरी सूचना साफ आवाज में अपनी भाषा में सुनें। धीमी गति का भी विकल्प है।",
      descEn: "Tap the play button to hear audio instructions in Hindi or English with slow speed toggle.",
      icon: Volume2,
      color: "border-blue-500/40 bg-blue-500/15 text-blue-300",
      speechHi: "कदम 3: हिंदी या अंग्रेजी में से भाषा चुनें और प्ले बटन दबाकर आवाज में सुनें।",
      speechEn: "Step 3: Tap play to hear clear spoken voice instructions.",
    },
    {
      stepNumber: "04",
      titleHi: "माइक दबाकर बोलकर शिकायत करें",
      titleEn: "Voice Grievance Submission",
      descHi: "कोई भी परेशानी या सवाल हो तो माइक बटन दबाकर बोलें। लिखना बिल्कुल जरूरी नहीं है।",
      descEn: "Press the microphone to record audio grievances privately without needing to write.",
      icon: Mic,
      color: "border-purple-500/40 bg-purple-500/15 text-purple-300",
      speechHi: "कदम 4: कोई परेशानी हो तो माइक बटन दबाकर अपनी भाषा में बोलकर शिकायत दर्ज करें।",
      speechEn: "Step 4: Press and hold the microphone to voice your grievance privately.",
    },
  ];

  const handleSpeak = (text: string, lang: SupportedLanguage) => {
    playAudioFeedbackTone("beep");
    speakText(text, lang);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-4 sm:py-6 space-y-6 relative z-10">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white font-bold text-sm shadow-md active:scale-95 transition-all"
        >
          <ArrowLeft className="w-5 h-5 text-amber-400" />
          <span>{currentLang === "en" ? "Back to Home" : "मुख्य पृष्ठ (Back to Home)"}</span>
        </button>

        <button
          onClick={onOpenLanguageModal}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-amber-300 hover:bg-slate-800 shadow-md"
        >
          <span>{activeLangInfo.flagIcon}</span>
          <span>{activeLangInfo.nativeName}</span>
        </button>
      </div>

      <div className="bg-slate-900/95 border-2 border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl backdrop-blur-md">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 mx-auto flex items-center justify-center font-bold">
            <HelpCircle className="w-8 h-8 animate-pulse" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            {currentLang === "en"
              ? "How to Use SafeShift Kiosk"
              : "कियोस्क कैसे चलाएं • How to Use SafeShift"}
          </h2>
          <p className="text-xs sm:text-sm text-cyan-300/80 font-medium">
            {currentLang === "en"
              ? "4 Easy Step-by-Step Audio-Visual Instructions"
              : "चित्रों व आवाज के 4 सरल कदम • 4 Easy Audio-Visual Steps"}
          </p>
        </div>

        {/* 4 Illustrated Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {steps.map((step, idx) => {
            const IconComponent = step.icon;
            return (
              <motion.div
                key={idx}
                whileHover={{ y: -3 }}
                className="p-5 rounded-3xl bg-slate-950/90 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className={`p-3 rounded-2xl border ${step.color}`}>
                    <IconComponent className="w-6 h-6" />
                  </div>
                  <span className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-700 text-amber-400 font-mono font-black flex items-center justify-center text-sm shadow-inner">
                    {step.stepNumber}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-base font-black text-white">
                    {currentLang === "en" ? step.titleEn : step.titleHi}
                  </h3>
                  {currentLang !== "en" && (
                    <p className="text-xs font-bold text-amber-300/90">
                      {step.titleEn}
                    </p>
                  )}
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {currentLang === "en" ? step.descEn : step.descHi}
                  </p>
                  {currentLang !== "en" && (
                    <p className="text-[11px] text-slate-400">
                      {step.descEn}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => handleSpeak(step.speechEn, "en")}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 font-bold text-xs border border-blue-500/40 active:scale-95 transition-all"
                  >
                    <Volume2 className="w-3 h-3 text-blue-400" />
                    <span>🌐 Listen English</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSpeak(step.speechHi, "hi")}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold text-xs border border-amber-500/40 active:scale-95 transition-all"
                  >
                    <Play className="w-3 h-3 fill-amber-400" />
                    <span>🇮🇳 हिन्दी Voice</span>
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

