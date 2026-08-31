import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ShieldAlert,
  Sparkles,
  Camera,
  Activity,
  Maximize2,
  HardHat,
  Cpu,
  Layers,
  Radio,
  Eye,
  CheckCircle2,
} from "lucide-react";

interface PhotoScene {
  id: string;
  title: string;
  titleHi: string;
  titleTa: string;
  titleTe: string;
  category: string;
  imageUrl: string;
  badge: string;
  stats: string;
}

const FACTORY_PHOTO_SCENES: PhotoScene[] = [
  {
    id: "scene-ppe-safety",
    title: "PPE Gear & Shopfloor Safety Protocol",
    titleHi: "सुरक्षा उपकरण एवं प्लांट सुरक्षा नियम",
    titleTa: "பாதுகாப்பு உடைகள் மற்றும் தொழிற்சாலை நெறிமுறை",
    titleTe: "రక్షణ పరికరాలు & కర్మాగార భద్రతా నియమాలు",
    category: "Safety Station",
    imageUrl:
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1600&q=80",
    badge: "100% PPE COMPLIANT",
    stats: "Zero Incident Zone • Pillar 14",
  },
  {
    id: "scene-assembly-line",
    title: "Precision Robotics & Stamping Assembly",
    titleHi: "स्वचालित रोबोटिक्स एवं स्टैम्पिंग लाइन",
    titleTa: "துல்லிய ரோபாட்டிக்ஸ் மற்றும் அசெம்பிளி லைன்",
    titleTe: "ఆధునిక రోబోటిక్స్ మరియు అసెంబ్లీ లైన్",
    category: "Assembly Line 4B",
    imageUrl:
      "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1600&q=80",
    badge: "ACTIVE PRODUCTION",
    stats: "Cycle Speed: 42 ppm • Press #2",
  },
  {
    id: "scene-kiosk-scanner",
    title: "Smart QR Multilingual Info Kiosks",
    titleHi: "स्मार्ट बहुभाषी सूचना कियोस्क केंद्र",
    titleTa: "ஸ்மார்ட் பலமொழி தகவல் கியோஸ்க் நிலையம்",
    titleTe: "స్మార్ట్ బహుభాషా సమాచార కియోస్క్ స్టేషన్",
    category: "Assistance Hub",
    imageUrl:
      "https://images.unsplash.com/photo-1578496781985-4be37704e584?auto=format&fit=crop&w=1600&q=80",
    badge: "RFID & AUDIO READY",
    stats: "Station #01 • Shop Floor Main",
  },
  {
    id: "scene-night-transport",
    title: "Plant Transport Shuttle & Night Shift Transit",
    titleHi: "नाइट शिफ्ट बस सेवा एवं सुरक्षित आवागमन",
    titleTa: "இரவு ஷிப்ட் பேருந்து மற்றும் பாதுகாப்பு போக்குவரத்து",
    titleTe: "నైట్ షిఫ్ట్ బస్సు మరియు సురక్షిత ప్రయాణం",
    category: "Logistics",
    imageUrl:
      "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1600&q=80",
    badge: "LIVE GPS TRANSIT",
    stats: "Routes 4 & 7 • Sriperumbudur",
  },
];

interface AnimatedBackgroundPhotosProps {
  currentLang?: string;
  opacity?: number;
  interactive?: boolean;
}

export const AnimatedBackgroundPhotos: React.FC<AnimatedBackgroundPhotosProps> = ({
  currentLang = "hi",
  opacity = 0.22,
}) => {
  const [currentSceneIdx, setCurrentSceneIdx] = useState<number>(0);

  // Auto cycle photo scenes smoothly in the background
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSceneIdx((prev) => (prev + 1) % FACTORY_PHOTO_SCENES.length);
    }, 9000);
    return () => clearInterval(timer);
  }, []);

  const activeScene = FACTORY_PHOTO_SCENES[currentSceneIdx];

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none"
      aria-hidden="true"
    >
      {/* Animated Photo Crossfade Layer with Ken Burns Motion */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeScene.id}
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: opacity, scale: 1.0 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 2.2, ease: "easeInOut" }}
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${activeScene.imageUrl})`,
          }}
        >
          {/* Subtle Dark Vignette & Industrial Tint Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-slate-950/90" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-transparent to-slate-950" />
        </motion.div>
      </AnimatePresence>

      {/* Floating Laser Scanline Sweep */}
      <motion.div
        className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent shadow-[0_0_15px_rgba(6,182,212,0.3)] z-10"
        animate={{
          top: ["0%", "100%", "0%"],
          opacity: [0.2, 0.6, 0.2],
        }}
        transition={{
          duration: 14,
          repeat: Infinity,
          ease: "linear",
        }}
      />

      {/* Animated HUD Technical Corner Indicators */}
      <div className="absolute bottom-4 left-4 z-10 hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 backdrop-blur-md text-[10px] text-slate-400">
        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
        <span className="font-mono text-cyan-300 font-bold tracking-wider">
          LIVE SHOPFLOOR PHOTO FEED:
        </span>
        <span className="text-slate-300 font-medium">{activeScene.title}</span>
        <span className="px-1.5 py-0.5 rounded bg-slate-800 text-amber-400 font-mono font-bold text-[9px]">
          {activeScene.badge}
        </span>
      </div>

      {/* Scene Dots Switcher */}
      <div className="absolute bottom-4 right-4 z-10 hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 backdrop-blur-md">
        {FACTORY_PHOTO_SCENES.map((scene, idx) => (
          <div
            key={scene.id}
            className={`h-1.5 rounded-full transition-all duration-500 ${
              idx === currentSceneIdx
                ? "w-5 bg-amber-400"
                : "w-1.5 bg-slate-700"
            }`}
          />
        ))}
      </div>
    </div>
  );
};
