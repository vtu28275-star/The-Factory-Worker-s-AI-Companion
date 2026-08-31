import React, { useState, useMemo } from "react";
import { SupportedLanguage, WorkerMember, WorkerProblemAlert, BreakRequestAlert, WorkerDutyStatus } from "../types";
import { UI_TEXT, LANGUAGES } from "../utils/i18n";
import {
  Users,
  UserCheck,
  UserX,
  Coffee,
  AlertTriangle,
  Search,
  Filter,
  ArrowRight,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  CheckCircle2,
  BellRing,
  Volume2,
  Plus,
  Play,
  RotateCcw,
  Sparkles,
  ExternalLink,
  Flame,
  Check,
} from "lucide-react";
import { speakText, playAudioFeedbackTone } from "../utils/audioSpeech";

interface WorkforceLiveBoardProps {
  currentLang: SupportedLanguage;
  workers: WorkerMember[];
  problemAlerts: WorkerProblemAlert[];
  breakAlerts: BreakRequestAlert[];
  onOpenProblemModal: (alertToView?: WorkerProblemAlert | null) => void;
  onOpenBreakModal: () => void;
  onApproveBreak: (alertId: string) => void;
  onResolveProblem: (alertId: string) => void;
  onNavigateToKioskHome?: () => void;
}

