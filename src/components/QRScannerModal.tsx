import React, { useState, useRef, useEffect } from "react";
import { SupportedLanguage, Notice } from "../types";
import { UI_TEXT } from "../utils/i18n";
import { playAudioFeedbackTone, speakText } from "../utils/audioSpeech";
import { Camera, QrCode, Delete, ArrowRight, X, Sparkles, AlertCircle } from "lucide-react";

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLang: SupportedLanguage;
  notices: Notice[];
  onNoticeDetected: (noticeIdOrCode: string) => void;
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({
  isOpen,
  onClose,
  currentLang,
  notices,
  onNoticeDetected,
}) => {
  const [activeTab, setActiveTab] = useState<"camera" | "keypad">("keypad");
  const [manualCode, setManualCode] = useState<string>("");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const t = UI_TEXT[currentLang];

  useEffect(() => {
    if (isOpen && activeTab === "camera") {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [isOpen, activeTab]);

  const startCamera = async () => {
    setCameraError(null);
    setIsScanning(true);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      } else {
        setCameraError("Camera access not available on this browser or device.");
      }
    } catch (err: any) {
      console.warn("Camera access denied or unavailable:", err);
      setCameraError("Camera access permission needed. Please use the 4-digit keypad or test notices below.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsScanning(false);
  };

  const handleKeypadPress = (num: string) => {
    playAudioFeedbackTone("beep");
    if (manualCode.length < 4) {
      const nextCode = manualCode + num;
      setManualCode(nextCode);
      if (nextCode.length === 4) {
        // Auto-check code
        setTimeout(() => {
          handleLookupCode(nextCode);
        }, 200);
      }
    }
  };

  const handleDelete = () => {
    playAudioFeedbackTone("beep");
    setManualCode((prev) => prev.slice(0, -1));
  };

  const handleLookupCode = (codeToLookup?: string) => {
    const target = codeToLookup || manualCode;
    if (!target) return;
    const found = notices.find((n) => n.shortCode === target || n.id === target);
    if (found) {
      playAudioFeedbackTone("success");
      onNoticeDetected(found.id);
      onClose();
    } else {
      playAudioFeedbackTone("beep");
      speakText(
        currentLang === "hi"
          ? "यह कोड नहीं मिला। कृपया दोबारा जांचें।"
          : currentLang === "bn"
          ? "এই কোডটি পাওয়া যায়নি। আবার চেষ্টা করুন।"
          : currentLang === "or"
          ? "ଏହି କୋଡ୍ ମିଳିଲା ନାହିଁ। ଦୟାକରି ପୁଣି ଯାଞ୍ଚ କରନ୍ତୁ।"
          : currentLang === "ta"
          ? "இந்த குறியீடு கிடைக்கவில்லை. மீண்டும் சரிபார்க்கவும்."
          : "Notice code not found. Please verify.",
        currentLang
      );
      setManualCode("");
    }
  };

  const handleQuickSelect = (notice: Notice) => {
    playAudioFeedbackTone("success");
    onNoticeDetected(notice.id);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-2xl text-slate-900 relative max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 active:scale-95 flex items-center justify-center text-slate-600 hover:text-slate-900 border border-slate-200 z-10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-50 text-amber-700 border border-amber-200 mb-3">
            <QrCode className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">{t.scanNotice}</h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">{t.scanOrEnterCode}</p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 mb-6">
          <button
            onClick={() => setActiveTab("keypad")}
            className={`flex-1 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
              activeTab === "keypad"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>🔢 4-Digit Code Keypad</span>
          </button>
          <button
            onClick={() => setActiveTab("camera")}
            className={`flex-1 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
              activeTab === "camera"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>📷 Live Camera Scanner</span>
          </button>
        </div>

        {/* Tab Content: Keypad Mode */}
        {activeTab === "keypad" && (
          <div className="flex flex-col items-center">
            {/* Code Input Display */}
            <div className="w-full max-w-xs mb-6">
              <div className="flex justify-center gap-3">
                {[0, 1, 2, 3].map((index) => {
                  const digit = manualCode[index] || "";
                  return (
                    <div
                      key={index}
                      className={`w-14 h-16 rounded-2xl border-2 flex items-center justify-center text-3xl font-mono font-black ${
                        digit
                          ? "bg-amber-50 border-amber-500 text-amber-900 shadow-inner"
                          : "bg-slate-50 border-slate-200 text-slate-300"
                      }`}
                    >
                      {digit || "•"}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Tactile Keypad */}
            <div className="grid grid-cols-3 gap-3 w-full max-w-xs mb-6">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
                <button
                  key={num}
                  onClick={() => handleKeypadPress(num)}
                  className="h-14 rounded-2xl bg-slate-50 hover:bg-slate-100 active:bg-blue-600 active:text-white border border-slate-200 text-2xl font-bold text-slate-900 transition-all shadow-sm flex items-center justify-center"
                >
                  {num}
                </button>
              ))}
              <button
                onClick={handleDelete}
                className="h-14 rounded-2xl bg-red-50 hover:bg-red-100 text-red-600 active:scale-95 border border-red-200 flex items-center justify-center"
                aria-label="Delete"
              >
                <Delete className="w-6 h-6" />
              </button>
              <button
                onClick={() => handleKeypadPress("0")}
                className="h-14 rounded-2xl bg-slate-50 hover:bg-slate-100 active:bg-blue-600 active:text-white border border-slate-200 text-2xl font-bold text-slate-900 transition-all shadow-sm flex items-center justify-center"
              >
                0
              </button>
              <button
                onClick={() => handleLookupCode()}
                disabled={manualCode.length === 0}
                className="h-14 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold border border-blue-600 flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
              >
                <ArrowRight className="w-7 h-7" />
              </button>
            </div>
          </div>
        )}

        {/* Tab Content: Camera Scanner Mode */}
        {activeTab === "camera" && (
          <div className="flex flex-col items-center">
            <div className="relative w-full max-w-sm aspect-square bg-slate-900 rounded-2xl overflow-hidden border-2 border-dashed border-slate-300 flex items-center justify-center mb-4">
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                playsInline
                muted
              />
              <div className="absolute inset-8 border-2 border-amber-400 rounded-xl pointer-events-none animate-pulse flex items-center justify-center">
                <div className="w-full h-0.5 bg-amber-400 shadow-[0_0_8px_#f59e0b] animate-bounce" />
              </div>
            </div>
            {cameraError ? (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 text-left mb-4">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-500" />
                <span>{cameraError}</span>
              </div>
            ) : (
              <p className="text-xs text-slate-500 text-center mb-4 font-medium">
                Hold the printed poster QR code steady in front of the kiosk lens.
              </p>
            )}
          </div>
        )}

        {/* Quick Test Physical Notices from Shopfloor */}
        <div className="mt-4 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-800 uppercase tracking-wider mb-2.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Simulate Scanning Pinned Board Notice:</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {notices.map((n) => (
              <button
                key={n.id}
                onClick={() => handleQuickSelect(n)}
                className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-blue-300 text-left transition-all active:scale-98"
              >
                <div className="truncate pr-2">
                  <div className="text-xs font-bold text-slate-900 truncate">
                    {n.title[currentLang] || n.title.en}
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">
                    Code: #{n.shortCode} • {n.category.toUpperCase()}
                  </div>
                </div>
                <span className="px-2 py-1 bg-blue-50 text-blue-700 text-[10px] font-bold rounded border border-blue-200">
                  Scan ⏎
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
