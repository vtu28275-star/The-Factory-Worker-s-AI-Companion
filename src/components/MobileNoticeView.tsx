import React, { useState } from "react";
import { SupportedLanguage, Notice, WorkerProfile } from "../types";
import { UI_TEXT, LANGUAGES } from "../utils/i18n";
import { speakText, stopSpeaking, playAudioFeedbackTone } from "../utils/audioSpeech";
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  ShieldAlert,
  Globe,
  Calendar,
  Building,
  CheckCircle2,
  ThumbsUp,
  ThumbsDown,
  HelpCircle,
  Smartphone,
  ChevronRight,
  Sparkles
} from "lucide-react";

interface MobileNoticeViewProps {
  notices: Notice[];
  currentLang: SupportedLanguage;
  onSelectLanguage: (lang: SupportedLanguage) => void;
}

export const MobileNoticeView: React.FC<MobileNoticeViewProps> = ({
  notices,
  currentLang,
  onSelectLanguage,
}) => {
  const [selectedNoticeId, setSelectedNoticeId] = useState<string>(notices[0]?.id || "");
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isSlow, setIsSlow] = useState<boolean>(false);
  const [surveyGiven, setSurveyGiven] = useState<boolean>(false);

  const t = UI_TEXT[currentLang];
  const activeNotice = notices.find((n) => n.id === selectedNoticeId) || notices[0];
  const activeLangInfo = LANGUAGES.find((l) => l.code === currentLang) || LANGUAGES[0];

  const audioObj = activeNotice?.audios[currentLang] || activeNotice?.audios.en || Object.values(activeNotice?.audios || {})[0];
  const title = activeNotice?.title[currentLang] || activeNotice?.title.en || "";
  const summary = activeNotice?.summary[currentLang] || activeNotice?.summary.en || "";

  const handlePlayToggle = () => {
    if (isPlaying) {
      stopSpeaking();
      setIsPlaying(false);
    } else {
      playAudioFeedbackTone("beep");
      setIsPlaying(true);
      const text = audioObj?.transcript || `${title}. ${summary}`;
      speakText(text, currentLang, {
        rate: isSlow ? 0.75 : 0.88,
        onEnd: () => setIsPlaying(false),
        onError: () => setIsPlaying(false),
      });
    }
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-slate-50 text-slate-900 pb-12 shadow-md border-x border-slate-200">
      {/* Mobile Shell Top Bar */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold shadow-sm">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900">SafeShift Mobile</div>
            <div className="text-[10px] text-blue-600 font-medium">Sriperumbudur Plant 4</div>
          </div>
        </div>

        {/* Mobile Language Switcher Dropdown */}
        <select
          value={currentLang}
          aria-label="Select language"
          onChange={(e) => {
            const l = e.target.value as SupportedLanguage;
            onSelectLanguage(l);
            playAudioFeedbackTone("beep");
          }}
          className="bg-slate-50 text-slate-800 font-bold text-xs px-2.5 py-1.5 rounded-xl border border-slate-200 focus:outline-none shadow-sm"
        >
          {LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.flagIcon} {lang.nativeName}
            </option>
          ))}
        </select>
      </div>

      {/* Notice Switcher Pills */}
      <div className="px-4 pt-3 pb-1 flex gap-2 overflow-x-auto no-scrollbar">
        {notices.map((n) => (
          <button
            key={n.id}
            onClick={() => {
              setSelectedNoticeId(n.id);
              stopSpeaking();
              setIsPlaying(false);
              setSurveyGiven(false);
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              selectedNoticeId === n.id
                ? "bg-blue-600 text-white font-bold shadow-sm"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            #{n.shortCode} • {n.category}
          </button>
        ))}
      </div>

      {activeNotice && (
        <div className="p-4 space-y-4">
          {/* Priority Alert Badge */}
          <div className="flex items-center justify-between">
            <span
              className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase ${
                activeNotice.priority === "critical"
                  ? "bg-red-50 text-red-700 border border-red-200"
                  : "bg-amber-50 text-amber-700 border border-amber-200"
              }`}
            >
              {activeNotice.priority.toUpperCase()} • {activeNotice.category.toUpperCase()}
            </span>
            <span className="text-[11px] text-slate-500 font-mono font-medium">
              Valid till {activeNotice.validTo}
            </span>
          </div>

          {/* Heading in Selected Language */}
          <div>
            <h1 className="text-xl font-bold text-slate-900 leading-tight">
              {title}
            </h1>
            {currentLang !== "en" && (
              <p className="text-xs text-slate-500 mt-0.5">{activeNotice.title.en}</p>
            )}
          </div>

          {/* Oversized Mobile Audio Play Button */}
          <div className="bg-gradient-to-br from-blue-50/80 via-white to-slate-50 border border-blue-200 rounded-2xl p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between text-xs text-blue-900 font-bold">
              <span>Voice Narration ({activeLangInfo.nativeName})</span>
              <button
                onClick={() => setIsSlow(!isSlow)}
                className={`px-2 py-0.5 rounded text-[10px] font-bold border transition-colors ${
                  isSlow ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-700 border-slate-200"
                }`}
              >
                {isSlow ? "0.8x Slow" : "Normal"}
              </button>
            </div>

            <button
              onClick={handlePlayToggle}
              className={`w-full py-4 rounded-xl font-bold text-base flex items-center justify-center gap-2 transition-all active:scale-95 shadow-sm ${
                isPlaying
                  ? "bg-red-600 text-white"
                  : "bg-blue-600 hover:bg-blue-700 text-white"
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-5 h-5 fill-white" />
                  <span>{t.pauseAudio}</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-white" />
                  <span>{t.playAudio}</span>
                </>
              )}
            </button>
          </div>

          {/* Spoken Text Box */}
          {audioObj && (
            <div className="p-3.5 bg-white rounded-xl border border-slate-200 text-xs text-slate-700 leading-relaxed shadow-sm">
              <span className="font-bold text-blue-700 block mb-0.5">Spoken Summary:</span>
              {audioObj.transcript}
            </div>
          )}

          {/* Action Steps */}
          {activeNotice.actionSteps && (
            <div className="space-y-2 pt-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Key Action Points:
              </h3>
              <div className="space-y-2">
                {activeNotice.actionSteps.map((step, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-white rounded-xl border border-slate-200 text-xs shadow-sm"
                  >
                    <div className="font-bold text-slate-900">
                      {step.label[currentLang] || step.label.en}
                    </div>
                    <div className="text-slate-600 text-[11px] mt-0.5">
                      {step.description[currentLang] || step.description.en}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Feedback Survey */}
          <div className="pt-3 border-t border-slate-200 text-center space-y-2">
            <div className="text-xs font-bold text-slate-700">
              {t.understandingSurvey}
            </div>
            {surveyGiven ? (
              <div className="text-emerald-700 text-xs font-bold py-1">
                {t.surveyThankYou}
              </div>
            ) : (
              <div className="flex justify-center gap-2">
                <button
                  onClick={() => {
                    setSurveyGiven(true);
                    playAudioFeedbackTone("success");
                  }}
                  className="px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-bold active:scale-95 shadow-sm"
                >
                  👍 {t.surveyYes}
                </button>
                <button
                  onClick={() => {
                    setSurveyGiven(true);
                    playAudioFeedbackTone("beep");
                  }}
                  className="px-4 py-2 bg-amber-50 text-amber-800 border border-amber-200 rounded-xl text-xs font-bold active:scale-95 shadow-sm"
                >
                  👎 {t.surveyNo}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
