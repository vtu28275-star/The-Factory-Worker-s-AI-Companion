import React, { useState, useEffect } from "react";
import {
  SupportedLanguage,
  AppViewMode,
  KioskScreen,
  Notice,
  Grievance,
  ThemeMode,
  WorkerMember,
  WorkerProblemAlert,
  BreakRequestAlert,
} from "./types";
import { KioskHeader } from "./components/KioskHeader";
import { LanguageSelectorModal } from "./components/LanguageSelectorModal";
import { QRScannerModal } from "./components/QRScannerModal";
import { KioskHome } from "./components/KioskHome";
import { NoticeViewer } from "./components/NoticeViewer";
import { ShiftRosterView } from "./components/ShiftRosterView";
import { VoiceGrievanceModal } from "./components/VoiceGrievanceModal";
import { PaySlipSummaryView } from "./components/PaySlipSummaryView";
import { HowToUseGuide } from "./components/HowToUseGuide";
import { MobileNoticeView } from "./components/MobileNoticeView";
import { ManagerDashboard } from "./components/ManagerDashboard";
import { WorkforceLiveBoard } from "./components/WorkforceLiveBoard";
import { BreakRequestModal } from "./components/BreakRequestModal";
import { ProblemAlertModal } from "./components/ProblemAlertModal";
import { BackgroundAnimation } from "./components/BackgroundAnimation";
import { playAudioFeedbackTone, speakText } from "./utils/audioSpeech";
import { INITIAL_WORKFORCE_MEMBERS, INITIAL_BREAK_ALERTS, INITIAL_PROBLEM_ALERTS } from "./data/mockWorkforce";
import { PhoneCall, AlertTriangle, X, ShieldAlert, HeartPulse, Flame, CheckCircle2 } from "lucide-react";

