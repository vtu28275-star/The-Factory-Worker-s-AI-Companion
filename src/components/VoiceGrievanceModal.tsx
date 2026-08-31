import React, { useState, useRef, useEffect } from "react";
import { SupportedLanguage } from "../types";
import { UI_TEXT, LANGUAGES } from "../utils/i18n";
import { speakText, stopSpeaking, playAudioFeedbackTone } from "../utils/audioSpeech";
import {
  Mic,
  Square,
  Play,
  RotateCcw,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Coins,
  UserX,
  Home,
  HeartPulse,
  HelpCircle,
  EyeOff,
  Sparkles,
  Lock,
  Loader2,
  Volume2
} from "lucide-react";

interface VoiceGrievanceModalProps {
  currentLang: SupportedLanguage;
  onBack: () => void;
  onOpenLanguageModal: () => void;
}

export const VoiceGrievanceModal: React.FC<VoiceGrievanceModalProps> = ({
  currentLang,
  onBack,
  onOpenLanguageModal,
}) => {
  const [category, setCategory] = useState<string>("safety_hazard");
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordDuration, setRecordDuration] = useState<number>(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [isAnonymous, setIsAnonymous] = useState<boolean>(true);
  const [workerId, setWorkerId] = useState<string>("W-1082");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submittedGrievance, setSubmittedGrievance] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [simulatedVoiceText, setSimulatedVoiceText] = useState<string>("");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<any>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  const t = UI_TEXT[currentLang];
  const activeLangInfo = LANGUAGES.find((l) => l.code === currentLang) || LANGUAGES[0];

  useEffect(() => {
    return () => {
      stopSpeaking();
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, []);

  const startRecording = async () => {
    setErrorMsg(null);
    setAudioBlob(null);
    setAudioUrl(null);
    setRecordDuration(0);
    audioChunksRef.current = [];

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        mediaRecorder.onstop = () => {
          const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
          setAudioBlob(blob);
          const url = URL.createObjectURL(blob);
          setAudioUrl(url);
          stream.getTracks().forEach((track) => track.stop());
        };

        mediaRecorder.start(200);
        setIsRecording(true);
        playAudioFeedbackTone("record_start");

        timerIntervalRef.current = setInterval(() => {
          setRecordDuration((prev) => prev + 1);
        }, 1000);
      } else {
        throw new Error("Microphone API not supported on this browser.");
      }
    } catch (err: any) {
      console.warn("Microphone access failed or denied:", err);
      // Fallback: Enable simulated voice sample
      setIsRecording(true);
      playAudioFeedbackTone("record_start");
      timerIntervalRef.current = setInterval(() => {
        setRecordDuration((prev) => prev + 1);
      }, 1000);
    }
  };

  const stopRecording = () => {
    setIsRecording(false);
    playAudioFeedbackTone("record_stop");
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    } else {
      // Set dummy audio blob if simulated
      const dummyBlob = new Blob(["demo_audio_data"], { type: "audio/webm" });
      setAudioBlob(dummyBlob);
    }
  };

  const handlePlayReview = () => {
    if (audioUrl) {
      if (!audioPlayerRef.current) {
        audioPlayerRef.current = new Audio(audioUrl);
      }
      audioPlayerRef.current.play();
    } else {
      // Spoken voice review preview
      const sampleText =
        simulatedVoiceText ||
        (currentLang === "hi"
          ? "लाइन 4 पर केमिकल कंटेनर से बदबू आ रही है और हमारे पास रबर के ग्लव्स नहीं हैं।"
          : currentLang === "bn"
          ? "লাইন ৪-এ কেমিক্যাল পাত্র থেকে গন্ধ বের হচ্ছে এবং গ্লাভস নেই।"
          : currentLang === "or"
          ? "ଲାଇନ୍ ୪ ରେ କେମିକାଲ୍ ବାସ୍ନା ଆସୁଛି ଏବଂ ଆମ ପାଖରେ ଗ୍ଲୋଭ୍ସ ନାହିଁ।"
          : currentLang === "ta"
          ? "லைன் 4 இல் ரசாயன வாடை வருகிறது மற்றும் கையுறைகள் இல்லை."
          : "Chemical fumes detected on Line 4 with no rubber gloves.");
      speakText(sampleText, currentLang);
    }
  };

  const handleSubmitGrievance = async () => {
    setSubmitting(true);
    setErrorMsg(null);
    playAudioFeedbackTone("beep");

    try {
      let base64Audio = "";
      if (audioBlob) {
        const reader = new FileReader();
        base64Audio = await new Promise((resolve) => {
          reader.onloadend = () => {
            const res = reader.result as string;
            resolve(res ? res.split(",")[1] : "");
          };
          reader.readAsDataURL(audioBlob);
        });
      }

      const payload = {
        workerId: isAnonymous ? undefined : workerId,
        isAnonymous,
        department: "Assembly Line 4",
        category,
        language: currentLang,
        audioBase64: base64Audio || undefined,
        simulatedText: simulatedVoiceText || undefined,
      };

      const res = await fetch("/api/grievances", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error("Failed to process grievance. Please try again.");
      }

      const data = await res.json();
      setSubmittedGrievance(data.grievance);
      playAudioFeedbackTone("success");

      // Spoken confirmation to worker in native language
      const confirmationSpeech =
        currentLang === "hi"
          ? `आपकी शिकायत संख्या ${data.grievance.id} सफलतापूर्वक दर्ज हो गई है। हमारे अधिकारी 24 घंटे में कार्रवाई करेंगे।`
          : currentLang === "bn"
          ? `আপনার অভিযোগ নম্বর ${data.grievance.id} সফলভাবে জমা হয়েছে।`
          : currentLang === "or"
          ? `ଆପଣଙ୍କ ଅଭିଯୋଗ ନମ୍ବର ${data.grievance.id} ସଫଳତାର ସହ ଦାଖଲ ହେଲା।`
          : currentLang === "ta"
          ? `உங்கள் புகார் எண் ${data.grievance.id} பெறப்பட்டது.`
          : `Your grievance ${data.grievance.id} has been logged for immediate review.`;

      speakText(confirmationSpeech, currentLang);
    } catch (e: any) {
      setErrorMsg(e.message || "Error submitting grievance.");
    } finally {
      setSubmitting(false);
    }
  };

  const categories = [
    { id: "safety_hazard", icon: AlertTriangle, color: "text-red-400 border-red-500/40 bg-red-500/10", label: t.catSafety },
    { id: "unpaid_ot_wage", icon: Coins, color: "text-amber-400 border-amber-500/40 bg-amber-500/10", label: t.catWage },
    { id: "supervisor_harassment", icon: UserX, color: "text-purple-400 border-purple-500/40 bg-purple-500/10", label: t.catSupervisor },
    { id: "hostel_food_sanitation", icon: Home, color: "text-blue-400 border-blue-500/40 bg-blue-500/10", label: t.catHostel },
    { id: "medical_health", icon: HeartPulse, color: "text-emerald-400 border-emerald-500/40 bg-emerald-500/10", label: t.catMedical },
    { id: "other", icon: HelpCircle, color: "text-slate-400 border-slate-700 bg-slate-800", label: t.catOther },
  ];

  const quickVoiceSamples = [
    { lang: "hi", text: "सुपरवाइजर ने पिछले हफ्ते का 4 घंटे का ओटी पैसा नहीं जोड़ा है।" },
    { lang: "or", text: "ଲାଇନ୍ ୩ ରେ ରାସାୟନିକ ବାଷ୍ପ ବାହାରୁଛି, ଆଖି ପୋଡୁଛି କିନ୍ତୁ ମାସ୍କ ନାହିଁ।" },
    { lang: "bn", text: "হোস্টেলের খাবার নষ্ট হয়ে গেছে এবং পানীয় জলের ফিল্টার খারাপ।" },
    { lang: "ta", text: "இரவு ஷிப்ட் முடிந்ததும் கம்பெனி பஸ் சரியான நேரத்தில் வரவில்லை." },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-4 sm:py-6 space-y-6">
      {/* Back Header */}
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-bold text-sm shadow-sm active:scale-95 transition-all"
        >
          <ArrowLeft className="w-5 h-5 text-purple-600" />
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

      {submittedGrievance ? (
        /* Success Screen */
        <div className="bg-white border-2 border-emerald-300 rounded-3xl p-6 sm:p-8 text-center space-y-6 shadow-sm animate-in zoom-in-95 duration-200">
          <div className="w-20 h-20 rounded-full bg-emerald-50 text-emerald-600 border-2 border-emerald-200 mx-auto flex items-center justify-center shadow-sm">
            <CheckCircle2 className="w-12 h-12" />
          </div>

          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {t.grievanceSuccessTitle}
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              {t.grievanceSuccessNote}
            </p>
          </div>

          {/* Grievance Ticket Code Badge */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 max-w-sm mx-auto">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
              {t.grievanceIdLabel}
            </div>
            <div className="text-3xl font-bold text-emerald-700 font-mono tracking-wider">
              {submittedGrievance.id}
            </div>
            <div className="text-[11px] text-slate-500 mt-1 font-semibold">
              Status: {submittedGrievance.status.toUpperCase()} • Priority: {submittedGrievance.priority.toUpperCase()}
            </div>
          </div>

          {/* Auto AI Transcript & English Translation Preview */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left space-y-2 text-xs">
            <div className="flex items-center gap-1.5 text-purple-700 font-bold">
              <Sparkles className="w-4 h-4" />
              <span>AI Multilingual Processing:</span>
            </div>
            <div>
              <span className="text-slate-500 font-medium">Your Native Speech: </span>
              <span className="text-slate-800 font-semibold">{submittedGrievance.originalTranscript}</span>
            </div>
            <div>
              <span className="text-slate-500 font-medium">Auto-Translated for Management: </span>
              <span className="text-emerald-700 font-semibold">{submittedGrievance.englishTranslation}</span>
            </div>
          </div>

          <button
            onClick={() => {
              setSubmittedGrievance(null);
              setAudioBlob(null);
              setAudioUrl(null);
              setRecordDuration(0);
            }}
            className="px-8 py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-2xl transition-all active:scale-95 shadow-sm"
          >
            {t.fileAnother}
          </button>
        </div>
      ) : (
        /* Grievance Input Form */
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="text-center space-y-1">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {t.grievanceTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              {t.navGrievanceSub}
            </p>
          </div>

          {/* Step 1: Category Picker */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-700">
              {t.grievanceStep1}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {categories.map((cat) => {
                const IconComponent = cat.icon;
                const isSelected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      playAudioFeedbackTone("beep");
                      setCategory(cat.id);
                    }}
                    className={`flex items-center gap-2.5 p-3 rounded-2xl border-2 transition-all active:scale-95 text-left ${
                      isSelected
                        ? "bg-purple-50 border-purple-500 text-purple-900 shadow-sm"
                        : "bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    <div className={`p-2 rounded-xl border ${cat.color} flex-shrink-0`}>
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold leading-tight">
                      {cat.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Microphone Push-to-Talk Big Button */}
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-bold text-slate-700">
              {t.grievanceStep2}
            </h3>

            <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 flex flex-col items-center justify-center space-y-4">
              {/* Big Record Button */}
              <button
                type="button"
                onClick={isRecording ? stopRecording : startRecording}
                className={`w-28 h-28 rounded-full flex flex-col items-center justify-center gap-1 transition-all active:scale-95 shadow-md ${
                  isRecording
                    ? "bg-red-600 text-white animate-pulse shadow-red-600/30 ring-8 ring-red-100"
                    : "bg-purple-600 hover:bg-purple-700 text-white shadow-purple-600/20"
                }`}
              >
                {isRecording ? (
                  <>
                    <Square className="w-10 h-10 fill-white" />
                    <span className="text-[11px] font-bold uppercase">
                      {t.stopRecording}
                    </span>
                  </>
                ) : (
                  <>
                    <Mic className="w-10 h-10 animate-bounce" />
                    <span className="text-[11px] font-bold uppercase text-center px-1">
                      {audioBlob ? "Record Again" : "Speak Now"}
                    </span>
                  </>
                )}
              </button>

              {/* Status / Waveform */}
              {isRecording ? (
                <div className="text-center space-y-2">
                  <div className="text-red-600 font-bold text-sm flex items-center justify-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                    <span>{t.recording}</span>
                  </div>
                  <div className="font-mono text-xl font-bold text-slate-900">
                    00:{recordDuration < 10 ? `0${recordDuration}` : recordDuration}
                  </div>
                </div>
              ) : audioBlob ? (
                <div className="text-center space-y-3 w-full">
                  <div className="text-emerald-700 font-bold text-xs flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>{t.recordingDone}</span>
                  </div>

                  <button
                    type="button"
                    onClick={handlePlayReview}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold border border-slate-200 active:scale-95 shadow-sm"
                  >
                    <Volume2 className="w-4 h-4 text-purple-600" />
                    <span>{t.playRecordedVoice}</span>
                  </button>
                </div>
              ) : (
                <div className="text-xs text-slate-500 text-center max-w-sm font-medium">
                  {t.pressToRecord}
                </div>
              )}
            </div>
          </div>

          {/* Quick Voice Demo Presets */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-purple-700">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Or test with a sample voice message:</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {quickVoiceSamples.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSimulatedVoiceText(sample.text);
                    setAudioBlob(new Blob(["demo"], { type: "audio/webm" }));
                    speakText(sample.text, sample.lang as SupportedLanguage);
                  }}
                  className={`p-2.5 rounded-xl text-left text-xs border transition-all ${
                    simulatedVoiceText === sample.text
                      ? "bg-purple-50 border-purple-400 text-purple-950 font-semibold"
                      : "bg-white border-slate-200 text-slate-700 hover:border-purple-300"
                  }`}
                >
                  <span className="font-bold text-purple-700 uppercase text-[10px] mr-1">
                    [{sample.lang}]:
                  </span>
                  <span className="line-clamp-1">{sample.text}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Anonymous Switch */}
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600 shadow-sm">
                <EyeOff className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <div className="text-xs sm:text-sm font-bold text-slate-900">
                  {t.anonymousLabel}
                </div>
                <div className="text-[11px] text-slate-500">
                  {t.anonymousHelp}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsAnonymous(!isAnonymous)}
              className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                isAnonymous ? "bg-amber-500" : "bg-slate-300"
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                  isAnonymous ? "translate-x-6" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {errorMsg && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs">
              {errorMsg}
            </div>
          )}

          {/* Final Submit Button */}
          <button
            type="button"
            onClick={handleSubmitGrievance}
            disabled={(!audioBlob && !simulatedVoiceText) || submitting}
            className="w-full py-4 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-2xl shadow-sm active:scale-95 transition-all text-base flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>{t.submitting}</span>
              </>
            ) : (
              <>
                <Mic className="w-5 h-5" />
                <span>{t.submitGrievance}</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};
