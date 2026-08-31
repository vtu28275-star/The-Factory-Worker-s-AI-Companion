import React, { useState, useEffect } from "react";
import { SupportedLanguage, WorkerProfile } from "../types";
import { UI_TEXT, LANGUAGES } from "../utils/i18n";
import { speakText, stopSpeaking, playAudioFeedbackTone } from "../utils/audioSpeech";
import {
  Coins,
  ArrowLeft,
  Volume2,
  Calendar,
  Clock,
  TrendingUp,
  CreditCard,
  Building,
  CheckCircle2,
  HelpCircle,
  Banknote,
  Percent,
  MinusCircle,
  PlusCircle
} from "lucide-react";

interface PaySlipSummaryViewProps {
  currentLang: SupportedLanguage;
  onBack: () => void;
  onOpenLanguageModal: () => void;
}

export const PaySlipSummaryView: React.FC<PaySlipSummaryViewProps> = ({
  currentLang,
  onBack,
  onOpenLanguageModal,
}) => {
  const [worker, setWorker] = useState<WorkerProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);

  const t = UI_TEXT[currentLang];
  const activeLangInfo = LANGUAGES.find((l) => l.code === currentLang) || LANGUAGES[0];

  useEffect(() => {
    fetch("/api/workers/W-1082")
      .then((r) => r.json())
      .then((data) => {
        setWorker(data.worker);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    return () => {
      stopSpeaking();
    };
  }, []);

  const handleSpeakPayExplanation = () => {
    if (!worker) return;
    playAudioFeedbackTone("beep");
    setIsPlayingAudio(true);

    const pay = worker.currentPayPeriod;
    let spokenText = "";

    if (currentLang === "hi") {
      spokenText = `नमस्ते ${worker.name} जी! ${pay.month} के लिए आपकी कुल कमाई ₹${pay.grossPay} है। आपने ${pay.daysWorked} दिन काम किया और ${pay.otHours} घंटे ओवरटाइम किया, जिसका आपको ₹${pay.otPay} अतिरिक्त मिला है। पीएफ और ईएसआई कटने के बाद आपके बैंक खाते में ₹${pay.netPay} आएंगे। वेतन ${pay.disbursalDate} तक आ जाएगा।`;
    } else if (currentLang === "bn") {
      spokenText = `নমস্কার ${worker.name}! ${pay.month} মাসের আপনার মোট উপার্জন ₹${pay.grossPay}। আপনি ${pay.otHours} ঘণ্টা ওভারটাইম করেছেন। আপনার অ্যাকাউন্টে আসবে ₹${pay.netPay}।`;
    } else if (currentLang === "or") {
      spokenText = `ନମସ୍କାର ${worker.name} ଭାଇ! ${pay.month} ମାସ ପାଇଁ ଆପଣଙ୍କର ମୋଟ ଆୟ ₹${pay.grossPay} ଟଙ୍କା। ଆପଣ ${pay.otHours} ଘଣ୍ଟା ଓଭରଟାଇମ୍ କରିଛନ୍ତି ଯାହାର ମୂଲ୍ୟ ₹${pay.otPay} ଟଙ୍କା। ସବୁ କଟାକଟି ପରେ ଆପଣଙ୍କ ବ୍ୟାଙ୍କ ଖାତାକୁ ₹${pay.netPay} ଟଙ୍କା ଆସିବ। ଦରମା ${pay.disbursalDate} ତାରିଖରେ ମିଳିବ।`;
    } else if (currentLang === "ta") {
      spokenText = `வணக்கம் ${worker.name}! ${pay.month} மாதத்திற்கான உங்கள் நிகர ஊதியம் ₹${pay.netPay}. நீங்கள் ${pay.otHours} மணிநேரம் கூடுதல் பணி செய்துள்ளீர்கள்.`;
    } else {
      spokenText = `Hello ${worker.name}. For ${pay.month}, your gross earnings are ₹${pay.grossPay}. With ${pay.otHours} hours overtime of ₹${pay.otPay}, your net payout is ₹${pay.netPay}, scheduled for ${pay.disbursalDate}.`;
    }

    speakText(spokenText, currentLang, {
      onEnd: () => setIsPlayingAudio(false),
      onError: () => setIsPlayingAudio(false),
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-4 sm:py-6 space-y-6">
      {/* Top Header */}
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-bold text-sm shadow-sm active:scale-95 transition-all"
        >
          <ArrowLeft className="w-5 h-5 text-amber-600" />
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

      {worker && (
        <div className="space-y-6">
          {/* Top Profile Card with Spoken Audio Action */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{worker.name}</h2>
                <span className="px-2.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-xs font-mono font-bold">
                  {worker.id}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {worker.department} • {worker.currentPayPeriod.month} Pay Period
              </p>
            </div>

            <button
              onClick={handleSpeakPayExplanation}
              className={`flex items-center gap-2 px-5 py-3.5 rounded-2xl font-bold text-xs sm:text-sm active:scale-95 transition-all shadow-sm ${
                isPlayingAudio
                  ? "bg-amber-400 text-slate-950 ring-4 ring-amber-100 animate-pulse"
                  : "bg-amber-500 hover:bg-amber-400 text-slate-950"
              }`}
            >
              <Volume2 className="w-5 h-5" />
              <span>Listen in {activeLangInfo.nativeName}</span>
            </button>
          </div>

          {/* Big Take-Home Pay Highlight Card */}
          <div className="bg-gradient-to-br from-amber-50/60 via-white to-emerald-50/60 border-2 border-amber-300 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="text-center space-y-2">
              <span className="px-3.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold uppercase tracking-wider">
                ESTIMATED TAKE-HOME PAY
              </span>
              <div className="text-4xl sm:text-5xl font-black text-emerald-600 font-mono tracking-tight">
                ₹{worker.currentPayPeriod.netPay.toLocaleString("en-IN")}
              </div>
              <div className="text-xs text-slate-500 flex items-center justify-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span>{t.disbursalDateLabel} <strong className="text-slate-800">{worker.currentPayPeriod.disbursalDate}</strong></span>
              </div>
            </div>

            {/* Visual Math Breakdown Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
              {/* Gross Base Earnings */}
              <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-1 shadow-sm">
                <div className="flex items-center justify-between text-xs text-slate-500 font-bold">
                  <span>Gross Base Pay</span>
                  <PlusCircle className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl font-bold text-slate-900 font-mono">
                  ₹{worker.currentPayPeriod.grossPay.toLocaleString("en-IN")}
                </div>
                <div className="text-[11px] text-slate-500">
                  {worker.currentPayPeriod.daysWorked} Days Attendance Logged
                </div>
              </div>

              {/* OT Hours & Pay */}
              <div className="p-4 rounded-2xl bg-white border border-amber-200 space-y-1 shadow-sm">
                <div className="flex items-center justify-between text-xs text-amber-800 font-bold">
                  <span>Overtime (OT)</span>
                  <PlusCircle className="w-4 h-4 text-amber-600" />
                </div>
                <div className="text-2xl font-bold text-amber-700 font-mono">
                  +₹{worker.currentPayPeriod.otPay.toLocaleString("en-IN")}
                </div>
                <div className="text-[11px] text-amber-800/80 font-medium">
                  {worker.currentPayPeriod.otHours} Overtime Hours @ 2x rate
                </div>
              </div>

              {/* Deductions / PF / ESI */}
              <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-1 shadow-sm">
                <div className="flex items-center justify-between text-xs text-red-600 font-bold">
                  <span>Deductions (PF / ESI)</span>
                  <MinusCircle className="w-4 h-4 text-red-500" />
                </div>
                <div className="text-2xl font-bold text-red-600 font-mono">
                  -₹{worker.currentPayPeriod.deductions.toLocaleString("en-IN")}
                </div>
                <div className="text-[11px] text-slate-500">
                  Provident Fund & Medical Insurance
                </div>
              </div>
            </div>
          </div>

          {/* Low-Literacy Visual Explanation Guide */}
          <div className="p-5 rounded-3xl bg-white border border-slate-200 space-y-3 shadow-sm">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Transparency Guarantee & Wage Verification</span>
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              If your logged overtime hours do not match your supervisor&apos;s records, you can submit a voice grievance directly from this kiosk under <strong>&ldquo;Wage / OT Dispute&rdquo;</strong> to have HR audit the biometric punch logs.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