export const WorkforceLiveBoard: React.FC<WorkforceLiveBoardProps> = ({
  currentLang,
  workers,
  problemAlerts,
  breakAlerts,
  onOpenProblemModal,
  onOpenBreakModal,
  onApproveBreak,
  onResolveProblem,
  onNavigateToKioskHome,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedDept, setSelectedDept] = useState<string>("all");
  const [activeTab, setActiveTab] = useState<"all" | "working" | "not_working" | "needs_break" | "on_break" | "has_problem">("all");

  const t = UI_TEXT[currentLang] || UI_TEXT.en;

  // Compute Headcount Metrics
  const metrics = useMemo(() => {
    const total = 160; // Total registered factory headcount
    const workingCount = workers.filter((w) => w.dutyStatus === "working" || w.dutyStatus === "needs_break" || w.dutyStatus === "has_problem").length + 120;
    const notWorkingCount = workers.filter((w) => w.dutyStatus === "not_working").length + 19;
    const onBreakCount = workers.filter((w) => w.dutyStatus === "on_break").length + 5;
    const needsBreakCount = breakAlerts.filter((b) => b.status === "pending").length;
    const problemCount = problemAlerts.filter((p) => p.status !== "resolved").length;

    return {
      total,
      working: workingCount,
      notWorking: notWorkingCount,
      onBreak: onBreakCount,
      needsBreak: needsBreakCount,
      hasProblem: problemCount,
    };
  }, [workers, breakAlerts, problemAlerts]);

  // Filtered Workers list
  const filteredWorkers = useMemo(() => {
    return workers.filter((w) => {
      const matchesSearch =
        w.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.station.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesDept = selectedDept === "all" || w.department === selectedDept;

      if (!matchesSearch || !matchesDept) return false;

      if (activeTab === "working") return w.dutyStatus === "working" || w.dutyStatus === "needs_break" || w.dutyStatus === "has_problem";
      if (activeTab === "not_working") return w.dutyStatus === "not_working";
      if (activeTab === "needs_break") return w.dutyStatus === "needs_break" || breakAlerts.some((b) => b.workerId === w.id && b.status === "pending");
      if (activeTab === "on_break") return w.dutyStatus === "on_break";
      if (activeTab === "has_problem") return w.dutyStatus === "has_problem" || problemAlerts.some((p) => p.workerId === w.id && p.status !== "resolved");

      return true;
    });
  }, [workers, searchTerm, selectedDept, activeTab, breakAlerts, problemAlerts]);

  const handleSpeakSummary = () => {
    playAudioFeedbackTone("beep");
    const summarySpeech =
      currentLang === "hi"
        ? `कुल कर्मचारी 160. वर्तमान में ${metrics.working} काम कर रहे हैं, ${metrics.notWorking} छुट्टी पर हैं, ${metrics.onBreak} ब्रेक पर हैं। ${metrics.hasProblem} समस्याएं और ${metrics.needsBreak} ब्रेक अलर्ट सक्रिय हैं।`
        : `Workforce Overview: Total 160 members. ${metrics.working} members currently working on shift, ${metrics.notWorking} off duty, and ${metrics.onBreak} on break. ${metrics.hasProblem} problem alerts and ${metrics.needsBreak} break requests active.`;
    speakText(summarySpeech, currentLang);
  };

  return (
    <div className="min-h-[calc(100vh-120px)] bg-slate-100/80 text-slate-900 p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Top Welcome & Mode Navigation Bar */}
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200/90 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
              LIVE REAL-TIME WORKFORCE MONITOR
            </span>
            <span className="text-xs text-slate-400 font-semibold">• Plant 4 Sriperumbudur</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <span>Factory Workforce & Alert Center</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">
            Real-time tracking of working members, off-duty workers, break requests, and hazard problem alerts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleSpeakSummary}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-2xl font-bold text-xs border border-slate-200 transition-all active:scale-95 shadow-sm"
          >
            <Volume2 className="w-4 h-4 text-slate-600" />
            <span>Voice Summary (आवाज में सुनें)</span>
          </button>

          <button
            onClick={onOpenBreakModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-2xl font-black text-xs shadow-md shadow-amber-500/20 transition-all active:scale-95"
          >
            <Coffee className="w-4 h-4" />
            <span>+ Request Break (ब्रेक मांगें)</span>
          </button>

          <button
            onClick={() => onOpenProblemModal(null)}
            className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-black text-xs shadow-md shadow-red-600/20 transition-all active:scale-95"
          >
            <AlertTriangle className="w-4 h-4" />
            <span>+ Report Problem (समस्या अलर्ट)</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto space-y-6">
        {/* ========================================================================= */}
        {/* 1. SIMPLE HIGH-VISIBILITY HEADCOUNT SUMMARY METRIC CARDS (LIGHT THEME) */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {/* Working People Card */}
          <div
            onClick={() => setActiveTab("working")}
            className={`p-5 rounded-3xl bg-white border-2 cursor-pointer transition-all ${
              activeTab === "working"
                ? "border-emerald-500 ring-2 ring-emerald-500/20 shadow-lg"
                : "border-slate-200/90 hover:border-emerald-300 hover:shadow-md"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Working Now
              </span>
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <UserCheck className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-3xl sm:text-4xl font-black text-slate-900">
                {metrics.working}
              </div>
              <div className="flex items-center gap-1 text-xs font-bold text-emerald-700 mt-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>On Shift / सक्रिय</span>
              </div>
            </div>
          </div>

          {/* Not Working People Card */}
          <div
            onClick={() => setActiveTab("not_working")}
            className={`p-5 rounded-3xl bg-white border-2 cursor-pointer transition-all ${
              activeTab === "not_working"
                ? "border-slate-600 ring-2 ring-slate-400/20 shadow-lg"
                : "border-slate-200/90 hover:border-slate-300 hover:shadow-md"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Not Working
              </span>
              <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
                <UserX className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-3xl sm:text-4xl font-black text-slate-900">
                {metrics.notWorking}
              </div>
              <div className="text-xs font-bold text-slate-500 mt-1">
                Off-Duty • Rest / Leave
              </div>
            </div>
          </div>

          {/* On Break Card */}
          <div
            onClick={() => setActiveTab("on_break")}
            className={`p-5 rounded-3xl bg-white border-2 cursor-pointer transition-all ${
              activeTab === "on_break"
                ? "border-blue-500 ring-2 ring-blue-500/20 shadow-lg"
                : "border-slate-200/90 hover:border-blue-300 hover:shadow-md"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                On Break
              </span>
              <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                <Coffee className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-3xl sm:text-4xl font-black text-slate-900">
                {metrics.onBreak}
              </div>
              <div className="text-xs font-bold text-blue-700 mt-1">
                Tea / Hydration (चाय विराम)
              </div>
            </div>
          </div>

          {/* Need Break Alert Card */}
          <div
            onClick={() => setActiveTab("needs_break")}
            className={`p-5 rounded-3xl bg-gradient-to-br from-amber-50 to-orange-50 border-2 cursor-pointer transition-all ${
              activeTab === "needs_break" || metrics.needsBreak > 0
                ? "border-amber-500 shadow-md ring-2 ring-amber-500/20"
                : "border-slate-200/90 hover:border-amber-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-900 uppercase tracking-wider">
                Need Break Alert
              </span>
              <div className="w-10 h-10 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center font-black animate-bounce">
                <BellRing className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-3xl sm:text-4xl font-black text-amber-950">
                {metrics.needsBreak}
              </div>
              <div className="text-xs font-bold text-amber-800 mt-1">
                ⚠️ Continuous Shift Relief
              </div>
            </div>
          </div>

          {/* Worker Problem Alert Card */}
          <div
            onClick={() => setActiveTab("has_problem")}
            className={`col-span-2 sm:col-span-1 p-5 rounded-3xl bg-gradient-to-br from-red-50 to-rose-50 border-2 cursor-pointer transition-all ${
              activeTab === "has_problem" || metrics.hasProblem > 0
                ? "border-red-500 shadow-md ring-2 ring-red-500/20"
                : "border-slate-200/90 hover:border-red-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-red-900 uppercase tracking-wider">
                Problem Alerts
              </span>
              <div className="w-10 h-10 rounded-2xl bg-red-600 text-white flex items-center justify-center font-black animate-pulse">
                <AlertTriangle className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-3xl sm:text-4xl font-black text-red-950">
                {metrics.hasProblem}
              </div>
              <div className="text-xs font-bold text-red-700 mt-1">
                🚨 Hazards & Issues Active
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 2. REAL-TIME ALERT BANNERS (IF WORKERS HAVE PROBLEM OR NEED BREAK) */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* PROBLEM ALERTS QUEUE */}
          <div className="bg-white rounded-3xl p-5 border border-red-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-red-100 text-red-600 flex items-center justify-center font-black">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-black text-slate-900">
                    Active Worker Problem Alerts ({problemAlerts.filter((p) => p.status !== "resolved").length})
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Immediate hazard alerts, equipment faults & health incidents
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-800 font-bold text-xs border border-red-200">
                Urgent Action
              </span>
            </div>

            <div className="space-y-3">
              {problemAlerts
                .filter((p) => p.status !== "resolved")
                .map((alert) => (
                  <div
                    key={alert.id}
                    className="p-4 rounded-2xl bg-red-50/70 border border-red-200 space-y-2.5 hover:bg-red-50 transition-all"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-red-600 text-white font-bold text-[10px] uppercase">
                            {alert.severity}
                          </span>
                          <span className="text-xs font-black text-slate-900">
                            {alert.workerName} ({alert.workerId})
                          </span>
                        </div>
                        <h3 className="text-sm font-black text-red-950 mt-1">
                          {alert.title}
                        </h3>
                      </div>
                      <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap">
                        {alert.reportedAt}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 line-clamp-2">
                      {alert.description}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-red-200/60 text-xs">
                      <div className="flex items-center gap-1.5 text-slate-600 font-semibold text-[11px]">
                        <MapPin className="w-3.5 h-3.5 text-red-500" />
                        <span>
                          {alert.department} • {alert.station}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onOpenProblemModal(alert)}
                          className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs border border-slate-200 transition-all"
                        >
                          View Details
                        </button>
                        <button
                          onClick={() => onResolveProblem(alert.id)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Resolve</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

              {problemAlerts.filter((p) => p.status !== "resolved").length === 0 && (
                <div className="p-6 text-center text-slate-500 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-1.5" />
                  <div className="font-bold text-xs text-slate-700">No Active Problem Alerts</div>
                  <div className="text-[11px]">All plant lines running smoothly with zero active hazards.</div>
                </div>
              )}
            </div>
          </div>

          {/* BREAK REQUESTS QUEUE */}
          <div className="bg-white rounded-3xl p-5 border border-amber-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-black">
                  <Coffee className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-black text-slate-900">
                    Break Needed Alerts ({breakAlerts.filter((b) => b.status === "pending").length})
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Workers requesting rest, hydration, or fatigue rotation
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 font-bold text-xs border border-amber-200">
                1-Click Approval
              </span>
            </div>

            <div className="space-y-3">
              {breakAlerts
                .filter((b) => b.status === "pending")
                .map((breakItem) => (
                  <div
                    key={breakItem.id}
                    className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2.5 hover:bg-amber-50 transition-all"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 font-black text-[10px] uppercase">
                            {breakItem.durationMins} MIN BREAK
                          </span>
                          <span className="text-xs font-black text-slate-900">
                            {breakItem.workerName} ({breakItem.workerId})
                          </span>
                        </div>
                        <div className="text-xs font-bold text-amber-900 mt-1">
                          Worked {breakItem.continuousHours} hrs continuously on shift
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap">
                        {breakItem.requestedAt}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-amber-200/60 text-xs">
                      <div className="flex items-center gap-1.5 text-slate-600 font-semibold text-[11px]">
                        <MapPin className="w-3.5 h-3.5 text-amber-600" />
                        <span>
                          {breakItem.department} • {breakItem.station}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onApproveBreak(breakItem.id)}
                          className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs shadow-sm transition-all flex items-center gap-1 active:scale-95"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve Break (अनुमति दें)</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

              {breakAlerts.filter((b) => b.status === "pending").length === 0 && (
                <div className="p-6 text-center text-slate-500 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-1.5" />
                  <div className="font-bold text-xs text-slate-700">No Pending Break Alerts</div>
                  <div className="text-[11px]">All active shift workers are within safe continuous rotation limits.</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 3. WORKFORCE LIVE DIRECTORY & STATUS TABLE */}
        {/* ========================================================================= */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-5">
          {/* Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-slate-900">
                Workforce Members ({filteredWorkers.length} shown)
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Live roster status by station, line assignment & continuous hours
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search worker by name, ID or station..."
                  className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500 w-60"
                />
              </div>

              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="all">All Departments</option>
                <option value="Assembly Line B">Assembly Line B</option>
                <option value="Stamping Line">Stamping Line</option>
                <option value="Surface Treatment">Surface Treatment</option>
                <option value="Chemical Dip Line">Chemical Dip Line</option>
                <option value="Quality Control">Quality Control</option>
                <option value="Logistics & Warehouse">Logistics & Warehouse</option>
              </select>
            </div>
          </div>

          {/* Tab buttons for quick status filtering */}
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
            <button
              onClick={() => setActiveTab("all")}
              className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all ${
                activeTab === "all"
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              All Workforce (160)
            </button>
            <button
              onClick={() => setActiveTab("working")}
              className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 ${
                activeTab === "working"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>🟢 Working ({metrics.working})</span>
            </button>
            <button
              onClick={() => setActiveTab("not_working")}
              className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 ${
                activeTab === "not_working"
                  ? "bg-slate-700 text-white shadow-sm"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <span>⚫ Not Working ({metrics.notWorking})</span>
            </button>
            <button
              onClick={() => setActiveTab("needs_break")}
              className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 ${
                activeTab === "needs_break"
                  ? "bg-amber-500 text-slate-950 shadow-sm"
                  : "bg-amber-50 text-amber-900 hover:bg-amber-100"
              }`}
            >
              <span>⏳ Need Break Alert ({metrics.needsBreak})</span>
            </button>
            <button
              onClick={() => setActiveTab("on_break")}
              className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 ${
                activeTab === "on_break"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-blue-50 text-blue-800 hover:bg-blue-100"
              }`}
            >
              <span>☕ On Break ({metrics.onBreak})</span>
            </button>
            <button
              onClick={() => setActiveTab("has_problem")}
              className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 ${
                activeTab === "has_problem"
                  ? "bg-red-600 text-white shadow-sm"
                  : "bg-red-50 text-red-800 hover:bg-red-100"
              }`}
            >
              <span>⚠️ Problem Alert ({metrics.hasProblem})</span>
            </button>
          </div>

          {/* Worker Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredWorkers.map((worker) => {
              const isWorking = worker.dutyStatus === "working" || worker.dutyStatus === "needs_break" || worker.dutyStatus === "has_problem";
              const isOff = worker.dutyStatus === "not_working";
              const isOnBreak = worker.dutyStatus === "on_break";
              const hasAlert = worker.dutyStatus === "has_problem";
              const needsBreak = worker.dutyStatus === "needs_break";

              return (
                <div
                  key={worker.id}
                  className={`p-4 rounded-2xl border-2 transition-all text-left flex flex-col justify-between space-y-3 ${
                    hasAlert
                      ? "bg-red-50/60 border-red-400 shadow-sm"
                      : needsBreak
                      ? "bg-amber-50/60 border-amber-400 shadow-sm"
                      : isOnBreak
                      ? "bg-blue-50/40 border-blue-300"
                      : isWorking
                      ? "bg-white border-slate-200 hover:border-emerald-300 hover:shadow-sm"
                      : "bg-slate-50/90 border-slate-200 opacity-80"
                  }`}
                >
                  <div>
                    {/* Header: ID, Language & Status Badge */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-black text-xs px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 border border-slate-200">
                          {worker.id}
                        </span>
                        <span className="text-[11px] font-bold text-slate-500">
                          {worker.nativeState}
                        </span>
                      </div>

                      {/* Status Tag */}
                      {hasAlert && (
                        <span className="px-2 py-0.5 rounded-full bg-red-600 text-white font-black text-[10px] animate-pulse">
                          🚨 PROBLEM ALERT
                        </span>
                      )}
                      {needsBreak && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-black text-[10px] animate-bounce">
                          ⏳ NEEDS BREAK
                        </span>
                      )}
                      {isOnBreak && (
                        <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold text-[10px]">
                          ☕ ON BREAK
                        </span>
                      )}
                      {isWorking && !hasAlert && !needsBreak && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          <span>WORKING</span>
                        </span>
                      )}
                      {isOff && (
                        <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-bold text-[10px]">
                          OFF DUTY
                        </span>
                      )}
                    </div>

                    {/* Worker Info */}
                    <div className="mt-2.5 space-y-1">
                      <h3 className="text-base font-black text-slate-900 leading-tight">
                        {worker.name}
                      </h3>
                      <p className="text-xs text-slate-600 font-medium">
                        {worker.designation}
                      </p>
                    </div>

                    {/* Department & Station */}
                    <div className="mt-3 p-2.5 rounded-xl bg-slate-100/70 border border-slate-200/80 space-y-1 text-xs">
                      <div className="flex items-center justify-between text-slate-700">
                        <span className="font-semibold">{worker.department}</span>
                        <span className="font-bold text-slate-900">{worker.station}</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200/60">
                        <span>Shift: {worker.shiftTime}</span>
                        {isWorking && (
                          <span className="font-bold text-slate-800">
                            Worked: {worker.continuousHoursWorked}h
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Quick Action Footer */}
                  <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between gap-2">
                    {hasAlert ? (
                      <button
                        onClick={() => onOpenProblemModal(worker.activeProblemAlert)}
                        className="w-full py-2 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black text-xs transition-all flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>View Hazard / Problem</span>
                      </button>
                    ) : needsBreak ? (
                      <button
                        onClick={() => {
                          const alert = breakAlerts.find((b) => b.workerId === worker.id);
                          if (alert) onApproveBreak(alert.id);
                        }}
                        className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs transition-all flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <Coffee className="w-3.5 h-3.5" />
                        <span>Approve 15m Break</span>
                      </button>
                    ) : isWorking ? (
                      <button
                        onClick={() => {
                          playAudioFeedbackTone("beep");
                          speakText(`${worker.name} is on duty at ${worker.station} in ${worker.department}. Continuous hours: ${worker.continuousHoursWorked}`, currentLang);
                        }}
                        className="w-full py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-all flex items-center justify-center gap-1"
                      >
                        <Phone className="w-3 h-3 text-slate-500" />
                        <span>{worker.contactNumber}</span>
                      </button>
                    ) : (
                      <div className="text-[11px] text-slate-500 font-medium italic w-full text-center py-1">
                        Resting until next shift
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
