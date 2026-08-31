/**
 * SafeShift Audio Speech & Voice Synthesizer
 * Provides reliable native-like speech playback in Hindi, Bengali, Odia, Tamil, and English.
 */

import { SupportedLanguage } from "../types";

export interface SpeakOptions {
  rate?: number;
  pitch?: number;
  onEnd?: () => void;
  onError?: (err: any) => void;
}

let activeUtterance: SpeechSynthesisUtterance | null = null;

// Map language codes to BCP 47 locale codes
const LOCALE_MAP: Record<SupportedLanguage, string[]> = {
  hi: ["hi-IN", "hi_IN", "hi"],
  bn: ["bn-IN", "bn_IN", "bn-BD", "bn"],
  or: ["or-IN", "or", "hi-IN"], // Fallback gracefully if Odia TTS voice isn't installed locally
  ta: ["ta-IN", "ta_IN", "ta-LK", "ta"],
  te: ["te-IN", "te_IN", "te", "en-IN"], // Telugu voice locales
  en: ["en-IN", "en-GB", "en-US", "en"],
};

export function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  activeUtterance = null;
}

export function playAudioFeedbackTone(type: "beep" | "success" | "record_start" | "record_stop" | "alert") {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === "alert") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.setValueAtTime(600, ctx.currentTime + 0.1);
      osc.frequency.setValueAtTime(800, ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.35);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } else if (type === "record_start") {
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } else if (type === "record_stop") {
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } else if (type === "success") {
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); // E5
      osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2); // G5
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.35);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } else {
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    }
  } catch (e) {
    // Ignore audio context autoplay limitations
  }
}

export function speakText(text: string, lang: SupportedLanguage, options?: SpeakOptions) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    options?.onError?.(new Error("Speech synthesis not supported"));
    return;
  }

  stopSpeaking();

  if (!text || text.trim() === "") {
    options?.onEnd?.();
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  activeUtterance = utterance;

  // Slower pace (0.85x) for low-literacy factory comprehension
  utterance.rate = options?.rate ?? (lang === "en" ? 0.95 : 0.85);
  utterance.pitch = options?.pitch ?? 1.0;

  // Try to find a matched voice in browser
  const voices = window.speechSynthesis.getVoices();
  const targetLocales = LOCALE_MAP[lang] || ["en-IN", "en"];

  let selectedVoice = null;
  for (const loc of targetLocales) {
    selectedVoice = voices.find(v => v.lang.toLowerCase().replace("_", "-").startsWith(loc.toLowerCase()));
    if (selectedVoice) break;
  }

  if (selectedVoice) {
    utterance.voice = selectedVoice;
    utterance.lang = selectedVoice.lang;
  } else {
    utterance.lang = targetLocales[0];
  }

  utterance.onend = () => {
    activeUtterance = null;
    options?.onEnd?.();
  };

  utterance.onerror = (err) => {
    activeUtterance = null;
    options?.onError?.(err);
  };

  window.speechSynthesis.speak(utterance);
}
