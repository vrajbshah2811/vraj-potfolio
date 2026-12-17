"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";

type SoundKind = "pop" | "click";
type SoundCtx = { enabled: boolean; toggle: () => void; play: (kind?: SoundKind) => void };

const Ctx = createContext<SoundCtx>({ enabled: false, toggle: () => {}, play: () => {} });

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const audioContext = useRef<AudioContext | null>(null);

  const getAudioContext = () => {
    const AudioContextConstructor = window.AudioContext
      || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextConstructor) return null;
    if (!audioContext.current || audioContext.current.state === "closed") {
      audioContext.current = new AudioContextConstructor();
    }
    return audioContext.current;
  };

  const playTone = (context: AudioContext, kind: SoundKind) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(kind === "pop" ? 620 : 420, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(kind === "pop" ? 880 : 520, context.currentTime + .07);
    gain.gain.setValueAtTime(.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(.1, context.currentTime + .012);
    gain.gain.exponentialRampToValueAtTime(.0001, context.currentTime + .18);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + .19);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
    };
  };

  const playWhenReady = (context: AudioContext, kind: SoundKind) => {
    if (context.state === "running") {
      playTone(context, kind);
      return;
    }
    void context.resume()
      .then(() => playTone(context, kind))
      .catch(error => console.error("Unable to resume audio for sound effects.", error));
  };

  useEffect(() => {
    setEnabled(localStorage.getItem("vraj-sounds") === "on");
    return () => {
      const context = audioContext.current;
      audioContext.current = null;
      if (context && context.state !== "closed") {
        void context.close().catch(error => console.error("Unable to close audio context.", error));
      }
    };
  }, []);

  const toggle = () => {
    const nextEnabled = !enabled;
    localStorage.setItem("vraj-sounds", nextEnabled ? "on" : "off");
    setEnabled(nextEnabled);
    if (nextEnabled) {
      const context = getAudioContext();
      if (!context) {
        console.error("Web Audio is not available; sound effects cannot be played.");
        return;
      }
      playWhenReady(context, "click");
    }
  };

  const play = (kind: SoundKind = "click") => {
    if (!enabled || typeof window === "undefined") return;
    try {
      const context = getAudioContext();
      if (!context) {
        console.error("Web Audio is not available; sound effects cannot be played.");
        return;
      }
      playWhenReady(context, kind);
    } catch (error) {
      console.error("Unable to play sound effect.", error);
    }
  };

  return <Ctx.Provider value={{ enabled, toggle, play }}>{children}</Ctx.Provider>;
}

export const useSound = () => useContext(Ctx);
