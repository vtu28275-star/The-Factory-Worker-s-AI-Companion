import React, { useEffect, useState } from "react";
import { SupportedLanguage, AppViewMode, ThemeMode } from "../types";
import { LANGUAGES, UI_TEXT } from "../utils/i18n";
import {
  Globe,
  PhoneCall,
  Volume2,
  Shield,
  Smartphone,
  LayoutDashboard,
  Monitor,
  Languages,
  Sparkles,
  Users,
  Coffee,
  AlertTriangle,
  Sun,
  Moon,
} from "lucide-react";
import { speakText, playAudioFeedbackTone } from "../utils/audioSpeech";

interface KioskHeaderProps {
  currentLang: SupportedLanguage;
  onOpenLanguageModal: () => void;
  viewMode: AppViewMode;
  onChangeViewMode: (mode: AppViewMode) => void;
  onEmergencyClick: () => void;
  isBilingualMode?: boolean;
  onToggleBilingualMode?: () => void;
  onQuickSwitchLang?: (lang: SupportedLanguage) => void;
  theme?: ThemeMode;
  onToggleTheme?: () => void;
  breakAlertsCount?: number;
  problemAlertsCount?: number;
  workingCount?: number;
}

export const KioskHeader: React.FC<KioskHeaderProps> = ({
  currentLang,
  onOpenLanguageModal,
  viewMode,
  onChangeViewMode,
  onEmergencyClick,
  isBilingualMode = true,
  onToggleBilingualMode,
  onQuickSwitchLang,
  theme = "light",
  onToggleTheme,
  breakAlertsCount = 4,
  problemAlertsCount = 3,
  workingCount = 136,
}) => {
  const [timeStr, setTimeStr] = useState<string>("");
  const [dateStr, setDateStr] = useState<string>("");
  const t = UI_TEXT[currentLang] || UI_TEXT.en;
  const activeLangInfo = LANGUAGES.find((l) => l.code === currentLang) || LANGUAGES[0];

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      );
      setDateStr(
        now.toLocaleDateString("en-IN", {
          weekday: "short",
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSpeakStation = () => {
    playAudioFeedbackTone("beep");
    speakText(
      currentLang === "hi"
        ? "SafeShift कियोस्क स्टेशन नंबर 1, श्रीपेरुम्बुदूर प्लांट 4, मुख्य शॉप फ्लोर।"
        : "SafeShift Kiosk Station #01, Sriperumbudur Plant 4, Main Assembly Floor.",
      currentLang
    );
  };

  const handleQuickLang = (code: SupportedLanguage) => {
    playAudioFeedbackTone("success");
    if (onQuickSwitchLang) {
      onQuickSwitchLang(code);
    }
  };

  const isLight = theme === "light";

  return (
    <header
      className={`border-b select-none sticky top-0 z-40 transition-colors ${
        isLight
          ? "bg-white/95 backdrop-blur-md border-slate-200 text-slate-900 shadow-sm"
          : "bg-slate-950/95 backdrop-blur-md border-slate-800 text-white"
      }`}
    >
      {/* Top Utility Bar for Environment Modes & Alerts */}
      <div
        className={`px-4 py-1.5 border-b flex flex-wrap items-center justify-between gap-2 text-xs ${
          isLight
            ? "bg-slate-50 border-slate-200 text-slate-700"
            : "bg-slate-900/90 border-slate-800/80 text-slate-300"
        }`}
      >
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 font-bold tracking-wide text-[11px]">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
            ONLINE • {workingCount} WORKERS ON DUTY
          </span>
          <span className="text-slate-500 hidden sm:inline text-[11px] font-medium">
            📍 Plant 4 (Sriperumbudur) • Live Status Board
          </span>
        </div>

        {/* Quick Language Selector Bar (English, Tamil, Telugu, Hindi) */}
        <div className="flex items-center gap-2">
          <div
            className={`flex items-center gap-1 p-1 rounded-xl border ${
              isLight ? "bg-slate-100 border-slate-200" : "bg-slate-950 border-slate-800"
            }`}
          >
            <button
              onClick={() => handleQuickLang("en")}
              className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition-all ${
                currentLang === "en"
                  ? "bg-amber-500 text-slate-950 shadow-sm"
                  : isLight
                  ? "text-slate-600 hover:text-slate-900"
                  : "text-slate-400 hover:text-white"
              }`}
              title="View in English"
            >
              🌐 English
            </button>
            <button
              onClick={() => handleQuickLang("ta")}
              className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition-all ${
                currentLang === "ta"
                  ? "bg-amber-500 text-slate-950 shadow-sm"
                  : isLight
                  ? "text-slate-600 hover:text-slate-900"
                  : "text-slate-400 hover:text-white"
              }`}
              title="தமிழில் பார்க்க (Tamil)"
            >
              🇮🇳 தமிழ்
            </button>
            <button
              onClick={() => handleQuickLang("te")}
              className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition-all ${
                currentLang === "te"
                  ? "bg-amber-500 text-slate-950 shadow-sm"
                  : isLight
                  ? "text-slate-600 hover:text-slate-900"
                  : "text-slate-400 hover:text-white"
              }`}
              title="తెలుగులో చూడండి (Telugu)"
            >
              🇮🇳 తెలుగు
            </button>
            <button
              onClick={() => handleQuickLang("hi")}
              className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition-all ${
                currentLang === "hi"
                  ? "bg-amber-500 text-slate-950 shadow-sm"
                  : isLight
                  ? "text-slate-600 hover:text-slate-900"
                  : "text-slate-400 hover:text-white"
              }`}
              title="हिंदी में देखें (Hindi)"
            >
              🇮🇳 हिंदी
            </button>
          </div>

          {/* Theme Toggle (Light / Dark) */}
          {onToggleTheme && (
            <button
              onClick={onToggleTheme}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all ${
                isLight
                  ? "bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700"
                  : "bg-slate-900 hover:bg-slate-800 border-slate-700 text-amber-300"
              }`}
              title={isLight ? "Switch to Dark Mode" : "Switch to Light Mode"}
            >
              {isLight ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-600" />
                  <span className="hidden md:inline">Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden md:inline">Dark Mode</span>
                </>
              )}
            </button>
          )}

          {/* View Mode Selector */}
          <div
            className={`flex items-center gap-1 p-1 rounded-xl border ${
              isLight ? "bg-slate-100 border-slate-200" : "bg-slate-950 border-slate-800"
            }`}
          >
            <button
              onClick={() => onChangeViewMode("workforce")}
              className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold transition-all ${
                viewMode === "workforce"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : isLight
                  ? "text-slate-600 hover:text-slate-900"
                  : "text-slate-400 hover:text-white"
              }`}
              title="Live Workforce & Alert Dashboard"
            >
              <Users className="w-3 h-3" />
              <span>Live Workforce</span>
            </button>
            <button
              onClick={() => onChangeViewMode("kiosk")}
              className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold transition-all ${
                viewMode === "kiosk"
                  ? "bg-slate-800 text-white shadow-sm"
                  : isLight
                  ? "text-slate-600 hover:text-slate-900"
                  : "text-slate-400 hover:text-white"
              }`}
              title="10-inch Industrial Touch Kiosk View"
            >
              <Monitor className="w-3 h-3" />
              <span className="hidden md:inline">Kiosk</span>
            </button>
            <button
              onClick={() => onChangeViewMode("manager")}
              className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold transition-all ${
                viewMode === "manager"
                  ? "bg-slate-800 text-white shadow-sm"
                  : isLight
                  ? "text-slate-600 hover:text-slate-900"
                  : "text-slate-400 hover:text-white"
              }`}
              title="Supervisor Notice Publisher & Grievance Admin"
            >
              <LayoutDashboard className="w-3 h-3" />
              <span className="hidden md:inline">Admin</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        {/* Brand & Station */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 flex items-center justify-center font-black shadow-md shadow-amber-500/20 border-2 border-amber-300">
            <Shield className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2">
                <span className={isLight ? "text-slate-900" : "text-white"}>Safe</span>
                <span className="text-amber-500">Shift</span>
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-amber-500/15 text-amber-800 border border-amber-300">
                Workforce & Safety
              </span>
            </div>
            <button
              onClick={handleSpeakStation}
              className={`text-xs flex items-center gap-1.5 text-left transition-colors font-semibold ${
                isLight
                  ? "text-slate-600 hover:text-amber-700"
                  : "text-slate-300 hover:text-amber-300"
              }`}
            >
              <span>{t.station}</span>
              <Volume2 className="w-3.5 h-3.5 text-amber-500" />
            </button>
          </div>
        </div>

        {/* Right Section: Alert Badges, Live Time, Emergency Button */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick Problem Alert Indicator */}
          {problemAlertsCount > 0 && (
            <button
              onClick={() => onChangeViewMode("workforce")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-100 hover:bg-red-200 text-red-800 border border-red-300 text-xs font-black transition-all animate-pulse"
              title={`${problemAlertsCount} active worker problem alerts`}
            >
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <span>{problemAlertsCount} Problems</span>
            </button>
          )}

          {/* Quick Break Alert Indicator */}
          {breakAlertsCount > 0 && (
            <button
              onClick={() => onChangeViewMode("workforce")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-xs font-black transition-all"
              title={`${breakAlertsCount} pending break requests`}
            >
              <Coffee className="w-4 h-4 text-amber-600" />
              <span>{breakAlertsCount} Break Alerts</span>
            </button>
          )}

          {/* Clock Tile */}
          <div
            className={`hidden lg:flex flex-col items-end px-3 py-1 rounded-xl border ${
              isLight
                ? "bg-slate-50 border-slate-200 text-slate-800"
                : "bg-slate-900/90 border-slate-800 text-amber-400"
            }`}
          >
            <span className="font-mono text-sm font-bold tracking-wider">{timeStr}</span>
            <span className="text-[10px] text-slate-500 font-semibold">{dateStr}</span>
          </div>

          {/* All Languages Button */}
          <button
            onClick={onOpenLanguageModal}
            className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs font-black border transition-all ${
              isLight
                ? "bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200 shadow-sm"
                : "bg-slate-900 hover:bg-slate-800 text-white border-slate-700"
            }`}
            aria-label="Translate / Change Language"
          >
            <Languages className="w-4 h-4 text-amber-500" />
            <span className="hidden sm:inline">{activeLangInfo.nativeName}</span>
            <Globe className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {/* Emergency Alert Button */}
          <button
            onClick={onEmergencyClick}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white rounded-xl font-black text-xs sm:text-sm shadow-md shadow-red-600/20 active:scale-95 transition-all"
            title="Emergency Medical / Fire Hotline (108)"
          >
            <PhoneCall className="w-4 h-4 animate-bounce" />
            <span className="hidden sm:inline">Emergency 108</span>
            <span className="sm:hidden font-mono font-bold">108</span>
          </button>
        </div>
      </div>
    </header>
  );
};
