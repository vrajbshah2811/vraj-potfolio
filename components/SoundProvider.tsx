 "use client";
import { createContext, useContext, useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
type SoundCtx = { enabled: boolean; toggle: () => void; play: (kind?: "pop" | "click") => void };
const Ctx = createContext<SoundCtx>({ enabled: false, toggle: () => {}, play: () => {} });
export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const reducedMotion = useReducedMotion();
  useEffect(() => { setEnabled(localStorage.getItem("vraj-sounds") === "on"); }, []);
  const toggle = () => setEnabled(v => { localStorage.setItem("vraj-sounds", v ? "off" : "on"); return !v; });
  const play = (kind: "pop" | "click" = "click") => {
    if (!enabled || reducedMotion || typeof window === "undefined") return;
    try {
      const C = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!C) return;
      const ctx = new C(), osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = "sine"; osc.frequency.setValueAtTime(kind === "pop" ? 620 : 420, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(kind === "pop" ? 880 : 520, ctx.currentTime + .07);
      gain.gain.setValueAtTime(.0001, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(.045, ctx.currentTime + .012);
      gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + .12);
      osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + .13);
      osc.onended = () => ctx.close();
    } catch {}
  };
  return <Ctx.Provider value={{ enabled, toggle, play }}>{children}</Ctx.Provider>;
}
export const useSound = () => useContext(Ctx);
