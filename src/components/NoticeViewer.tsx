import React, { useState, useEffect } from "react";
import { SupportedLanguage, Notice } from "../types";
import { UI_TEXT, LANGUAGES } from "../utils/i18n";
import { speakText, stopSpeaking, playAudioFeedbackTone } from "../utils/audioSpeech";
import { motion } from "motion/react";
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  ShieldCheck,
  ThumbsUp,
  ThumbsDown,
  HelpCircle,
  ArrowLeft,
  Calendar,
  Building,
  CheckCircle2,
  Sparkles,
  Glasses,
  ShieldAlert,
  ShowerHead,
  Bus,
  BadgeCheck,
  Banknote,
  Fingerprint,
  Lock,
  PowerOff,
  Languages,
} from "lucide-react";

interface NoticeViewerProps {
  notice: Notice;
  currentLang: SupportedLanguage;
  onBack: () => void;
  onOpenLanguageModal: () => void;
}

export const NoticeViewer: React.FC<NoticeViewerProps> = ({
  notice,
  currentLang,
  onBack,
  onOpenLanguageModal,
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeAudioLang, setActiveAudioLang] = useState<SupportedLanguage>(currentLang === "hi" ? "hi" : "en");
  const [isSlowPace, setIsSlowPace] = useState<boolean>(false);
  const [surveyResponse, setSurveyResponse] = useState<string | null>(null);
  const [surveySubmitted, setSurveySubmitted] = useState<boolean>(false);

  const t = UI_TEXT[currentLang] || UI_TEXT.hi;
  const activeLangInfo = LANGUAGES.find((l) => l.code === currentLang) || LANGUAGES[0];

  // Pick audio for selected language or fallback
  const audioObjHi = notice.audios.hi || notice.audios.en;
  const audioObjEn = notice.audios.en || notice.audios.hi;

  useEffect(() => {
    // Increment audio play on server
    fetch(`/api/notices/${notice.id}/audio-play`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ language: currentLang, department: notice.departments[0] }),
    }).catch(() => {});

    return () => {
      stopSpeaking();
    };
  }, [notice.id, currentLang]);

  const handlePlayInLang = (lang: SupportedLanguage) => {
    if (isPlaying && activeAudioLang === lang) {
      stopSpeaking();
      setIsPlaying(false);
    } else {
      playAudioFeedbackTone("beep");
      stopSpeaking();
      setIsPlaying(true);
      setActiveAudioLang(lang);

      const audioObj = notice.audios[lang] || notice.audios.hi || notice.audios.en;
      const title = notice.title[lang] || notice.title.hi || notice.title.en;
      const summary = notice.summary[lang] || notice.summary.hi || notice.summary.en;
      const textToSpeak = audioObj ? audioObj.transcript : `${title}. ${summary}`;

      speakText(textToSpeak, lang, {
        rate: isSlowPace ? 0.75 : 0.88,
        onEnd: () => setIsPlaying(false),
        onError: () => setIsPlaying(false),
      });
    }
  };

  const handleRepeat = () => {
    playAudioFeedbackTone("beep");
    stopSpeaking();
    setIsPlaying(true);
    const lang = activeAudioLang;
    const audioObj = notice.audios[lang] || notice.audios.hi || notice.audios.en;
    const title = notice.title[lang] || notice.title.hi || notice.title.en;
    const summary = notice.summary[lang] || notice.summary.hi || notice.summary.en;
    const textToSpeak = audioObj ? audioObj.transcript : `${title}. ${summary}`;

    speakText(textToSpeak, lang, {
      rate: isSlowPace ? 0.75 : 0.88,
      onEnd: () => setIsPlaying(false),
      onError: () => setIsPlaying(false),
    });
  };

  const handleToggleSlow = () => {
    const nextSlow = !isSlowPace;
    setIsSlowPace(nextSlow);
    if (isPlaying) {
      stopSpeaking();
      const lang = activeAudioLang;
      const audioObj = notice.audios[lang] || notice.audios.hi || notice.audios.en;
      const title = notice.title[lang] || notice.title.hi || notice.title.en;
      const summary = notice.summary[lang] || notice.summary.hi || notice.summary.en;
      const textToSpeak = audioObj ? audioObj.transcript : `${title}. ${summary}`;

      speakText(textToSpeak, lang, {
        rate: nextSlow ? 0.75 : 0.88,
        onEnd: () => setIsPlaying(false),
        onError: () => setIsPlaying(false),
      });
    }
  };

  const handleSurvey = async (type: "thumbs_up" | "thumbs_down" | "need_help") => {
    playAudioFeedbackTone("success");
    setSurveyResponse(type);
    setSurveySubmitted(true);

    try {
      await fetch(`/api/notices/${notice.id}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          feedbackType: type,
          language: currentLang,
          department: notice.departments[0],
        }),
      });
    } catch (e) {
      console.error(e);
    }

    if (type === "thumbs_up") {
      speakText(
        "धन्यवाद! आपकी समझ दर्ज हो गई है। Thank you, your confirmation is recorded.",
        currentLang
      );
    } else if (type === "need_help") {
      speakText(
        "सहायता अलर्ट भेजा गया है। कृपया अपने सुपरवाइजर से मिलें। Assistance requested.",
        currentLang
      );
    }
  };

  // Helper icon renderer
  const renderActionIcon = (iconName: string) => {
    switch (iconName) {
      case "glasses":
        return <Glasses className="w-7 h-7 text-amber-400" />;
      case "shower-head":
        return <ShowerHead className="w-7 h-7 text-cyan-400" />;
      case "bus":
        return <Bus className="w-7 h-7 text-blue-400" />;
      case "badge-check":
        return <BadgeCheck className="w-7 h-7 text-emerald-400" />;
      case "banknote":
        return <Banknote className="w-7 h-7 text-emerald-400" />;
      case "fingerprint":
        return <Fingerprint className="w-7 h-7 text-purple-400" />;
      case "lock":
        return <Lock className="w-7 h-7 text-amber-400" />;
      case "power-off":
        return <PowerOff className="w-7 h-7 text-red-400" />;
      default:
        return <ShieldAlert className="w-7 h-7 text-amber-400" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-4 sm:py-6 space-y-6 relative z-10">
      {/* Top Nav Action: Back & Quick Language Switch */}
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white font-bold text-sm shadow-md active:scale-95 transition-all"
        >
          <ArrowLeft className="w-5 h-5 text-amber-400" />
          <span>मुख्य पृष्ठ (Back to Home)</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 hidden sm:inline">
            Notice Code:
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 font-mono font-black text-sm">
            #{notice.shortCode}
          </span>
          <button
            onClick={onOpenLanguageModal}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-amber-300 hover:bg-slate-800"
          >
            <span>{activeLangInfo.flagIcon}</span>
            <span>{activeLangInfo.nativeName}</span>
          </button>
        </div>
      </div>

      {/* Main Notice Display Card */}
      <div className="bg-slate-900/95 border-2 border-amber-500/50 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 backdrop-blur-md">
        {/* Notice Meta Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                notice.priority === "critical"
                  ? "bg-red-500/20 text-red-400 border border-red-500/40"
                  : "bg-amber-500/20 text-amber-300 border border-amber-500/40"
              }`}
            >
              {notice.category.toUpperCase()} • {notice.priority.toUpperCase()}
            </span>
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Building className="w-3.5 h-3.5 text-slate-500" />
              {notice.departments.join(", ")}
            </span>
          </div>
          <div className="text-xs text-slate-400 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            <span>Valid till {notice.validTo}</span>
          </div>
        </div>

        {/* Dual Language Header (Hindi + English) */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
            <Languages className="w-4 h-4" />
            <span>द्विभाषी सूचना • Bilingual Notice</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white leading-snug">
            {notice.title.hi || notice.title[currentLang]}
          </h1>
          <h2 className="text-lg sm:text-xl font-bold text-amber-300/90">
            {notice.title.en}
          </h2>
          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 text-sm text-slate-300 space-y-1">
            <p className="font-medium">{notice.summary.hi}</p>
            <p className="text-slate-400 text-xs">{notice.summary.en}</p>
          </div>
        </div>

        {/* Dual Tactile Audio Player Strip (Hindi & English) */}
        <div className="bg-gradient-to-r from-amber-500/15 via-slate-950 to-blue-500/15 border-2 border-amber-500/60 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {isPlaying && (
                <div className="flex items-center gap-1">
                  {[6, 14, 10, 18, 8].map((h, i) => (
                    <motion.span
                      key={i}
                      className="w-1 bg-amber-400 rounded-full"
                      animate={{ height: [4, h, 4] }}
                      transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
                    />
                  ))}
                </div>
              )}
              <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                {isPlaying
                  ? `आवाज बज रही है • Playing in ${activeAudioLang === "hi" ? "हिंदी (Hindi)" : "English"}`
                  : "आवाज में सुनें • Listen Audio"}
              </span>
            </div>
            <button
              onClick={handleToggleSlow}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                isSlowPace
                  ? "bg-amber-500 text-slate-950 font-black"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {isSlowPace ? "धीमी आवाज (Slow)" : "सामान्य गति (Normal)"}
            </button>
          </div>

          {/* Dual Big Play Buttons: Hindi & English */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Play in Hindi Button */}
            <button
              onClick={() => handlePlayInLang("hi")}
              className={`flex items-center justify-center gap-3 px-6 py-4 rounded-2xl font-black text-base transition-all active:scale-95 shadow-xl ${
                isPlaying && activeAudioLang === "hi"
                  ? "bg-red-500 hover:bg-red-400 text-white shadow-red-500/30"
                  : "bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/30"
              }`}
            >
              {isPlaying && activeAudioLang === "hi" ? (
                <>
                  <Pause className="w-6 h-6 fill-white" />
                  <span>रोकें (Pause Hindi)</span>
                </>
              ) : (
                <>
                  <Play className="w-6 h-6 fill-slate-950" />
                  <span>🇮🇳 हिन्दी में सुनें (Play Hindi)</span>
                </>
              )}
            </button>

            {/* Play in English Button */}
            <button
              onClick={() => handlePlayInLang("en")}
              className={`flex items-center justify-center gap-3 px-6 py-4 rounded-2xl font-black text-base transition-all active:scale-95 shadow-xl ${
                isPlaying && activeAudioLang === "en"
                  ? "bg-red-500 hover:bg-red-400 text-white shadow-red-500/30"
                  : "bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/30"
              }`}
            >
              {isPlaying && activeAudioLang === "en" ? (
                <>
                  <Pause className="w-6 h-6 fill-white" />
                  <span>Pause (English)</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-6 h-6" />
                  <span>🌐 Listen in English</span>
                </>
              )}
            </button>
          </div>

          {/* Repeat Button */}
          <div className="flex justify-end">
            <button
              onClick={handleRepeat}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 border border-slate-700 text-white font-bold text-xs"
            >
              <RotateCcw className="w-4 h-4 text-amber-400" />
              <span>दोबारा सुनें • Repeat from Start</span>
            </button>
          </div>

          {/* Spoken Transcript Preview */}
          <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800 text-xs text-slate-300 space-y-2">
            <div className="flex items-center gap-2 font-bold text-amber-400">
              <Volume2 className="w-3.5 h-3.5" />
              <span>ऑडियो पाठ (Audio Transcripts):</span>
            </div>
            {audioObjHi && (
              <p className="border-b border-slate-800/80 pb-2">
                <span className="font-bold text-white">हिन्दी: </span>
                {audioObjHi.transcript}
              </p>
            )}
            {audioObjEn && (
              <p>
                <span className="font-bold text-white">English: </span>
                {audioObjEn.transcript}
              </p>
            )}
          </div>
        </div>

        {/* Action Checklist with Pictogram Icons */}
        {notice.actionSteps && notice.actionSteps.length > 0 && (
          <div className="space-y-3 pt-2">
            <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span>जरूरी सुरक्षा कदम • Mandatory Action Checklist</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {notice.actionSteps.map((step, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-amber-500/40 transition-colors"
                >
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex-shrink-0">
                    {renderActionIcon(step.icon)}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">
                      {step.label.hi || step.label[currentLang]}
                    </h4>
                    <p className="text-xs font-semibold text-amber-300/80">
                      {step.label.en}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {step.description.hi || step.description[currentLang]}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {step.description.en}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Feedback Survey: Did you understand? */}
        <div className="pt-4 border-t border-slate-800">
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 text-center space-y-3">
            <h4 className="text-sm sm:text-base font-bold text-white">
              क्या आपको यह सूचना समझ आई? • Did you understand this notice?
            </h4>

            {surveySubmitted ? (
              <div className="flex items-center justify-center gap-2 text-emerald-400 font-bold text-sm py-2">
                <CheckCircle2 className="w-5 h-5" />
                <span>धन्यवाद! आपकी पुष्टि दर्ज हो गई है। (Feedback recorded!)</span>
              </div>
            ) : (
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  onClick={() => handleSurvey("thumbs_up")}
                  className="flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 font-bold text-sm active:scale-95 transition-all"
                >
                  <ThumbsUp className="w-5 h-5" />
                  <span>हां, समझ गया (Yes, Understood)</span>
                </button>
                <button
                  onClick={() => handleSurvey("thumbs_down")}
                  className="flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/40 font-bold text-sm active:scale-95 transition-all"
                >
                  <ThumbsDown className="w-5 h-5" />
                  <span>नहीं समझा (Didn't Understand)</span>
                </button>
                <button
                  onClick={() => handleSurvey("need_help")}
                  className="flex items-center gap-2 px-5 py-3 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/40 font-bold text-sm active:scale-95 transition-all"
                >
                  <HelpCircle className="w-5 h-5" />
                  <span>मदद चाहिए (Need In-Person Help)</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

