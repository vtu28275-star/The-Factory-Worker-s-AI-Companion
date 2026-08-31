import React, { useState } from "react";
import { SupportedLanguage, BreakRequestAlert, WorkerMember } from "../types";
import { Coffee, X, Clock, CheckCircle2, User, AlertCircle, Droplets, Utensils, HeartPulse, Sparkles } from "lucide-react";
import { playAudioFeedbackTone, speakText } from "../utils/audioSpeech";

interface BreakRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLang: SupportedLanguage;
  workers: WorkerMember[];
  onRequestSubmitted: (newAlert: BreakRequestAlert) => void;
}

export const BreakRequestModal: React.FC<BreakRequestModalProps> = ({
  isOpen,
  onClose,
  currentLang,
  workers,
  onRequestSubmitted,
}) => {
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>("W-1044");
  const [breakType, setBreakType] = useState<"tea_hydration" | "lunch_rest" | "fatigue_relief" | "medical_rest">("tea_hydration");
  const [durationMins, setDurationMins] = useState<number>(15);
  const [notes, setNotes] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!isOpen) return null;

  const selectedWorker = workers.find((w) => w.id === selectedWorkerId) || workers[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    playAudioFeedbackTone("success");
    speakText(
      currentLang === "hi"
        ? `ब्रेक का अनुरोध दर्ज हो गया है। सुपरवाइजर को अलर्ट भेजा गया है।`
        : `Break request submitted for ${selectedWorker.name}. Supervisor alerted.`,
      currentLang
    );

    const newBreakAlert: BreakRequestAlert = {
      id: `BRK-${Date.now().toString().slice(-4)}`,
      workerId: selectedWorker.id,
      workerName: selectedWorker.name,
      department: selectedWorker.department,
      station: selectedWorker.station,
      breakType,
      continuousHours: selectedWorker.continuousHoursWorked || 3.5,
      requestedAt: "Just now",
      status: "pending",
      durationMins,
    };

    setTimeout(() => {
      onRequestSubmitted(newBreakAlert);
      setIsSubmitting(false);
      onClose();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden text-slate-900">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-white backdrop-blur-md shadow-inner">
              <Coffee className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-xl font-black">Request a Break • ब्रेक अनुरोध</h2>
              <p className="text-xs text-amber-100 font-medium">
                Instant Notification to Shift Supervisor & Floor Reliever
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

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Select Worker */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Select Worker / कार्यकर्ता चुनें
            </label>
            <div className="relative">
              <select
                value={selectedWorkerId}
                onChange={(e) => setSelectedWorkerId(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 font-bold text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                {workers
                  .filter((w) => w.dutyStatus !== "not_working")
                  .map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.id} - {w.name} ({w.department} • {w.station})
                    </option>
                  ))}
              </select>
            </div>

            {selectedWorker && (
              <div className="mt-2 p-3 bg-amber-50 rounded-2xl border border-amber-200/80 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-amber-700" />
                  <span className="font-bold text-slate-800">{selectedWorker.name}</span>
                  <span className="text-slate-500">({selectedWorker.nativeState})</span>
                </div>
                <div className="font-bold text-amber-800">
                  Worked: {selectedWorker.continuousHoursWorked} hrs continuous
                </div>
              </div>
            )}
          </div>

          {/* Break Type Preset Cards */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Break Type / ब्रेक का प्रकार
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setBreakType("tea_hydration");
                  setDurationMins(15);
                }}
                className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-start gap-2.5 ${
                  breakType === "tea_hydration"
                    ? "border-amber-500 bg-amber-50/80 text-slate-900 shadow-sm"
                    : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                }`}
              >
                <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
                  <Droplets className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-xs sm:text-sm">Tea & Hydration</div>
                  <div className="text-[11px] text-slate-500">15 mins • पानी / चाय</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setBreakType("fatigue_relief");
                  setDurationMins(15);
                }}
                className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-start gap-2.5 ${
                  breakType === "fatigue_relief"
                    ? "border-amber-500 bg-amber-50/80 text-slate-900 shadow-sm"
                    : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                }`}
              >
                <div className="p-2 rounded-xl bg-orange-100 text-orange-700">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-xs sm:text-sm">Fatigue / Rest</div>
                  <div className="text-[11px] text-slate-500">15 mins • थकान राहत</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setBreakType("lunch_rest");
                  setDurationMins(30);
                }}
                className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-start gap-2.5 ${
                  breakType === "lunch_rest"
                    ? "border-amber-500 bg-amber-50/80 text-slate-900 shadow-sm"
                    : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                }`}
              >
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                  <Utensils className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-xs sm:text-sm">Meal / Lunch</div>
                  <div className="text-[11px] text-slate-500">30 mins • भोजन विराम</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setBreakType("medical_rest");
                  setDurationMins(20);
                }}
                className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-start gap-2.5 ${
                  breakType === "medical_rest"
                    ? "border-amber-500 bg-amber-50/80 text-slate-900 shadow-sm"
                    : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                }`}
              >
                <div className="p-2 rounded-xl bg-red-100 text-red-700">
                  <HeartPulse className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-xs sm:text-sm">First Aid / Medical</div>
                  <div className="text-[11px] text-slate-500">20 mins • दवा / आराम</div>
                </div>
              </button>
            </div>
          </div>

          {/* Quick Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Optional Note (वैकल्पिक टिप्पणी)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Standing on press line since 6:00 AM, relief needed"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-2xl border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-sm transition-all"
            >
              Cancel (रद्द करें)
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-3 px-4 rounded-2xl bg-amber-500 hover:bg-amber-600 active:scale-95 text-slate-950 font-black text-sm shadow-md shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? "Alerting..." : "Send Break Alert (अलर्ट भेजें)"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
