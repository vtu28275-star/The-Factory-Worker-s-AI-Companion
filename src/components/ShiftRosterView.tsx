import React, { useState, useEffect } from "react";
import { SupportedLanguage, WorkerProfile } from "../types";
import { UI_TEXT, LANGUAGES } from "../utils/i18n";
import { speakText, stopSpeaking, playAudioFeedbackTone } from "../utils/audioSpeech";
import {
  CalendarClock,
  ArrowLeft,
  Search,
  Volume2,
  Calendar,
  Clock,
  User,
  Building,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  CreditCard,
  Flame,
  ChevronRight,
  ShieldAlert
} from "lucide-react";

interface ShiftRosterViewProps {
  currentLang: SupportedLanguage;
  onBack: () => void;
  onOpenLanguageModal: () => void;
}

export const ShiftRosterView: React.FC<ShiftRosterViewProps> = ({
  currentLang,
  onBack,
  onOpenLanguageModal,
}) => {
  const [workerIdInput, setWorkerIdInput] = useState<string>("W-1082");
  const [worker, setWorker] = useState<WorkerProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);

  const t = UI_TEXT[currentLang];
  const activeLangInfo = LANGUAGES.find((l) => l.code === currentLang) || LANGUAGES[0];

  const fetchWorker = async (idToFetch: string) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/workers/${idToFetch}`);
      if (!res.ok) {
        throw new Error("Worker ID not found. Please verify your badge number.");
      }
      const data = await res.json();
      setWorker(data.worker);
      playAudioFeedbackTone("success");
    } catch (e: any) {
      setErrorMsg(e.message || "Failed to load worker profile.");
      playAudioFeedbackTone("beep");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorker("W-1082");
    return () => {
      stopSpeaking();
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (workerIdInput.trim()) {
      fetchWorker(workerIdInput.trim());
    }
  };

  const handleSpeakShiftSummary = () => {
    if (!worker) return;
    playAudioFeedbackTone("beep");
    setIsPlayingAudio(true);

    const todayShift = worker.shifts[0];
    let spokenPhrase = "";

    if (currentLang === "hi") {
      spokenPhrase = `नमस्ते ${worker.name} जी! आज आपकी ड्यूटी ${todayShift.department}, स्टेशन ${todayShift.station} पर है। समय: ${todayShift.shiftTime}। आपकी कुल बची हुई छुट्टियां: कैजुअल ${worker.leaveBalance.casual} दिन, मेडिकल ${worker.leaveBalance.sick} दिन और अर्नड लीव ${worker.leaveBalance.earned} दिन है।`;
    } else if (currentLang === "bn") {
      spokenPhrase = `নমস্কার ${worker.name}! আজকের শিফট ${todayShift.department}, স্টেশন ${todayShift.station}-এ। সময়: ${todayShift.shiftTime}। আপনার মোট ছুটির ব্যালেন্স: ক্যাজুয়াল ${worker.leaveBalance.casual} দিন এবং আর্নড লিভ ${worker.leaveBalance.earned} দিন।`;
    } else if (currentLang === "or") {
      spokenPhrase = `ନମସ୍କାର ${worker.name} ଭାଇ! ଆଜି ଆପଣଙ୍କର ଡ୍ୟୁଟି ${todayShift.department}, ଷ୍ଟେସନ୍ ${todayShift.station} ରେ ଅଛି। ସମୟ: ${todayShift.shiftTime}। ଆପଣଙ୍କର ବଳକା ଛୁଟି: କାଜୁଆଲ୍ ${worker.leaveBalance.casual} ଦିନ ଏବଂ ଅର୍ଣ୍ଣଡ୍ ଲିଭ୍ ${worker.leaveBalance.earned} ଦିନ ଅଛି।`;
    } else if (currentLang === "ta") {
      spokenPhrase = `வணக்கம் ${worker.name}! இன்றைய உங்கள் பணி ${todayShift.department} பிரிவில் ${todayShift.shiftTime} வரை உள்ளது. உங்கள் விடுப்பு இருப்பு ${worker.leaveBalance.earned} நாட்கள்.`;
    } else {
      spokenPhrase = `Hello ${worker.name}. Today your shift is in ${todayShift.department} at workstation ${todayShift.station} from ${todayShift.shiftTime}. You have ${worker.leaveBalance.earned} earned leaves remaining.`;
    }

    speakText(spokenPhrase, currentLang, {
      onEnd: () => setIsPlayingAudio(false),
      onError: () => setIsPlayingAudio(false),
    });
  };

  const sampleWorkers = [
    { id: "W-1082", name: "Bijoy Nayak (Odia)", dept: "Assembly B" },
    { id: "W-1045", name: "Mukesh Yadav (Hindi)", dept: "Stamping" },
    { id: "W-1099", name: "Sourav Mondal (Bengali)", dept: "Surface Treat" },
    { id: "W-1033", name: "Muruganandam (Tamil)", dept: "Quality Ctrl" },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-4 sm:py-6 space-y-6">
      {/* Back and Header */}
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-bold text-sm shadow-sm active:scale-95 transition-all"
        >
          <ArrowLeft className="w-5 h-5 text-blue-600" />
          <span>{t.backToHome}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenLanguageModal}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-sm"
          >
            <span>{activeLangInfo.flagIcon}</span>
            <span>{activeLangInfo.nativeName}</span>
          </button>
        </div>
      </div>

      {/* Search / Scan Worker ID Bar */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center font-bold">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">{t.enterWorkerId}</h2>
              <p className="text-xs text-slate-500">{t.scanBadge}</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={workerIdInput}
              onChange={(e) => setWorkerIdInput(e.target.value.toUpperCase())}
              placeholder={t.workerIdPlaceholder}
              className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white rounded-2xl text-slate-900 font-mono font-bold text-base focus:outline-none transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold rounded-2xl shadow-sm transition-all text-sm whitespace-nowrap"
          >
            {loading ? "Searching..." : t.lookupWorker}
          </button>
        </form>

        {/* Quick Sample Workers for Easy Touch */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <span className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">
            Quick Badge Tap:
          </span>
          {sampleWorkers.map((sw) => (
            <button
              key={sw.id}
              type="button"
              onClick={() => {
                setWorkerIdInput(sw.id);
                fetchWorker(sw.id);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold border transition-all ${
                worker?.id === sw.id
                  ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300"
              }`}
            >
              {sw.id} ({sw.dept})
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-500" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Worker Profile & Today's Shift Card */}
      {worker && (
        <div className="space-y-5">
          {/* Top Worker Profile Badge */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-3xl bg-white border border-slate-200 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black text-2xl shadow-sm">
                {worker.name[0]}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-bold text-slate-900">{worker.name}</h3>
                  <span className="px-2.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 text-xs font-mono font-bold">
                    {worker.id}
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium">
                  {worker.designation} • {worker.department} ({worker.line})
                </p>
                <p className="text-[11px] text-amber-700 font-semibold mt-0.5">
                  Origin: {worker.nativeState} • Preferred Language: {worker.primaryLanguage.toUpperCase()}
                </p>
              </div>
            </div>

            {/* Audio Hear Summary Button */}
            <button
              onClick={handleSpeakShiftSummary}
              className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-xs sm:text-sm active:scale-95 transition-all shadow-sm ${
                isPlayingAudio
                  ? "bg-amber-400 text-slate-950 ring-4 ring-amber-100 animate-pulse"
                  : "bg-blue-600 hover:bg-blue-700 text-white"
              }`}
            >
              <Volume2 className="w-5 h-5" />
              <span>{t.hearShiftAudio}</span>
            </button>
          </div>

          {/* Today's Shift Big Highlight Card */}
          {worker.shifts[0] && (
            <div className="bg-gradient-to-br from-blue-50 via-white to-slate-50 border-2 border-blue-200 rounded-3xl p-6 sm:p-7 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-bold uppercase tracking-wider">
                    TODAY&apos;S SHIFT
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {worker.shifts[0].dayOfWeek}, {worker.shifts[0].date}
                  </span>
                </div>
                {worker.shifts[0].isOvertime && (
                  <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-amber-600" />
                    +{worker.shifts[0].otHours}h OVERTIME
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                  <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 mb-1">
                    <Clock className="w-4 h-4 text-blue-600" />
                    <span>{t.shiftTimeLabel}</span>
                  </div>
                  <div className="text-lg font-bold text-slate-900 font-mono">
                    {worker.shifts[0].shiftTime}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                  <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 mb-1">
                    <Building className="w-4 h-4 text-blue-600" />
                    <span>{t.stationLabel}</span>
                  </div>
                  <div className="text-base font-bold text-slate-900">
                    {worker.shifts[0].station}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                  <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 mb-1">
                    <User className="w-4 h-4 text-blue-600" />
                    <span>{t.supervisorLabel}</span>
                  </div>
                  <div className="text-base font-bold text-slate-900">
                    {worker.shifts[0].supervisor}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Leave Balances Strip */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 space-y-3 shadow-sm">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-600" />
              <span>{t.leaveBalanceTitle}</span>
            </h4>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="text-2xl font-bold text-amber-700 font-mono">
                  {worker.leaveBalance.casual}
                </div>
                <div className="text-xs text-slate-500 font-semibold mt-0.5">
                  {t.casualLeave}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="text-2xl font-bold text-cyan-700 font-mono">
                  {worker.leaveBalance.sick}
                </div>
                <div className="text-xs text-slate-500 font-semibold mt-0.5">
                  {t.sickLeave}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="text-2xl font-bold text-emerald-700 font-mono">
                  {worker.leaveBalance.earned}
                </div>
                <div className="text-xs text-slate-500 font-semibold mt-0.5">
                  {t.earnedLeave}
                </div>
              </div>
            </div>
          </div>

          {/* Weekly 7-Day Visual Calendar */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 space-y-3 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-slate-900">
                {t.weeklyRoster}
              </h4>
              <div className="flex items-center gap-3 text-[11px] font-bold">
                <span className="flex items-center gap-1 text-emerald-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  {t.regularShift}
                </span>
                <span className="flex items-center gap-1 text-amber-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  {t.overtimeShift}
                </span>
                <span className="flex items-center gap-1 text-slate-500">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                  {t.weeklyOff}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {worker.shifts.map((s, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-2xl border flex flex-col justify-between min-h-[110px] ${
                    s.shiftType === "off"
                      ? "bg-slate-50 border-slate-200 text-slate-400"
                      : s.isOvertime
                      ? "bg-amber-50/70 border-amber-200 text-amber-900"
                      : "bg-emerald-50/70 border-emerald-200 text-emerald-900"
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold uppercase">{s.dayOfWeek.slice(0, 3)}</div>
                    <div className="text-[11px] text-slate-500">{s.date.slice(5)}</div>
                  </div>

                  <div className="my-1">
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-md inline-block ${
                        s.shiftType === "off"
                          ? "bg-slate-200 text-slate-600"
                          : s.isOvertime
                          ? "bg-amber-600 text-white"
                          : "bg-emerald-600 text-white"
                      }`}
                    >
                      {s.shiftType === "off"
                        ? "OFF"
                        : s.isOvertime
                        ? `OT (+${s.otHours}h)`
                        : "SHIFT"}
                    </span>
                  </div>

                  <div className="text-[10px] font-mono leading-tight truncate font-semibold">
                    {s.shiftType === "off" ? "Weekly Rest" : s.shiftTime.split("-")[0]}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
