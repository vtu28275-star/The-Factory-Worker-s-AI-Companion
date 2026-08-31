import React from "react";
import { SupportedLanguage, KioskScreen, Notice } from "../types";
import { UI_TEXT } from "../utils/i18n";
import { speakText, playAudioFeedbackTone } from "../utils/audioSpeech";
import { AnimatedIllustration } from "./AnimatedIllustration";
import { motion } from "motion/react";
import {
  Volume2,
  AlertTriangle,
  Play,
  ArrowRight,
  Flame,
  Languages,
  Sparkles,
  QrCode,
} from "lucide-react";

interface KioskHomeProps {
  currentLang: SupportedLanguage;
  onNavigate: (screen: KioskScreen) => void;
  onOpenQRScanner: () => void;
  latestNotice: Notice | null;
  onOpenNotice: (noticeId: string) => void;
  isBilingualMode?: boolean;
}

export const KioskHome: React.FC<KioskHomeProps> = ({
  currentLang,
  onNavigate,
  onOpenQRScanner,
  latestNotice,
  onOpenNotice,
  isBilingualMode = true,
}) => {
  const t = UI_TEXT[currentLang] || UI_TEXT.hi;
  const tEn = UI_TEXT.en;

  const handleCardClick = (screen: KioskScreen, spokenPrompt: string, langToSpeak: SupportedLanguage = currentLang) => {
    playAudioFeedbackTone("beep");
    speakText(spokenPrompt, langToSpeak);
    onNavigate(screen);
  };

  const handlePlayUrgentNoticeNative = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!latestNotice) return;
    playAudioFeedbackTone("beep");
    const audioObj = latestNotice.audios[currentLang] || latestNotice.audios.hi || latestNotice.audios.en;
    const textToSpeak = audioObj
      ? audioObj.transcript
      : ((latestNotice.title[currentLang] || latestNotice.title.en) + ". " + (latestNotice.summary[currentLang] || latestNotice.summary.en));
    speakText(textToSpeak, currentLang);
  };

  const handlePlayUrgentNoticeEnglish = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!latestNotice) return;
    playAudioFeedbackTone("beep");
    const audioObj = latestNotice.audios.en || latestNotice.audios[currentLang];
    const textToSpeak = audioObj ? audioObj.transcript : (latestNotice.title.en + ". " + latestNotice.summary.en);
    speakText(textToSpeak, "en");
  };

  const getLanguageNativeLabel = () => {
    switch (currentLang) {
      case "ta":
        return "🇮🇳 தமிழில் கேட்க";
      case "te":
        return "🇮🇳 తెలుగులో వినండి";
      case "hi":
        return "🇮🇳 हिन्दी में सुनें";
      case "bn":
        return "🇮🇳 বাংলায় শুনুন";
      case "or":
        return "🇮🇳 ଓଡ଼ିଆରେ ଶୁଣନ୍ତୁ";
      default:
        return "🌐 Listen in English";
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-4 sm:py-6 space-y-6 relative z-10">
      {/* Bilingual Language Helper Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 rounded-2xl bg-slate-900/80 border border-slate-800 text-xs">
        <div className="flex items-center gap-2 text-amber-300 font-bold">
          <Languages className="w-4 h-4 text-amber-400" />
          <span>द्विभाषी प्रदर्शन • Bilingual Display (English & हिन्दी)</span>
        </div>
        <div className="text-slate-400 text-[11px] flex items-center gap-2">
          <span>सभी सूचनाएं एवं आवाजें दोनों भाषाओं में उपलब्ध हैं</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-slate-300 font-medium">All notices in Hindi & English</span>
        </div>
      </div>

      {/* Urgent Factory Notice Banner (Flashing Warning & Dual Audio Play) */}
      {latestNotice && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          onClick={() => onOpenNotice(latestNotice.id)}
          className="relative overflow-hidden bg-gradient-to-r from-amber-950/90 via-slate-900 to-amber-950/70 border-2 border-amber-500/80 rounded-3xl p-4 sm:p-5 shadow-2xl shadow-amber-500/15 cursor-pointer group hover:border-amber-400 transition-all active:scale-[0.99]"
        >
          {/* Animated Ambient Light Ray */}
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-amber-500/20 rounded-full blur-2xl pointer-events-none" />

          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 relative z-10">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center flex-shrink-0 font-black shadow-lg shadow-amber-500/30 border-2 border-amber-300">
                <AlertTriangle className="w-8 h-8 sm:w-9 sm:h-9 animate-pulse text-slate-950" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/40 text-[11px] font-black uppercase tracking-wider flex items-center gap-1">
                    <Flame className="w-3 h-3 animate-bounce" />
                    नया नोटिस • URGENT NOTICE #{latestNotice.shortCode}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    Valid: {latestNotice.validTo}
                  </span>
                </div>

                {/* Selected Language + English Notice Title */}
                <h2 className="text-lg sm:text-xl font-black text-white group-hover:text-amber-300 transition-colors">
                  {latestNotice.title[currentLang] || latestNotice.title.hi || latestNotice.title.en}
                </h2>
                {currentLang !== "en" && (
                  <p className="text-xs sm:text-sm font-semibold text-amber-200/90">
                    {latestNotice.title.en}
                  </p>
                )}
                <p className="text-xs text-slate-300 line-clamp-1">
                  {latestNotice.summary[currentLang] || latestNotice.summary.hi} •{" "}
                  <span className="text-slate-400">{latestNotice.summary.en}</span>
                </p>
              </div>
            </div>

            {/* Audio Listen Buttons (Native Voice & English) */}
            <div className="flex flex-wrap items-center gap-2 self-stretch lg:self-center justify-end">
              <button
                onClick={handlePlayUrgentNoticeNative}
                className="flex items-center gap-1.5 px-3.5 py-2.5 bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-black rounded-xl shadow-md shadow-amber-500/30 transition-all text-xs"
                title="Listen in Selected Language"
              >
                <Play className="w-3.5 h-3.5 fill-slate-950" />
                <span>{getLanguageNativeLabel()}</span>
              </button>

              {currentLang !== "en" && (
                <button
                  onClick={handlePlayUrgentNoticeEnglish}
                  className="flex items-center gap-1.5 px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 active:scale-95 text-white font-bold rounded-xl border border-slate-700 transition-all text-xs"
                  title="Listen in English"
                >
                  <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                  <span>🌐 English</span>
                </button>
              )}

              <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-slate-300 group-hover:text-amber-400 transition-colors">
                <ArrowRight className="w-5 h-5" />
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Main Kiosk Touch Grid: 6 Action Cards with Animated Photos & Dual Language */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {/* 1. Safety Notices & Protocols */}
        <motion.button
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
          whileTap={{ scale: 0.98 }}
          onClick={() =>
            handleCardClick(
              "qr_scan",
              "सुरक्षा नियम और सूचनाएं। Safety and PPE protocols. स्कैन करें।"
            )
          }
          className="group relative flex flex-col justify-between p-5 sm:p-6 rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900/95 to-slate-950 border-2 border-emerald-500/40 hover:border-emerald-400 hover:shadow-2xl hover:shadow-emerald-500/15 transition-all text-left min-h-[220px] overflow-hidden"
        >
          {/* Card Top: Animated Worker Photo-Illustration & Number Badge */}
          <div className="flex items-start justify-between gap-3">
            <AnimatedIllustration type="safety_worker" size="md" />
            <div className="flex flex-col items-end">
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-black">
                01
              </span>
              <span className="text-[10px] text-emerald-400 font-bold mt-1">
                सुरक्षा • SAFETY
              </span>
            </div>
          </div>

          {/* Card Content in Selected Language + English */}
          <div className="mt-3 space-y-1">
            <h3 className="text-xl sm:text-2xl font-black text-white group-hover:text-emerald-300 transition-colors leading-snug">
              {t.navSafety}
            </h3>
            {currentLang !== "en" && (
              <p className="text-xs sm:text-sm font-bold text-emerald-400">
                {tEn.navSafety}
              </p>
            )}
            <p className="text-xs text-slate-300 font-medium line-clamp-2 mt-0.5">
              {t.navSafetySub}
            </p>
          </div>

          {/* Card Action Link */}
          <div className="flex items-center justify-between text-xs font-bold text-emerald-400 mt-4 pt-2 border-t border-slate-800/80">
            <span>{t.scanNotice}</span>
            <div className="flex items-center gap-1">
              <span>View Notices</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </motion.button>

        {/* 2. Shift & Leave Information */}
        <motion.button
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
          whileTap={{ scale: 0.98 }}
          onClick={() =>
            handleCardClick(
              "shift_roster",
              t.navShift + ". " + t.navShiftSub,
              currentLang
            )
          }
          className="group relative flex flex-col justify-between p-5 sm:p-6 rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900/95 to-slate-950 border-2 border-blue-500/40 hover:border-blue-400 hover:shadow-2xl hover:shadow-blue-500/15 transition-all text-left min-h-[220px] overflow-hidden"
        >
          <div className="flex items-start justify-between gap-3">
            <AnimatedIllustration type="shift_clock" size="md" />
            <div className="flex flex-col items-end">
              <span className="px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/40 text-xs font-mono font-black">
                02
              </span>
              <span className="text-[10px] text-blue-400 font-bold mt-1">
                SHIFT • ROSTER
              </span>
            </div>
          </div>

          <div className="mt-3 space-y-1">
            <h3 className="text-xl sm:text-2xl font-black text-white group-hover:text-blue-300 transition-colors leading-snug">
              {t.navShift}
            </h3>
            {currentLang !== "en" && (
              <p className="text-xs sm:text-sm font-bold text-blue-400">
                {tEn.navShift}
              </p>
            )}
            <p className="text-xs text-slate-300 font-medium line-clamp-2 mt-0.5">
              {t.navShiftSub}
            </p>
          </div>

          <div className="flex items-center justify-between text-xs font-bold text-blue-400 mt-4 pt-2 border-t border-slate-800/80">
            <span>{t.lookupWorker}</span>
            <div className="flex items-center gap-1">
              <span>Check Roster</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </motion.button>

        {/* 3. Voice-Based Grievance Submission */}
        <motion.button
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
          whileTap={{ scale: 0.98 }}
          onClick={() =>
            handleCardClick(
              "grievance",
              t.navGrievance + ". " + t.navGrievanceSub,
              currentLang
            )
          }
          className="group relative flex flex-col justify-between p-5 sm:p-6 rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900/95 to-slate-950 border-2 border-purple-500/40 hover:border-purple-400 hover:shadow-2xl hover:shadow-purple-500/15 transition-all text-left min-h-[220px] overflow-hidden"
        >
          <div className="flex items-start justify-between gap-3">
            <AnimatedIllustration type="voice_mic" size="md" />
            <div className="flex flex-col items-end">
              <span className="px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/40 text-xs font-mono font-black">
                03
              </span>
              <span className="text-[10px] text-purple-400 font-bold mt-1">
                VOICE • AUDIO
              </span>
            </div>
          </div>

          <div className="mt-3 space-y-1">
            <h3 className="text-xl sm:text-2xl font-black text-white group-hover:text-purple-300 transition-colors leading-snug">
              {t.navGrievance}
            </h3>
            {currentLang !== "en" && (
              <p className="text-xs sm:text-sm font-bold text-purple-400">
                {tEn.navGrievance}
              </p>
            )}
            <p className="text-xs text-slate-300 font-medium line-clamp-2 mt-0.5">
              {t.navGrievanceSub}
            </p>
          </div>

          <div className="flex items-center justify-between text-xs font-bold text-purple-400 mt-4 pt-2 border-t border-slate-800/80">
            <span>{t.pressToRecord}</span>
            <div className="flex items-center gap-1">
              <span>Record Voice</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </motion.button>

        {/* 4. Pay & Benefits Slip Summary */}
        <motion.button
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
          whileTap={{ scale: 0.98 }}
          onClick={() =>
            handleCardClick(
              "pay_summary",
              t.navPay + ". " + t.navPaySub,
              currentLang
            )
          }
          className="group relative flex flex-col justify-between p-5 sm:p-6 rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900/95 to-slate-950 border-2 border-amber-500/40 hover:border-amber-400 hover:shadow-2xl hover:shadow-amber-500/15 transition-all text-left min-h-[220px] overflow-hidden"
        >
          <div className="flex items-start justify-between gap-3">
            <AnimatedIllustration type="pay_coins" size="md" />
            <div className="flex flex-col items-end">
              <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/40 text-xs font-mono font-black">
                04
              </span>
              <span className="text-[10px] text-amber-400 font-bold mt-1">
                WAGES • PAY
              </span>
            </div>
          </div>

          <div className="mt-3 space-y-1">
            <h3 className="text-xl sm:text-2xl font-black text-white group-hover:text-amber-300 transition-colors leading-snug">
              {t.navPay}
            </h3>
            {currentLang !== "en" && (
              <p className="text-xs sm:text-sm font-bold text-amber-400">
                {tEn.navPay}
              </p>
            )}
            <p className="text-xs text-slate-300 font-medium line-clamp-2 mt-0.5">
              {t.navPaySub}
            </p>
          </div>

          <div className="flex items-center justify-between text-xs font-bold text-amber-400 mt-4 pt-2 border-t border-slate-800/80">
            <span>{t.payTitle}</span>
            <div className="flex items-center gap-1">
              <span>View Pay</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </motion.button>

        {/* 5. How to Use / Audio Guide */}
        <motion.button
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
          whileTap={{ scale: 0.98 }}
          onClick={() =>
            handleCardClick(
              "how_to_use",
              t.navHowTo + ". " + t.navHowToSub,
              currentLang
            )
          }
          className="group relative flex flex-col justify-between p-5 sm:p-6 rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900/95 to-slate-950 border-2 border-cyan-500/40 hover:border-cyan-400 hover:shadow-2xl hover:shadow-cyan-500/15 transition-all text-left min-h-[220px] overflow-hidden"
        >
          <div className="flex items-start justify-between gap-3">
            <AnimatedIllustration type="guide_walkthrough" size="md" />
            <div className="flex flex-col items-end">
              <span className="px-2.5 py-1 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 text-xs font-mono font-black">
                05
              </span>
              <span className="text-[10px] text-cyan-400 font-bold mt-1">
                GUIDE • HELP
              </span>
            </div>
          </div>

          <div className="mt-3 space-y-1">
            <h3 className="text-xl sm:text-2xl font-black text-white group-hover:text-cyan-300 transition-colors leading-snug">
              {t.navHowTo}
            </h3>
            {currentLang !== "en" && (
              <p className="text-xs sm:text-sm font-bold text-cyan-400">
                {tEn.navHowTo}
              </p>
            )}
            <p className="text-xs text-slate-300 font-medium line-clamp-2 mt-0.5">
              {t.navHowToSub}
            </p>
          </div>

          <div className="flex items-center justify-between text-xs font-bold text-cyan-400 mt-4 pt-2 border-t border-slate-800/80">
            <span>{t.navHowTo}</span>
            <div className="flex items-center gap-1">
              <span>Start Guide</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </motion.button>

        {/* 6. Quick Scan QR / Enter 4-Digit Code Master Card */}
        <motion.button
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
          whileTap={{ scale: 0.98 }}
          onClick={onOpenQRScanner}
          className="group relative flex flex-col justify-between p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-amber-600/25 via-slate-900 to-slate-950 border-2 border-amber-500/70 hover:border-amber-400 hover:shadow-2xl hover:shadow-amber-500/20 transition-all text-left min-h-[220px] overflow-hidden"
        >
          <div className="flex items-start justify-between gap-3">
            <AnimatedIllustration type="qr_scanner" size="md" />
            <div className="flex flex-col items-end">
              <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/50 text-xs font-black uppercase">
                FAST SCAN
              </span>
              <span className="text-[10px] text-amber-400 font-bold mt-1">
                SCAN • CAMERA
              </span>
            </div>
          </div>

          <div className="mt-3 space-y-1">
            <h3 className="text-xl sm:text-2xl font-black text-white group-hover:text-amber-300 transition-colors leading-snug">
              {t.scanNotice}
            </h3>
            {currentLang !== "en" && (
              <p className="text-xs sm:text-sm font-bold text-amber-400">
                {tEn.scanNotice}
              </p>
            )}
            <p className="text-xs text-slate-300 font-medium line-clamp-2 mt-0.5">
              {t.scanOrEnterCode}
            </p>
          </div>

          <div className="flex items-center justify-between text-xs font-bold text-amber-400 mt-4 pt-2 border-t border-slate-800/80">
            <span>{t.scanNotice}</span>
            <div className="flex items-center gap-1">
              <span>Open Scanner</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </motion.button>
      </div>
    </div>
  );
};

