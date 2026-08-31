import React from "react";
import { motion } from "motion/react";
import { AnimatedBackgroundPhotos } from "./AnimatedBackgroundPhotos";

interface BackgroundAnimationProps {
  currentLang?: string;
  showPhotos?: boolean;
}

export const BackgroundAnimation: React.FC<BackgroundAnimationProps> = ({
  currentLang = "hi",
  showPhotos = true,
}) => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {/* Animated Shop Floor Photos Background */}
      {showPhotos && <AnimatedBackgroundPhotos currentLang={currentLang} opacity={0.18} />}

      {/* Subtle Animated Gradient Mesh Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950/90 via-slate-900/80 to-slate-950/95" />

      {/* Glowing Floating Ambient Orbs */}
      <motion.div
        className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-amber-500/15 blur-3xl"
        animate={{
          x: [0, 60, -30, 0],
          y: [0, 40, -50, 0],
          scale: [1, 1.15, 0.95, 1],
          opacity: [0.35, 0.55, 0.35],
        }}
        transition={{
          duration: 16,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      <motion.div
        className="absolute top-1/3 -right-32 w-96 h-96 rounded-full bg-blue-500/15 blur-3xl"
        animate={{
          x: [0, -50, 30, 0],
          y: [0, 60, -40, 0],
          scale: [1, 1.2, 0.9, 1],
          opacity: [0.25, 0.45, 0.25],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 2,
        }}
      />

      <motion.div
        className="absolute -bottom-32 left-1/3 w-96 h-96 rounded-full bg-emerald-500/15 blur-3xl"
        animate={{
          x: [0, 40, -40, 0],
          y: [0, -40, 30, 0],
          scale: [1, 1.1, 0.95, 1],
          opacity: [0.25, 0.5, 0.25],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 4,
        }}
      />

      <motion.div
        className="absolute top-2/3 left-10 w-80 h-80 rounded-full bg-purple-500/15 blur-3xl"
        animate={{
          x: [0, 30, -20, 0],
          y: [0, -50, 40, 0],
          scale: [0.9, 1.15, 1],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1,
        }}
      />

      {/* Industrial Grid Lines with Subtle Shimmer */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.035]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="grid-pattern" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="currentColor" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid-pattern)" />
      </svg>

      {/* Floating Animated Safety Particles & Icons */}
      {[
        { x: "12%", y: "18%", size: 6, dur: 12, delay: 0, color: "bg-amber-400/40" },
        { x: "85%", y: "25%", size: 8, dur: 15, delay: 1.5, color: "bg-blue-400/40" },
        { x: "22%", y: "75%", size: 5, dur: 14, delay: 3, color: "bg-emerald-400/40" },
        { x: "78%", y: "82%", size: 7, dur: 17, delay: 2, color: "bg-purple-400/40" },
        { x: "50%", y: "45%", size: 6, dur: 19, delay: 4, color: "bg-amber-400/30" },
      ].map((p, i) => (
        <motion.div
          key={i}
          className={`absolute rounded-full ${p.color} blur-[1px]`}
          style={{ left: p.x, top: p.y, width: p.size, height: p.size }}
          animate={{
            y: [0, -30, 0],
            x: [0, i % 2 === 0 ? 15 : -15, 0],
            opacity: [0.2, 0.8, 0.2],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: p.dur,
            repeat: Infinity,
            ease: "easeInOut",
            delay: p.delay,
          }}
        />
      ))}
    </div>
  );
};
