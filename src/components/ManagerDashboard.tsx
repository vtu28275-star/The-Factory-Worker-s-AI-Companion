import React, { useState, useEffect } from "react";
import { Notice, Grievance, AnalyticsSummary, SupportedLanguage, WorkerProfile } from "../types";
import { LANGUAGES } from "../utils/i18n";
import { speakText, playAudioFeedbackTone } from "../utils/audioSpeech";
import QRCode from "qrcode";
import {
  LayoutDashboard,
  FilePlus,
  Inbox,
  BarChart3,
  Sheet,
  Sparkles,
  Volume2,
  Play,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Printer,
  QrCode,
  Users,
  ShieldAlert,
  Flame,
  Search,
  Filter,
  Check,
  Eye,
  RefreshCw,
  PlusCircle,
  HelpCircle
} from "lucide-react";

interface ManagerDashboardProps {
  notices: Notice[];
  grievances: Grievance[];
  onRefreshData: () => void;
  onNoticeCreated: (newNotice: Notice) => void;
}

export const ManagerDashboard: React.FC<ManagerDashboardProps> = ({
  notices,
  grievances,
  onRefreshData,
  onNoticeCreated,
}) => {
  const [activeTab, setActiveTab] = useState<"overview" | "notices" | "publisher" | "grievances" | "sheets">("overview");
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState<boolean>(true);

  // Notice Publisher Form State
  const [newTitleEn, setNewTitleEn] = useState<string>("");
  const [newSummaryEn, setNewSummaryEn] = useState<string>("");
  const [newCategory, setNewCategory] = useState<"safety" | "hr" | "shift" | "health" | "emergency">("safety");
  const [newPriority, setNewPriority] = useState<"medium" | "high" | "critical">("high");
  const [newDepartments, setNewDepartments] = useState<string>("Assembly Line 4, Paint Shop");
  const [newValidTo, setNewValidTo] = useState<string>("30 Sep 2026");
  const [translatedTitles, setTranslatedTitles] = useState<Record<string, string>>({});
  const [translatedSummaries, setTranslatedSummaries] = useState<Record<string, string>>({});
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [generatedQRUrl, setGeneratedQRUrl] = useState<string>("");
  const [publishedNotice, setPublishedNotice] = useState<Notice | null>(null);

  // Grievance management state
  const [selectedGrievance, setSelectedGrievance] = useState<Grievance | null>(grievances[0] || null);
  const [supervisorNoteInput, setSupervisorNoteInput] = useState<string>("");
  const [updatingGrievance, setUpdatingGrievance] = useState<boolean>(false);

  // Worker Database / Google Sheets Simulator
  const [workersList, setWorkersList] = useState<WorkerProfile[]>([]);
  const [isSyncingSheets, setIsSyncingSheets] = useState<boolean>(false);

  const fetchAnalytics = async () => {
    setLoadingAnalytics(true);
    try {
      const res = await fetch("/api/analytics/summary");
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const fetchWorkers = async () => {
    try {
      const res = await fetch("/api/workers/all");
      if (res.ok) {
        const data = await res.json();
        setWorkersList(data.workers || []);
      }
    } catch (e) {
      // Fallback
    }
  };

  useEffect(() => {
    fetchAnalytics();
    fetchWorkers();
  }, [notices.length, grievances.length]);

  // Auto-translate Notice draft using Gemini 3.7 Flash server endpoint
  const handleAutoTranslate = async () => {
    if (!newTitleEn.trim()) return;
    setIsTranslating(true);
    playAudioFeedbackTone("beep");
    try {
      const res = await fetch("/api/notices/auto-translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titleEn: newTitleEn,
          summaryEn: newSummaryEn,
          targetLanguages: ["hi", "bn", "or", "ta"],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setTranslatedTitles({ en: newTitleEn, ...data.translations.titles });
        setTranslatedSummaries({ en: newSummaryEn, ...data.translations.summaries });
        playAudioFeedbackTone("success");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsTranslating(false);
    }
  };

  // Publish Notice & Generate Physical QR Poster Data
  const handlePublishNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitleEn.trim()) return;
    setIsPublishing(true);
    playAudioFeedbackTone("beep");

    try {
      const payload = {
        title: { en: newTitleEn, ...translatedTitles },
        category: newCategory,
        priority: newPriority,
        departments: newDepartments.split(",").map((d) => d.trim()),
        validTo: newValidTo,
        summary: { en: newSummaryEn, ...translatedSummaries },
        actionSteps: [
          {
            icon: "glasses",
            label: { en: "Wear Required Protective Gear", hi: "अनिवार्य सुरक्षा उपकरण पहनें", bn: "প্রয়োজনীয় সরঞ্জাম পরুন", or: "ଆବଶ୍ୟକ ଉପକରଣ ପିନ୍ଧନ୍ତୁ", ta: "பாதுகாப்பு உடைகளை அணியவும்" },
            description: { en: "Inspect safety seal and inspect for damage", hi: "सील और नुकसान की जांच करें", bn: "সিল পরীক্ষা করুন", or: "ସିଲ୍ ଯାଞ୍ଚ କରନ୍ତୁ", ta: "சேதங்களை சரிபார்க்கவும்" },
          },
          {
            icon: "badge-check",
            label: { en: "Confirm with Station Incharge", hi: "स्टेशन इंचार्ज से पुष्टि करें", bn: "ইনচার্জের সাথে কথা বলুন", or: "ଷ୍ଟେସନ ଇନଚାର୍ଜ ଙ୍କୁ ଜଣାନ୍ତୁ", ta: "மேற்பார்வையாளரிடம் உறுதிப்படுத்தவும்" },
            description: { en: "Log acknowledgment in safety checklist", hi: "चेकलिस्ट में हस्ताक्षर करें", bn: "চেকলিস্টে সই করুন", or: "ଚେକଲିଷ୍ଟରେ ଦସ୍ତଖତ କରନ୍ତୁ", ta: "பதிவேட்டில் கையொப்பமிடுங்கள்" },
          },
        ],
      };

      const res = await fetch("/api/notices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        const created = data.notice;
        setPublishedNotice(created);
        onNoticeCreated(created);

        // Generate QR code data URL
        const qr = await QRCode.toDataURL(`https://safeshift.plant4.internal/n/${created.id}`);
        setGeneratedQRUrl(qr);
        playAudioFeedbackTone("success");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsPublishing(false);
    }
  };

  // Update Grievance Status
  const handleUpdateGrievanceStatus = async (status: string) => {
    if (!selectedGrievance) return;
    setUpdatingGrievance(true);
    playAudioFeedbackTone("beep");
    try {
      const res = await fetch(`/api/grievances/${selectedGrievance.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          supervisorNotes: supervisorNoteInput || selectedGrievance.supervisorNotes,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setSelectedGrievance(data.grievance);
        onRefreshData();
        playAudioFeedbackTone("success");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setUpdatingGrievance(false);
    }
  };

  // Sheets Sync Simulator
  const handleSyncSheets = () => {
    setIsSyncingSheets(true);
    playAudioFeedbackTone("beep");
    setTimeout(() => {
      setIsSyncingSheets(false);
      playAudioFeedbackTone("success");
      onRefreshData();
      fetchAnalytics();
    }, 900);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Top Supervisor Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-2 rounded-2xl">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setActiveTab("overview")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === "overview"
                ? "bg-amber-500 text-slate-950 shadow-md font-black"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Audit & Heatmap</span>
          </button>
          <button
            onClick={() => setActiveTab("publisher")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === "publisher"
                ? "bg-amber-500 text-slate-950 shadow-md font-black"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            <FilePlus className="w-4 h-4" />
            <span>Notice Studio & QR Poster</span>
          </button>
          <button
            onClick={() => setActiveTab("grievances")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all relative ${
              activeTab === "grievances"
                ? "bg-amber-500 text-slate-950 shadow-md font-black"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            <Inbox className="w-4 h-4" />
            <span>Voice Grievance Inbox</span>
            {grievances.filter((g) => g.status !== "resolved").length > 0 && (
              <span className="w-5 h-5 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center font-bold">
                {grievances.filter((g) => g.status !== "resolved").length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("sheets")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === "sheets"
                ? "bg-amber-500 text-slate-950 shadow-md font-black"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            <Sheet className="w-4 h-4" />
            <span>Google Sheets & Rosters</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchAnalytics}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-bold border border-slate-700"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingAnalytics ? "animate-spin" : ""}`} />
            <span>Refresh KPIs</span>
          </button>
        </div>
      </div>

      {/* TAB 1: Overview, KPIs & Department x Language Heatmap */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Top 4 KPI Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl space-y-2">
              <div className="flex items-center justify-between text-slate-400 text-xs font-bold">
                <span>Total Notice Scans</span>
                <Eye className="w-4 h-4 text-blue-400" />
              </div>
              <div className="text-3xl font-black text-white font-mono">
                {analytics?.totalViews || 124}
              </div>
              <div className="text-[11px] text-emerald-400 font-bold">
                ↑ +28% vs previous shift cycle
              </div>
            </div>

            <div className="bg-slate-900 border border-amber-500/40 p-5 rounded-3xl space-y-2">
              <div className="flex items-center justify-between text-amber-300 text-xs font-bold">
                <span>Audio Play Ratio (Literacy KPI)</span>
                <Volume2 className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-3xl font-black text-amber-400 font-mono">
                {analytics?.audioRatioPercent || 82}%
              </div>
              <div className="text-[11px] text-slate-400">
                {analytics?.totalAudioPlays || 102} workers listened to spoken voice
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl space-y-2">
              <div className="flex items-center justify-between text-slate-400 text-xs font-bold">
                <span>Voice Grievances Logged</span>
                <ShieldAlert className="w-4 h-4 text-purple-400" />
              </div>
              <div className="text-3xl font-black text-purple-400 font-mono">
                {analytics?.totalGrievances || grievances.length}
              </div>
              <div className="text-[11px] text-amber-400 font-bold">
                {analytics?.openGrievances || 2} Open / Pending Action
              </div>
            </div>

            <div className="bg-slate-900 border border-emerald-500/40 p-5 rounded-3xl space-y-2">
              <div className="flex items-center justify-between text-emerald-300 text-xs font-bold">
                <span>Active Touch Kiosks</span>
                <Users className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-3xl font-black text-emerald-400 font-mono">
                {analytics?.activeKiosksCount || 4} / 4
              </div>
              <div className="text-[11px] text-emerald-400 font-bold">
                ● 100% Uptime across Plant 4
              </div>
            </div>
          </div>

          {/* Department x Language Engagement Heatmap */}
          <div className="bg-slate-900 border-2 border-slate-800 rounded-3xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  <span>Department × Language Engagement Heatmap</span>
                  <span className="px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-xs font-bold">
                    Cold Spot Detection
                  </span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Tracks whether migrant cohorts in each factory line are accessing vital safety notices in their native tongue.
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs font-bold">
                <span className="flex items-center gap-1.5 text-red-400">
                  <span className="w-3 h-3 rounded bg-red-950 border border-red-500" />
                  Cold Spot (&lt;3 scans)
                </span>
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <span className="w-3 h-3 rounded bg-emerald-950 border border-emerald-500" />
                  Active Engagement
                </span>
              </div>
            </div>

            {analytics?.heatmap ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-3 px-4 font-black">Department / Shop Floor</th>
                      <th className="py-3 px-4 font-bold text-center">🇮🇳 Hindi</th>
                      <th className="py-3 px-4 font-bold text-center">🇮🇳 Bengali</th>
                      <th className="py-3 px-4 font-bold text-center">🇮🇳 Odia</th>
                      <th className="py-3 px-4 font-bold text-center">🇮🇳 Tamil</th>
                      <th className="py-3 px-4 font-bold text-center">🌐 English</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {Object.entries(analytics.heatmap).map(([dept, langMap]) => (
                      <tr key={dept} className="hover:bg-slate-850/50">
                        <td className="py-3.5 px-4 font-bold text-white font-sans">
                          {dept}
                        </td>
                        {["hi", "bn", "or", "ta", "en"].map((langCode) => {
                          const cell = langMap[langCode] || { views: 0, plays: 0, coldSpot: true };
                          return (
                            <td key={langCode} className="py-3.5 px-4 text-center">
                              <div
                                className={`inline-flex flex-col items-center justify-center p-2 rounded-xl border min-w-[75px] ${
                                  cell.coldSpot
                                    ? "bg-red-950/40 border-red-500/50 text-red-300"
                                    : "bg-emerald-950/40 border-emerald-500/50 text-emerald-300"
                                }`}
                              >
                                <span className="font-bold text-sm">
                                  {cell.views} scans
                                </span>
                                <span className="text-[10px] text-slate-400 font-sans">
                                  {cell.plays} audio
                                </span>
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-8 text-center text-slate-400 text-sm">
                Loading engagement matrix...
              </div>
            )}

            {/* Cold Spot Manager Alert Box */}
            <div className="p-4 rounded-2xl bg-amber-950/30 border border-amber-500/40 text-xs text-amber-200 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block mb-0.5">Manager Action Recommendation:</strong>
                Surface Treatment line shows low Odia and Bengali notice engagement. Shift supervisors are advised to demonstrate the audio QR scanner to the night-shift chemical handling team.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Multilingual Notice Publisher & Physical QR Poster Generator */}
      {activeTab === "publisher" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Creator Form */}
          <div className="bg-slate-900 border-2 border-slate-800 rounded-3xl p-6 sm:p-7 space-y-5">
            <div>
              <h3 className="text-xl font-black text-white flex items-center gap-2">
                <FilePlus className="w-5 h-5 text-amber-400" />
                <span>Notice Publisher & Multilingual Studio</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Draft notice in English; Gemini AI automatically generates high-accuracy Hindi, Bengali, Odia, and Tamil versions.
              </p>
            </div>

            <form onSubmit={handlePublishNotice} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">
                  Notice Title (English):
                </label>
                <input
                  type="text"
                  value={newTitleEn}
                  onChange={(e) => setNewTitleEn(e.target.value)}
                  placeholder="e.g. Mandatory Heat Stress & Hydration Break Protocol"
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-700 rounded-xl text-white font-medium focus:border-amber-400 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">
                  Summary & Key Instruction (English):
                </label>
                <textarea
                  value={newSummaryEn}
                  onChange={(e) => setNewSummaryEn(e.target.value)}
                  placeholder="e.g. All workers in Paint and Stamping lines must take a 10-minute electrolyte break at 11:30 AM and 03:30 PM. Water points are stationed at Line 4."
                  rows={3}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-700 rounded-xl text-white font-medium focus:border-amber-400 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Category:</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white font-bold focus:outline-none"
                  >
                    <option value="safety">Safety Protocol</option>
                    <option value="hr">HR & Policy</option>
                    <option value="shift">Shift & Bus</option>
                    <option value="health">Health & Sanitation</option>
                    <option value="emergency">Emergency Alert</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Priority:</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as any)}
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white font-bold focus:outline-none"
                  >
                    <option value="high">High Priority</option>
                    <option value="critical">Critical / Mandatory</option>
                    <option value="medium">Medium</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Applicable Departments:</label>
                  <input
                    type="text"
                    value={newDepartments}
                    onChange={(e) => setNewDepartments(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white font-medium focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Valid Till:</label>
                  <input
                    type="text"
                    value={newValidTo}
                    onChange={(e) => setNewValidTo(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white font-medium focus:outline-none"
                  />
                </div>
              </div>

              {/* Auto Translate Trigger Button */}
              <button
                type="button"
                onClick={handleAutoTranslate}
                disabled={!newTitleEn.trim() || isTranslating}
                className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-40 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isTranslating ? "Translating into 4 Regional Languages..." : "Generate Multilingual Translations (AI)"}</span>
              </button>

              {/* Multilingual Translation Previews */}
              {Object.keys(translatedTitles).length > 0 && (
                <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-2 text-xs">
                  <div className="text-amber-400 font-bold">Multilingual Titles:</div>
                  <div className="space-y-1">
                    <div><strong className="text-slate-400">Hindi:</strong> <span className="text-white">{translatedTitles.hi}</span></div>
                    <div><strong className="text-slate-400">Bengali:</strong> <span className="text-white">{translatedTitles.bn}</span></div>
                    <div><strong className="text-slate-400">Odia:</strong> <span className="text-white">{translatedTitles.or}</span></div>
                    <div><strong className="text-slate-400">Tamil:</strong> <span className="text-white">{translatedTitles.ta}</span></div>
                  </div>
                </div>
              )}

              {/* Publish Button */}
              <button
                type="submit"
                disabled={isPublishing}
                className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
              >
                <QrCode className="w-4 h-4" />
                <span>{isPublishing ? "Publishing & Generating QR..." : "Publish Notice & Generate Poster"}</span>
              </button>
            </form>
          </div>

          {/* Physical Poster Print Preview */}
          <div className="bg-slate-900 border-2 border-slate-800 rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <Printer className="w-5 h-5 text-amber-400" />
                <span>Printed Shopfloor Notice Preview</span>
              </h3>
              <button
                onClick={() => window.print()}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Poster</span>
              </button>
            </div>

            {/* A4 Sheet Mockup */}
            <div className="bg-white text-slate-950 p-6 rounded-2xl shadow-2xl border-4 border-amber-500 space-y-4">
              <div className="flex items-center justify-between border-b-2 border-slate-900 pb-3">
                <div>
                  <div className="text-2xl font-black tracking-tight text-slate-950">
                    Safe<span className="text-amber-600">Shift</span>
                  </div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                    Factory Safety & Policy Notice
                  </div>
                </div>
                <div className="text-right">
                  <div className="px-3 py-1 bg-red-600 text-white font-mono font-black text-lg rounded-lg">
                    #{publishedNotice?.shortCode || "1042"}
                  </div>
                </div>
              </div>

              {/* English & Regional Big Heading */}
              <div>
                <h4 className="text-lg font-black text-slate-900 leading-tight">
                  {publishedNotice ? publishedNotice.title.en : (newTitleEn || "Mandatory Chemical Handling Gloves Protocol")}
                </h4>
                <p className="text-xs font-bold text-slate-700 mt-1">
                  {publishedNotice?.title.hi || "रासायनिक दस्ताने पहनना अनिवार्य है • ରାସାୟନିକ ଗ୍ଲୋଭ୍ସ ପିନ୍ଧିବା ବାଧ୍ୟତାମୂଳକ"}
                </p>
              </div>

              {/* Center QR Code and 4-Digit PIN */}
              <div className="p-4 bg-slate-100 rounded-xl border-2 border-dashed border-slate-400 flex items-center justify-around gap-4">
                <div className="text-center">
                  <div className="w-28 h-28 bg-white p-1 rounded-lg border border-slate-300 shadow-sm flex items-center justify-center mx-auto">
                    {generatedQRUrl ? (
                      <img src={generatedQRUrl} alt="Notice QR" className="w-full h-full" />
                    ) : (
                      <QrCode className="w-20 h-20 text-slate-800" />
                    )}
                  </div>
                  <div className="text-[10px] font-bold text-slate-600 mt-1">
                    Scan with SafeShift Kiosk
                  </div>
                </div>

                <div className="text-center space-y-1">
                  <div className="text-[11px] font-bold text-slate-500 uppercase">
                    Or Enter 4-Digit Code:
                  </div>
                  <div className="text-4xl font-mono font-black text-amber-600 tracking-wider">
                    {publishedNotice?.shortCode || "1042"}
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium">
                    Audio available in 5 languages
                  </div>
                </div>
              </div>

              {/* Multilingual Audio Indicator Footer */}
              <div className="pt-2 border-t border-slate-300 flex items-center justify-between text-[10px] font-bold text-slate-600">
                <span>🔊 Audio: Hindi • Bengali • Odia • Tamil • English</span>
                <span>Plant 4 • Sriperumbudur</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Grievance Resolution Center */}
      {activeTab === "grievances" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Grievance Feed List */}
          <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3">
            <h3 className="text-base font-black text-white flex items-center justify-between">
              <span>Voice Complaints ({grievances.length})</span>
              <span className="text-xs text-amber-400 font-mono font-bold">Plant 4</span>
            </h3>

            <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
              {grievances.map((g) => (
                <button
                  key={g.id}
                  onClick={() => setSelectedGrievance(g)}
                  className={`w-full p-3.5 rounded-2xl border text-left transition-all ${
                    selectedGrievance?.id === g.id
                      ? "bg-purple-500/20 border-purple-400 shadow-lg"
                      : "bg-slate-950 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-xs font-mono font-black text-purple-300">
                      {g.id}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        g.status === "resolved"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : g.priority === "urgent"
                          ? "bg-red-500/20 text-red-400"
                          : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {g.status.replace("_", " ")}
                    </span>
                  </div>

                  <div className="text-xs font-bold text-white line-clamp-1">
                    {g.englishTranslation || g.originalTranscript}
                  </div>

                  <div className="text-[10px] text-slate-400 mt-1 flex items-center justify-between">
                    <span>{g.department}</span>
                    <span className="uppercase text-amber-400 font-mono font-bold">
                      {g.language} • {g.isAnonymous ? "Anonymous" : g.workerId}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Grievance Investigation Panel */}
          {selectedGrievance && (
            <div className="lg:col-span-2 bg-slate-900 border-2 border-slate-800 rounded-3xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-black text-white font-mono">
                      {selectedGrievance.id}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 text-xs font-bold uppercase">
                      {selectedGrievance.category.replace("_", " ")}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    Logged from {selectedGrievance.department} • Time: {new Date(selectedGrievance.createdAt).toLocaleString()}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Status:</span>
                  <select
                    value={selectedGrievance.status}
                    onChange={(e) => handleUpdateGrievanceStatus(e.target.value)}
                    className="bg-slate-950 text-amber-300 font-bold text-xs px-3 py-1.5 rounded-xl border border-slate-700"
                  >
                    <option value="submitted">Submitted</option>
                    <option value="under_investigation">Under Investigation</option>
                    <option value="action_taken">Action Taken</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
              </div>

              {/* Audio Listen & AI Translation Strip */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-purple-400">
                    <Volume2 className="w-4 h-4" />
                    <span>Original Spoken Voice Audio ({selectedGrievance.language.toUpperCase()}):</span>
                  </div>
                  <button
                    onClick={() => speakText(selectedGrievance.originalTranscript, selectedGrievance.language)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Play Native Audio</span>
                  </button>
                </div>

                <div className="p-3 bg-slate-900 rounded-xl text-xs text-slate-200">
                  <strong className="text-slate-400 block mb-0.5">Speech-to-Text Transcript:</strong>
                  {selectedGrievance.originalTranscript}
                </div>

                <div className="p-3 bg-emerald-950/30 border border-emerald-500/30 rounded-xl text-xs text-emerald-200">
                  <div className="flex items-center gap-1.5 font-bold text-emerald-400 mb-0.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Auto-Translated English Summary for HR:</span>
                  </div>
                  {selectedGrievance.englishTranslation}
                </div>
              </div>

              {/* Supervisor Action Notes */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-300">
                  Supervisor Audit & Corrective Action Log:
                </label>
                <textarea
                  value={supervisorNoteInput || selectedGrievance.supervisorNotes || ""}
                  onChange={(e) => setSupervisorNoteInput(e.target.value)}
                  placeholder="e.g. Inspected Line 4 ventilation fan and replaced PPE rubber gloves from store. Notified safety manager."
                  rows={3}
                  className="w-full p-3.5 bg-slate-950 border border-slate-700 rounded-2xl text-xs text-white focus:border-purple-400 focus:outline-none"
                />
                <button
                  onClick={() => handleUpdateGrievanceStatus(selectedGrievance.status)}
                  disabled={updatingGrievance}
                  className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl border border-slate-700"
                >
                  {updatingGrievance ? "Saving..." : "Save Supervisor Notes"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Google Sheets & Central Database Sync Simulator */}
      {activeTab === "sheets" && (
        <div className="bg-slate-900 border-2 border-slate-800 rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <Sheet className="w-5 h-5 text-emerald-400" />
                <span>Google Sheets Shift Roster Sync Connector</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Live link with Plant 4 Master Shift Roster sheet. Updates propagate to all shopfloor kiosks in real-time.
              </p>
            </div>

            <button
              onClick={handleSyncSheets}
              disabled={isSyncingSheets}
              className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl shadow-lg shadow-emerald-600/20 active:scale-95 transition-all"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncingSheets ? "animate-spin" : ""}`} />
              <span>{isSyncingSheets ? "Syncing with Kiosks..." : "Sync Google Sheet Now"}</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse font-sans">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 bg-slate-950/80">
                  <th className="py-3 px-4 font-bold">Worker ID</th>
                  <th className="py-3 px-4 font-bold">Full Name</th>
                  <th className="py-3 px-4 font-bold">Native State & Lang</th>
                  <th className="py-3 px-4 font-bold">Department</th>
                  <th className="py-3 px-4 font-bold">Current Shift</th>
                  <th className="py-3 px-4 font-bold">OT Hours</th>
                  <th className="py-3 px-4 font-bold">Leave Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 font-mono text-[11px]">
                {workersList.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-850">
                    <td className="py-3 px-4 font-bold text-amber-300">{w.id}</td>
                    <td className="py-3 px-4 font-sans font-bold text-white">{w.name}</td>
                    <td className="py-3 px-4 text-slate-300">{w.nativeState} ({w.primaryLanguage.toUpperCase()})</td>
                    <td className="py-3 px-4 text-slate-300 font-sans">{w.department} ({w.line})</td>
                    <td className="py-3 px-4 text-emerald-400 font-bold">{w.shifts[0]?.shiftTime || "06:00 - 14:30"}</td>
                    <td className="py-3 px-4 text-amber-400 font-bold">+{w.currentPayPeriod.otHours}h</td>
                    <td className="py-3 px-4 text-slate-300 font-sans">
                      CL: {w.leaveBalance.casual} • SL: {w.leaveBalance.sick} • EL: {w.leaveBalance.earned}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
