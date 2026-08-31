import React from "react";
import { SupportedLanguage } from "../types";
import { LANGUAGES, UI_TEXT } from "../utils/i18n";
import { speakText, playAudioFeedbackTone } from "../utils/audioSpeech";
import { Check, Globe, Volume2, X } from "lucide-react";

interface LanguageSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLang: SupportedLanguage;
  onSelectLanguage: (lang: SupportedLanguage) => void;
}

export const LanguageSelectorModal: React.FC<LanguageSelectorModalProps> = ({
  isOpen,
  onClose,
  currentLang,
  onSelectLanguage,
}) => {
  if (!isOpen) return null;

  const handleSelect = (lang: SupportedLanguage, greeting: string) => {
    playAudioFeedbackTone("beep");
    onSelectLanguage(lang);
    speakText(greeting, lang);
    setTimeout(() => {
      onClose();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-2xl text-slate-900 relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 active:scale-95 flex items-center justify-center text-slate-600 hover:text-slate-900 border border-slate-200 transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header with audio prompt */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 mb-3">
            <Globe className="w-7 h-7" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            భాషను ఎంచుకోండి • மொழியைத் தேர்வு செய்க • अपनी भाषा चुनें
          </h2>
          <p className="text-sm text-slate-600 mt-1 font-semibold">
            Choose Language • Telugu • Tamil • Hindi • English • Bengali • Odia
          </p>
        </div>

        {/* Language Grid with large touch targets */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {LANGUAGES.map((lang) => {
            const isSelected = currentLang === lang.code;
            return (
              <button
                key={lang.code}
                onClick={() => handleSelect(lang.code, lang.greetingVoice)}
                className={`group relative flex items-center justify-between p-4 rounded-2xl border-2 transition-all active:scale-[0.98] text-left ${
                  isSelected
                    ? "bg-blue-50 border-blue-600 shadow-sm"
                    : "bg-slate-50 hover:bg-slate-100 border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span className="text-3xl">{lang.flagIcon}</span>
                  <div>
                    <div className={`text-xl font-bold transition-colors ${isSelected ? "text-blue-900" : "text-slate-900 group-hover:text-blue-600"}`}>
                      {lang.nativeName}
                    </div>
                    <div className="text-xs font-semibold text-slate-600">
                      {lang.englishName}
                    </div>
                    <div className="text-[10px] text-slate-400 font-medium">
                      {lang.region}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Volume2 className="w-5 h-5 text-slate-400 group-hover:text-blue-600" />
                  {isSelected && (
                    <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                      <Check className="w-4 h-4" />
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-center text-xs text-slate-500 text-center font-medium">
          💡 SafeShift will remember your chosen language for all audio announcements and rosters.
        </div>
      </div>
    </div>
  );
};
