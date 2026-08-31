import React, { useState } from "react";
import { SupportedLanguage, WorkerProblemAlert, WorkerMember } from "../types";
import { AlertTriangle, X, ShieldAlert, Wrench, Flame, HeartPulse, User, CheckCircle2, Mic, Volume2 } from "lucide-react";
import { playAudioFeedbackTone, speakText } from "../utils/audioSpeech";

interface ProblemAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLang: SupportedLanguage;
  workers: WorkerMember[];
  onAlertSubmitted: (newAlert: WorkerProblemAlert) => void;
  activeAlertToView?: WorkerProblemAlert | null;
  onResolveAlert?: (alertId: string) => void;
}

export const ProblemAlertModal: React.FC<ProblemAlertModalProps> = ({
  isOpen,
  onClose,
  currentLang,
  workers,
  onAlertSubmitted,
  activeAlertToView,
  onResolveAlert,
}) => {
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>("W-1082");
  const [category, setCategory] = useState<"safety_hazard" | "machine_fault" | "physical_fatigue" | "wage_issue" | "medical">("safety_hazard");
  const [severity, setSeverity] = useState<"low" | "medium" | "high" | "critical">("critical");
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [isRecording, setIsRecording] = useState<boolean>(false);

  if (!isOpen) return null;

  const selectedWorker = workers.find((w) => w.id === selectedWorkerId) || workers[0];

  const handlePresetSelect = (preset: { cat: typeof category; sev: typeof severity; t: string; d: string }) => {
    setCategory(preset.cat);
    setSeverity(preset.sev);
    setTitle(preset.t);
    setDescription(preset.d);
    playAudioFeedbackTone("beep");
  };

  const handleSimulateVoice = () => {
    setIsRecording(true);
    playAudioFeedbackTone("record_start");
    setTimeout(() => {
      setIsRecording(false);
      playAudioFeedbackTone("record_stop");
      setTitle("Conveyor emergency stop switch loose on Line 4");
      setDescription("Voice Audio Transcribed: জরুরি স্টপ সুইচ কাজ করছে না। فوری حفاظتی ایکشن درکار ہے۔ Emergency trip wire disconnected on sub-assembly station.");
    }, 1800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    playAudioFeedbackTone("alert");
    speakText(
      currentLang === "hi"
        ? `चेतावनी! ${selectedWorker.name} द्वारा समस्या दर्ज की गई है। सुपरवाइजर व सेफ्टी टीम को अलर्ट भेजा गया।`
        : `Worker alert dispatched for ${selectedWorker.name}. Safety lead alerted.`,
      currentLang
    );

    const newAlert: WorkerProblemAlert = {
      id: `ALRT-${Date.now().toString().slice(-4)}`,
      workerId: selectedWorker.id,
      workerName: selectedWorker.name,
      department: selectedWorker.department,
      station: selectedWorker.station,
      category,
      severity,
      title: title.trim(),
      description: description.trim() || title.trim(),
      reportedAt: "Just now",
      language: selectedWorker.primaryLanguage || currentLang,
      status: "open",
      assignedSupervisor: "Safety Lead On-Duty",
    };

    onAlertSubmitted(newAlert);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden text-slate-900">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-600 to-rose-600 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-white backdrop-blur-md shadow-inner animate-pulse">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-xl font-black">
                {activeAlertToView ? "Worker Problem Alert Details" : "Report Worker Problem / Alert • समस्या रिपोर्ट"}
              </h2>
              <p className="text-xs text-red-100 font-medium">
                Real-Time Plant Hazard, Machine Issue & Fatigue Dispatch System
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-black/15 hover:bg-black/25 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* View Active Alert Mode */}
        {activeAlertToView ? (
          <div className="p-6 space-y-5">
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-red-600 text-white font-bold text-xs uppercase tracking-wide">
                  {activeAlertToView.severity} SEVERITY
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  Reported: {activeAlertToView.reportedAt}
                </span>
              </div>
              <h3 className="text-lg font-black text-slate-900">{activeAlertToView.title}</h3>
              <p className="text-xs text-slate-700 leading-relaxed">{activeAlertToView.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="text-slate-500 font-semibold">Worker Name & ID</div>
                <div className="font-black text-slate-900 text-sm mt-0.5">
                  {activeAlertToView.workerName} ({activeAlertToView.workerId})
                </div>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="text-slate-500 font-semibold">Location / Station</div>
                <div className="font-black text-slate-900 text-sm mt-0.5">
                  {activeAlertToView.department} • {activeAlertToView.station}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  speakText(activeAlertToView.title + ". " + activeAlertToView.description, currentLang);
                }}
                className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-all"
              >
                <Volume2 className="w-4 h-4 text-slate-600" />
                <span>Listen Audio (ऑडियो सुनें)</span>
              </button>

              {onResolveAlert && (
                <button
                  type="button"
                  onClick={() => {
                    onResolveAlert(activeAlertToView.id);
                    onClose();
                  }}
                  className="flex-1 py-3 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-black text-xs shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Mark Resolved (समस्या हल हो गई)</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Create New Alert Form */
          <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            {/* Quick Presets */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                ⚡ 1-Click Common Factory Hazards / समस्या शॉर्टकट
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                <button
                  type="button"
                  onClick={() =>
                    handlePresetSelect({
                      cat: "safety_hazard",
                      sev: "critical",
                      t: "Emergency Stop Switch Failure",
                      d: "Conveyor trip wire loose. Danger of hand pinch on line.",
                    })
                  }
                  className="p-2.5 rounded-xl border border-red-200 bg-red-50/70 hover:bg-red-100 text-xs font-bold text-red-950 flex items-center gap-2 transition-all"
                >
                  <Flame className="w-4 h-4 text-red-600 shrink-0" />
                  <span>Conveyor Stop Switch Stalled</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handlePresetSelect({
                      cat: "safety_hazard",
                      sev: "high",
                      t: "Chemical PPE Tear / Acid Splash Risk",
                      d: "Nitrile glove tore while handling phosphoric acid bath.",
                    })
                  }
                  className="p-2.5 rounded-xl border border-amber-200 bg-amber-50/70 hover:bg-amber-100 text-xs font-bold text-amber-950 flex items-center gap-2 transition-all"
                >
                  <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Chemical PPE / Glove Torn</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handlePresetSelect({
                      cat: "machine_fault",
                      sev: "medium",
                      t: "Hydraulic Press Pressure Drop",
                      d: "Oil pressure below 140 PSI; die stroke jamming.",
                    })
                  }
                  className="p-2.5 rounded-xl border border-orange-200 bg-orange-50/70 hover:bg-orange-100 text-xs font-bold text-orange-950 flex items-center gap-2 transition-all"
                >
                  <Wrench className="w-4 h-4 text-orange-600 shrink-0" />
                  <span>Machine Stoppage / Pressure Drop</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handlePresetSelect({
                      cat: "physical_fatigue",
                      sev: "high",
                      t: "Worker Dizziness / Extreme Heat Fatigue",
                      d: "Operator experiencing acute dehydration and dizziness near drying oven.",
                    })
                  }
                  className="p-2.5 rounded-xl border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-xs font-bold text-rose-950 flex items-center gap-2 transition-all"
                >
                  <HeartPulse className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Worker Dizziness / First Aid</span>
                </button>
              </div>
            </div>

            {/* Select Worker */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Worker Affected (प्रभावित कार्यकर्ता)
              </label>
              <select
                value={selectedWorkerId}
                onChange={(e) => setSelectedWorkerId(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 font-bold text-xs focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                {workers.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.id} - {w.name} ({w.department} • {w.station})
                  </option>
                ))}
              </select>
            </div>

            {/* Title */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Problem Title / समस्या विवरण
                </label>
                <button
                  type="button"
                  onClick={handleSimulateVoice}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                    isRecording
                      ? "bg-red-600 text-white animate-pulse"
                      : "bg-red-50 hover:bg-red-100 text-red-700 border border-red-200"
                  }`}
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>{isRecording ? "Listening..." : "Speak Problem (बोलकर बताएं)"}</span>
                </button>
              </div>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Broken hydraulic safety guard on Press 2-C"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            {/* Severity Level */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Severity Level (गंभीरता स्तर)
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setSeverity("critical")}
                  className={`py-2 px-3 rounded-xl font-bold text-xs border transition-all ${
                    severity === "critical"
                      ? "bg-red-600 text-white border-red-600 shadow-sm"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  🚨 Critical / Urgent
                </button>
                <button
                  type="button"
                  onClick={() => setSeverity("high")}
                  className={`py-2 px-3 rounded-xl font-bold text-xs border transition-all ${
                    severity === "high"
                      ? "bg-orange-500 text-white border-orange-500 shadow-sm"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  ⚠️ High Priority
                </button>
                <button
                  type="button"
                  onClick={() => setSeverity("medium")}
                  className={`py-2 px-3 rounded-xl font-bold text-xs border transition-all ${
                    severity === "medium"
                      ? "bg-amber-500 text-slate-950 border-amber-500 shadow-sm"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  ℹ️ Moderate
                </button>
              </div>
            </div>

            {/* Submit Action */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 px-4 rounded-2xl border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-xs transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-3 px-4 rounded-2xl bg-red-600 hover:bg-red-500 active:scale-95 text-white font-black text-xs shadow-md shadow-red-600/30 transition-all flex items-center justify-center gap-2"
              >
                <AlertTriangle className="w-4 h-4" />
                <span>Dispatch Problem Alert</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
