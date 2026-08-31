import React from "react";
import { motion } from "motion/react";
import {
  ShieldAlert,
  QrCode,
  CalendarClock,
  Mic,
  Coins,
  HelpCircle,
  PhoneCall,
  Sparkles,
  CheckCircle2,
  HardHat,
  Eye,
  Radio,
  Flame,
  Volume2,
} from "lucide-react";

export type IllustrationType =
  | "safety_worker"
  | "qr_scanner"
  | "shift_clock"
  | "voice_mic"
  | "pay_coins"
  | "guide_walkthrough"
  | "emergency_beacon"
  | "factory_hero";

interface AnimatedIllustrationProps {
  type: IllustrationType;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export const AnimatedIllustration: React.FC<AnimatedIllustrationProps> = ({
  type,
  className = "",
  size = "md",
}) => {
  const sizeClasses = {
    sm: "w-16 h-16",
    md: "w-24 h-24",
    lg: "w-32 h-32",
  }[size];

  switch (type) {
    case "safety_worker":
      return (
        <div className={`relative flex items-center justify-center ${sizeClasses} ${className}`}>
          {/* Outer Pulsing Aura */}
          <motion.div
            className="absolute inset-0 rounded-2xl bg-emerald-500/20 blur-md"
            animate={{ scale: [0.95, 1.15, 0.95], opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* Card Container */}
          <div className="relative w-full h-full rounded-2xl bg-gradient-to-b from-slate-800 to-slate-900 border-2 border-emerald-400/60 p-2 flex flex-col items-center justify-center shadow-lg overflow-hidden">
            {/* Animated Industrial Gear / Background Light */}
            <motion.div
              className="absolute -top-4 -right-4 w-12 h-12 rounded-full border border-emerald-500/30 border-dashed"
              animate={{ rotate: 360 }}
              transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
            />

            {/* Worker Helmet with Glowing Visor */}
            <div className="relative z-10 flex flex-col items-center">
              <motion.div
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                className="relative"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 flex items-center justify-center text-slate-950 font-black shadow-md">
                  <HardHat className="w-6 h-6 text-slate-950" />
                </div>
                {/* Safety Eye / Visor Glow */}
                <motion.span
                  className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 border-2 border-slate-900"
                  animate={{ scale: [1, 1.3, 1], opacity: [0.8, 1, 0.8] }}
                  transition={{ duration: 1.8, repeat: Infinity }}
                />
              </motion.div>

              {/* High-Vis Vest Badge */}
              <div className="mt-1 flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-[9px] font-black text-emerald-300">
                <ShieldAlert className="w-2.5 h-2.5" />
                <span>PPE 100%</span>
              </div>
            </div>

            {/* Active Radar Pulse */}
            <motion.div
              className="absolute bottom-1 right-1 w-2 h-2 rounded-full bg-emerald-400"
              animate={{ scale: [1, 2, 1], opacity: [1, 0, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </div>
        </div>
      );

    case "qr_scanner":
      return (
        <div className={`relative flex items-center justify-center ${sizeClasses} ${className}`}>
          {/* Glow backdrop */}
          <motion.div
            className="absolute inset-0 rounded-2xl bg-amber-500/20 blur-md"
            animate={{ scale: [0.95, 1.1, 0.95], opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 3.5, repeat: Infinity }}
          />

          <div className="relative w-full h-full rounded-2xl bg-gradient-to-b from-slate-800 to-slate-950 border-2 border-amber-400/70 p-2 flex flex-col items-center justify-center shadow-lg overflow-hidden">
            {/* Target Reticle Corners */}
            <div className="absolute top-1.5 left-1.5 w-2.5 h-2.5 border-t-2 border-l-2 border-amber-400" />
            <div className="absolute top-1.5 right-1.5 w-2.5 h-2.5 border-t-2 border-r-2 border-amber-400" />
            <div className="absolute bottom-1.5 left-1.5 w-2.5 h-2.5 border-b-2 border-l-2 border-amber-400" />
            <div className="absolute bottom-1.5 right-1.5 w-2.5 h-2.5 border-b-2 border-r-2 border-amber-400" />

            {/* QR Icon */}
            <QrCode className="w-9 h-9 text-amber-300 relative z-10" />

            {/* Animated Laser Scanning Line */}
            <motion.div
              className="absolute left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-red-500 to-transparent shadow-[0_0_8px_#ef4444] z-20"
              animate={{ top: ["15%", "85%", "15%"] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            />

            {/* Subtitle Badge */}
            <div className="mt-1 px-1.5 py-0.5 rounded bg-amber-500/20 text-[9px] font-mono font-bold text-amber-300 flex items-center gap-0.5">
              <span>SCAN #1042</span>
            </div>
          </div>
        </div>
      );

    case "shift_clock":
      return (
        <div className={`relative flex items-center justify-center ${sizeClasses} ${className}`}>
          <motion.div
            className="absolute inset-0 rounded-2xl bg-blue-500/20 blur-md"
            animate={{ scale: [0.95, 1.15, 0.95], opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 3.2, repeat: Infinity }}
          />

          <div className="relative w-full h-full rounded-2xl bg-gradient-to-b from-slate-800 to-slate-900 border-2 border-blue-400/60 p-2 flex flex-col items-center justify-center shadow-lg overflow-hidden">
            {/* Clock Face with Rotating Needles */}
            <div className="relative w-10 h-10 rounded-full border-2 border-blue-400/60 bg-blue-950/60 flex items-center justify-center">
              {/* Hour Needle */}
              <motion.div
                className="absolute w-0.5 h-3 bg-white origin-bottom bottom-1/2 left-[calc(50%-1px)] rounded-full"
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              />
              {/* Minute Needle */}
              <motion.div
                className="absolute w-0.5 h-4 bg-blue-400 origin-bottom bottom-1/2 left-[calc(50%-1px)] rounded-full"
                animate={{ rotate: 360 }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
              />
              <div className="w-1.5 h-1.5 rounded-full bg-amber-400 z-10" />
            </div>

            {/* Shift Roster Pill */}
            <div className="mt-1.5 px-1.5 py-0.5 rounded bg-blue-500/20 border border-blue-400/30 text-[9px] font-bold text-blue-300 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>06:00 - 14:00</span>
            </div>
          </div>
        </div>
      );

    case "voice_mic":
      return (
        <div className={`relative flex items-center justify-center ${sizeClasses} ${className}`}>
          <motion.div
            className="absolute inset-0 rounded-2xl bg-purple-500/20 blur-md"
            animate={{ scale: [0.95, 1.2, 0.95], opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 2.8, repeat: Infinity }}
          />

          <div className="relative w-full h-full rounded-2xl bg-gradient-to-b from-slate-800 to-slate-900 border-2 border-purple-400/60 p-2 flex flex-col items-center justify-center shadow-lg overflow-hidden">
            {/* Microphone Icon */}
            <motion.div
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="relative"
            >
              <div className="w-9 h-9 rounded-xl bg-purple-500 text-white flex items-center justify-center shadow-md">
                <Mic className="w-5 h-5" />
              </div>
            </motion.div>

            {/* Equalizer Sound Waves Jumping */}
            <div className="flex items-center gap-0.5 mt-1.5 h-3">
              {[4, 10, 7, 12, 6, 9, 5].map((h, idx) => (
                <motion.span
                  key={idx}
                  className="w-1 bg-purple-400 rounded-full"
                  animate={{ height: [3, h, 3] }}
                  transition={{
                    duration: 0.6 + idx * 0.1,
                    repeat: Infinity,
                    repeatType: "reverse",
                    ease: "easeInOut",
                  }}
                />
              ))}
            </div>

            {/* Speech Prompt */}
            <span className="text-[8px] font-bold text-purple-300 uppercase tracking-wider mt-0.5">
              बोलें • SPEAK
            </span>
          </div>
        </div>
      );

    case "pay_coins":
      return (
        <div className={`relative flex items-center justify-center ${sizeClasses} ${className}`}>
          <motion.div
            className="absolute inset-0 rounded-2xl bg-amber-500/20 blur-md"
            animate={{ scale: [0.95, 1.15, 0.95], opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 3, repeat: Infinity }}
          />

          <div className="relative w-full h-full rounded-2xl bg-gradient-to-b from-slate-800 to-slate-900 border-2 border-amber-400/60 p-2 flex flex-col items-center justify-center shadow-lg overflow-hidden">
            {/* Floating Gold ₹ Coin */}
            <motion.div
              animate={{ y: [0, -4, 0], rotateY: [0, 180, 360] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="w-9 h-9 rounded-full bg-gradient-to-br from-yellow-300 via-amber-400 to-yellow-500 text-slate-950 font-black text-lg flex items-center justify-center shadow-md border-2 border-yellow-200"
            >
              ₹
            </motion.div>

            {/* Rising Pay Bar Indicator */}
            <div className="w-full mt-1.5 flex items-center justify-center gap-1">
              <span className="text-[9px] font-bold font-mono text-amber-300">
                ₹ 18,450
              </span>
              <Sparkles className="w-2.5 h-2.5 text-yellow-300 animate-pulse" />
            </div>

            <div className="px-1.5 py-0.5 rounded bg-amber-500/20 text-[8px] font-bold text-amber-400">
              +OT BONUS
            </div>
          </div>
        </div>
      );

    case "guide_walkthrough":
      return (
        <div className={`relative flex items-center justify-center ${sizeClasses} ${className}`}>
          <motion.div
            className="absolute inset-0 rounded-2xl bg-cyan-500/20 blur-md"
            animate={{ scale: [0.95, 1.15, 0.95], opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 3, repeat: Infinity }}
          />

          <div className="relative w-full h-full rounded-2xl bg-gradient-to-b from-slate-800 to-slate-900 border-2 border-cyan-400/60 p-2 flex flex-col items-center justify-center shadow-lg overflow-hidden">
            <motion.div
              animate={{ rotate: [-5, 5, -5] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="w-9 h-9 rounded-xl bg-cyan-500 text-slate-950 flex items-center justify-center font-black shadow-md"
            >
              <Volume2 className="w-5 h-5 text-slate-950" />
            </motion.div>

            <div className="mt-1.5 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
              <span className="text-[9px] font-bold text-cyan-300">AUDIO GUIDE</span>
            </div>

            <span className="text-[8px] text-slate-400 font-medium">1-TAP LISTEN</span>
          </div>
        </div>
      );

    case "emergency_beacon":
      return (
        <div className={`relative flex items-center justify-center ${sizeClasses} ${className}`}>
          <motion.div
            className="absolute inset-0 rounded-full bg-red-600/30 blur-lg"
            animate={{ scale: [1, 1.4, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.2, repeat: Infinity }}
          />

          <div className="relative w-full h-full rounded-2xl bg-gradient-to-b from-red-950 to-slate-900 border-2 border-red-500 p-2 flex flex-col items-center justify-center shadow-lg overflow-hidden">
            <motion.div
              animate={{ rotate: [-10, 10, -10] }}
              transition={{ duration: 0.8, repeat: Infinity }}
            >
              <div className="w-10 h-10 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg">
                <PhoneCall className="w-5 h-5" />
              </div>
            </motion.div>

            <span className="text-[9px] font-black text-red-400 mt-1 uppercase font-mono">
              SOS 108
            </span>
          </div>
        </div>
      );

    case "factory_hero":
      return (
        <div className={`relative flex items-center justify-center ${sizeClasses} ${className}`}>
          <div className="relative w-full h-full rounded-2xl bg-gradient-to-tr from-amber-500/20 via-slate-900 to-blue-500/20 border border-amber-500/40 p-2 flex items-center justify-center">
            <HardHat className="w-10 h-10 text-amber-400" />
            <motion.div
              className="absolute inset-0 border border-amber-400/30 rounded-2xl"
              animate={{ opacity: [0.2, 0.8, 0.2] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </div>
        </div>
      );

    default:
      return null;
  }
};