export default function App() {
  // Default to Workforce Live Board with clean Light theme as requested
  const [viewMode, setViewMode] = useState<AppViewMode>("workforce");
  const [currentLang, setCurrentLang] = useState<SupportedLanguage>("en");
  const [kioskScreen, setKioskScreen] = useState<KioskScreen>("home");
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [selectedNoticeId, setSelectedNoticeId] = useState<string>("notice-1042");

  // Workforce and Real-time Alerts State
  const [workers, setWorkers] = useState<WorkerMember[]>(INITIAL_WORKFORCE_MEMBERS);
  const [problemAlerts, setProblemAlerts] = useState<WorkerProblemAlert[]>(INITIAL_PROBLEM_ALERTS);
  const [breakAlerts, setBreakAlerts] = useState<BreakRequestAlert[]>(INITIAL_BREAK_ALERTS);

  // Modals state
  const [isBreakModalOpen, setIsBreakModalOpen] = useState<boolean>(false);
  const [isProblemModalOpen, setIsProblemModalOpen] = useState<boolean>(false);
  const [activeProblemAlertToView, setActiveProblemAlertToView] = useState<WorkerProblemAlert | null>(null);

  const [notices, setNotices] = useState<Notice[]>([]);
  const [grievances, setGrievances] = useState<Grievance[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [isLangModalOpen, setIsLangModalOpen] = useState<boolean>(false);
  const [isQRScannerOpen, setIsQRScannerOpen] = useState<boolean>(false);
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState<boolean>(false);
  const [notificationToast, setNotificationToast] = useState<{ message: string; type: "success" | "alert" | "info" } | null>(null);

  // Fetch initial notices and grievances from backend
  const fetchData = async () => {
    try {
      const [noticesRes, grievancesRes] = await Promise.all([
        fetch("/api/notices"),
        fetch("/api/grievances"),
      ]);

      if (noticesRes.ok) {
        const noticesData = await noticesRes.json();
        setNotices(noticesData.notices || []);
        if (noticesData.notices?.length > 0 && !selectedNoticeId) {
          setSelectedNoticeId(noticesData.notices[0].id);
        }
      }

      if (grievancesRes.ok) {
        const grievancesData = await grievancesRes.json();
        setGrievances(grievancesData.grievances || []);
      }
    } catch (e) {
      console.error("Failed to load initial data", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const showToast = (message: string, type: "success" | "alert" | "info" = "success") => {
    setNotificationToast({ message, type });
    setTimeout(() => {
      setNotificationToast(null);
    }, 4500);
  };

  const handleOpenNotice = (noticeId: string) => {
    setSelectedNoticeId(noticeId);
    setKioskScreen("notice_detail");
  };

  const handleEmergencyAlert = () => {
    setIsEmergencyModalOpen(true);
    playAudioFeedbackTone("alert");
    speakText(
      "Emergency assistance requested. Plant medical response and safety warden alerted.",
      currentLang
    );
  };

  // Break Request Approvals
  const handleApproveBreak = (alertId: string) => {
    const alert = breakAlerts.find((b) => b.id === alertId);
    if (!alert) return;

    playAudioFeedbackTone("success");
    speakText(
      currentLang === "hi"
        ? `${alert.workerName} के लिए 15 मिनट का ब्रेक स्वीकृत हुआ।`
        : `15 minute break approved for ${alert.workerName}. Relief worker notified.`,
      currentLang
    );

    setBreakAlerts((prev) =>
      prev.map((b) => (b.id === alertId ? { ...b, status: "approved", approvedAt: "Just now" } : b))
    );

    setWorkers((prev) =>
      prev.map((w) =>
        w.id === alert.workerId
          ? { ...w, dutyStatus: "on_break", continuousHoursWorked: 0 }
          : w
      )
    );

    showToast(`Break approved for ${alert.workerName} (${alert.durationMins} mins)`, "success");
  };

  // Problem Alert Resolution
  const handleResolveProblem = (alertId: string) => {
    const alert = problemAlerts.find((p) => p.id === alertId);
    if (!alert) return;

    playAudioFeedbackTone("success");
    speakText(
      currentLang === "hi"
        ? `समस्या हल हो गई है। ${alert.workerName} को सामान्य ड्यूटी पर अपडेट किया गया।`
        : `Problem resolved for ${alert.workerName}. Normal operation resumed.`,
      currentLang
    );

    setProblemAlerts((prev) =>
      prev.map((p) => (p.id === alertId ? { ...p, status: "resolved" } : p))
    );

    setWorkers((prev) =>
      prev.map((w) =>
        w.id === alert.workerId
          ? { ...w, dutyStatus: "working", activeProblemAlert: undefined }
          : w
      )
    );

    showToast(`Alert resolved: ${alert.title}`, "success");
  };

  // New Break Request Submitted
  const handleAddBreakAlert = (newAlert: BreakRequestAlert) => {
    setBreakAlerts((prev) => [newAlert, ...prev]);
    setWorkers((prev) =>
      prev.map((w) =>
        w.id === newAlert.workerId
          ? { ...w, dutyStatus: "needs_break", activeBreakAlert: newAlert }
          : w
      )
    );
    showToast(`New break request from ${newAlert.workerName}`, "info");
  };

  // New Problem Alert Submitted
  const handleAddProblemAlert = (newAlert: WorkerProblemAlert) => {
    setProblemAlerts((prev) => [newAlert, ...prev]);
    setWorkers((prev) =>
      prev.map((w) =>
        w.id === newAlert.workerId
          ? { ...w, dutyStatus: "has_problem", activeProblemAlert: newAlert }
          : w
      )
    );
    showToast(`🚨 Problem alert: ${newAlert.title}`, "alert");
  };

  const activeNotice = notices.find((n) => n.id === selectedNoticeId) || notices[0];

  const pendingBreakCount = breakAlerts.filter((b) => b.status === "pending").length;
  const activeProblemCount = problemAlerts.filter((p) => p.status !== "resolved").length;
  const workingHeadcount = workers.filter((w) => w.dutyStatus !== "not_working").length + 120;

  const isLight = theme === "light";

  return (
    <div
      className={`min-h-screen font-sans antialiased flex flex-col relative transition-colors ${
        isLight
          ? "bg-slate-100/90 text-slate-900 selection:bg-amber-500 selection:text-slate-950"
          : "bg-slate-950 text-white selection:bg-amber-500 selection:text-slate-950"
      }`}
    >
      {/* Background Animated Layer */}
      {!isLight && <BackgroundAnimation currentLang={currentLang} showPhotos={true} />}

      {/* Top Header Bar */}
      <KioskHeader
        currentLang={currentLang}
        onOpenLanguageModal={() => setIsLangModalOpen(true)}
        onQuickSwitchLang={(lang) => setCurrentLang(lang)}
        viewMode={viewMode}
        onChangeViewMode={(mode) => setViewMode(mode)}
        onEmergencyClick={handleEmergencyAlert}
        theme={theme}
        onToggleTheme={() => setTheme(theme === "light" ? "dark" : "light")}
        breakAlertsCount={pendingBreakCount}
        problemAlertsCount={activeProblemCount}
        workingCount={workingHeadcount}
      />

      {/* Toast Notification Alert */}
      {notificationToast && (
        <div className="fixed top-20 right-5 z-50 animate-in slide-in-from-top-4 duration-200">
          <div
            className={`px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-3 text-xs font-bold ${
              notificationToast.type === "alert"
                ? "bg-red-600 text-white border-red-500 shadow-red-600/30"
                : notificationToast.type === "info"
                ? "bg-amber-500 text-slate-950 border-amber-400 shadow-amber-500/30"
                : "bg-emerald-600 text-white border-emerald-500 shadow-emerald-600/30"
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{notificationToast.message}</span>
            <button
              onClick={() => setNotificationToast(null)}
              className="ml-2 p-1 hover:opacity-75"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col justify-start relative z-10">
        {/* 1. Live Workforce Board (Default) */}
        {viewMode === "workforce" ? (
          <WorkforceLiveBoard
            currentLang={currentLang}
            workers={workers}
            problemAlerts={problemAlerts}
            breakAlerts={breakAlerts}
            onOpenProblemModal={(alert) => {
              setActiveProblemAlertToView(alert || null);
              setIsProblemModalOpen(true);
            }}
            onOpenBreakModal={() => setIsBreakModalOpen(true)}
            onApproveBreak={handleApproveBreak}
            onResolveProblem={handleResolveProblem}
            onNavigateToKioskHome={() => setViewMode("kiosk")}
          />
        ) : viewMode === "manager" ? (
          <ManagerDashboard
            notices={notices}
            grievances={grievances}
            onRefreshData={fetchData}
            onNoticeCreated={(newNotice) => {
              setNotices((prev) => [newNotice, ...prev]);
            }}
          />
        ) : viewMode === "mobile" ? (
          <div className="p-4 sm:p-6 flex items-center justify-center flex-1">
            <MobileNoticeView
              notices={notices}
              currentLang={currentLang}
              onSelectLanguage={(lang) => setCurrentLang(lang)}
            />
          </div>
        ) : (
          /* KIOSK 10-inch Station Mode */
          <div className="py-2 flex-1">
            {kioskScreen === "home" && (
              <KioskHome
                currentLang={currentLang}
                onNavigate={(screen) => {
                  if (screen === "qr_scan") {
                    setIsQRScannerOpen(true);
                  } else {
                    setKioskScreen(screen);
                  }
                }}
                onOpenQRScanner={() => setIsQRScannerOpen(true)}
                latestNotice={notices[0] || null}
                onOpenNotice={handleOpenNotice}
                isBilingualMode={true}
              />
            )}

            {kioskScreen === "notice_detail" && activeNotice && (
              <NoticeViewer
                notice={activeNotice}
                currentLang={currentLang}
                onBack={() => setKioskScreen("home")}
                onOpenLanguageModal={() => setIsLangModalOpen(true)}
              />
            )}

            {kioskScreen === "shift_roster" && (
              <ShiftRosterView
                currentLang={currentLang}
                onBack={() => setKioskScreen("home")}
                onOpenLanguageModal={() => setIsLangModalOpen(true)}
              />
            )}

            {kioskScreen === "grievance" && (
              <VoiceGrievanceModal
                currentLang={currentLang}
                onBack={() => setKioskScreen("home")}
                onOpenLanguageModal={() => setIsLangModalOpen(true)}
              />
            )}

            {kioskScreen === "pay_summary" && (
              <PaySlipSummaryView
                currentLang={currentLang}
                onBack={() => setKioskScreen("home")}
                onOpenLanguageModal={() => setIsLangModalOpen(true)}
              />
            )}

            {kioskScreen === "how_to_use" && (
              <HowToUseGuide
                currentLang={currentLang}
                onBack={() => setKioskScreen("home")}
                onOpenLanguageModal={() => setIsLangModalOpen(true)}
              />
            )}
          </div>
        )}
      </main>

      {/* Break Request Modal */}
      <BreakRequestModal
        isOpen={isBreakModalOpen}
        onClose={() => setIsBreakModalOpen(false)}
        currentLang={currentLang}
        workers={workers}
        onRequestSubmitted={handleAddBreakAlert}
      />

      {/* Problem Alert Modal */}
      <ProblemAlertModal
        isOpen={isProblemModalOpen}
        onClose={() => {
          setIsProblemModalOpen(false);
          setActiveProblemAlertToView(null);
        }}
        currentLang={currentLang}
        workers={workers}
        onAlertSubmitted={handleAddProblemAlert}
        activeAlertToView={activeProblemAlertToView}
        onResolveAlert={handleResolveProblem}
      />

      {/* Language Selector Modal */}
      <LanguageSelectorModal
        isOpen={isLangModalOpen}
        onClose={() => setIsLangModalOpen(false)}
        currentLang={currentLang}
        onSelectLanguage={(lang) => setCurrentLang(lang)}
      />

      {/* QR & 4-Digit Code Scanner Modal */}
      <QRScannerModal
        isOpen={isQRScannerOpen}
        onClose={() => setIsQRScannerOpen(false)}
        currentLang={currentLang}
        notices={notices}
        onNoticeDetected={(noticeId) => handleOpenNotice(noticeId)}
      />

      {/* Emergency Hotline Alert Modal */}
      {isEmergencyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-white text-slate-900 border-2 border-red-500 rounded-3xl p-6 sm:p-8 shadow-2xl relative text-center space-y-5">
            <button
              onClick={() => setIsEmergencyModalOpen(false)}
              className="absolute top-5 right-5 w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center border border-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-20 h-20 rounded-full bg-red-100 text-red-600 border-2 border-red-300 mx-auto flex items-center justify-center shadow-lg shadow-red-500/20 animate-pulse">
              <PhoneCall className="w-10 h-10 text-red-600" />
            </div>

            <div>
              <h2 className="text-2xl font-black text-slate-900">
                Plant Emergency Response • आपातकालीन सहायता
              </h2>
              <p className="text-sm text-red-600 mt-1 font-bold">
                Plant 4 Emergency Control Room & First Aid Station
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-red-600 font-bold">
                  <HeartPulse className="w-4 h-4" />
                  <span>Plant Clinic / Ambulance</span>
                </div>
                <div className="text-xl font-mono font-black text-slate-900">
                  Ext. 108 / 401
                </div>
                <div className="text-[11px] text-slate-500">
                  Medical Room near Gate 2
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-amber-600 font-bold">
                  <Flame className="w-4 h-4" />
                  <span>Fire & Safety Warden</span>
                </div>
                <div className="text-xl font-mono font-black text-slate-900">
                  Ext. 101 / 404
                </div>
                <div className="text-[11px] text-slate-500">
                  Safety Officer On-Duty
                </div>
              </div>
            </div>

            <div className="text-xs text-slate-700 font-medium bg-amber-50 p-2.5 rounded-xl border border-amber-200">
              💡 Please stay near your workstation or Kiosk #01. Safety warden is dispatched.
            </div>

            <button
              onClick={() => setIsEmergencyModalOpen(false)}
              className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-black rounded-2xl active:scale-95 transition-all text-sm shadow-md shadow-red-600/20"
            >
              Close Alert • बंद करें
            </button>
          </div>
        </div>
      )}

      {/* Industrial Footer Ticker */}
      <footer
        className={`border-t px-4 py-2.5 text-center text-xs flex flex-wrap items-center justify-between gap-2 relative z-10 transition-colors ${
          isLight
            ? "bg-white border-slate-200 text-slate-600"
            : "bg-slate-900/90 border-slate-800 text-slate-400 backdrop-blur-sm"
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-bold text-slate-900">
            SafeShift Multilingual Workforce & Alert System
          </span>
          <span className="text-slate-500 hidden sm:inline">
            • Live Headcount, Break Alerts & Safety Incident Dispatch
          </span>
        </div>
        <div className="text-[11px] font-bold flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-200">
            🟢 {workingHeadcount} Working
          </span>
          <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-200">
            ⏳ {pendingBreakCount} Break Alerts
          </span>
          <span className="px-2 py-0.5 rounded-md bg-red-100 text-red-800 border border-red-200">
            🚨 {activeProblemCount} Problem Alerts
          </span>
        </div>
      </footer>
    </div>
  );
}
