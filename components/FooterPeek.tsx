"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { useSound } from "./SoundProvider";
import { site } from "@/lib/content";

export function FooterPeek() {
  const [sad, setSad] = useState(false);
  const [hop, setHop] = useState(false);
  const [blink, setBlink] = useState(false);
  const [eyes, setEyes] = useState({ x: 0, y: 0 });
  const reduced = useReducedMotion();
  const { play } = useSound();

  useEffect(() => {
    let idle: ReturnType<typeof setTimeout>;
    let blinkTimer: ReturnType<typeof setTimeout>;
    const reset = () => {
      setSad(false);
      clearTimeout(idle);
      idle = setTimeout(() => setSad(true), 5000);
    };
    const move = (event: PointerEvent) => {
      setEyes({
        x: Math.max(-3, Math.min(3, (event.clientX - innerWidth / 2) / 100)),
        y: Math.max(-2, Math.min(2, (event.clientY - innerHeight / 2) / 150)),
      });
      reset();
    };
    const blinkLoop = () => {
      blinkTimer = setTimeout(() => {
        setBlink(true);
        setTimeout(() => setBlink(false), 130);
        blinkLoop();
      }, 2200 + Math.random() * 3200);
    };
    reset();
    blinkLoop();
    addEventListener("pointermove", move);
    return () => {
      clearTimeout(idle);
      clearTimeout(blinkTimer);
      removeEventListener("pointermove", move);
    };
  }, []);

  const backToTop = () => window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });

  return (
    <footer id="footer" className="peek-footer">
      <div className="peek-character-zone">
        <motion.button
          aria-label="Click the footer character"
          className="peek-character"
          initial={reduced ? false : { y: 48 }}
          whileInView={reduced ? undefined : { y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          onClick={() => {
            setHop(true);
            play("pop");
            setTimeout(() => setHop(false), 550);
          }}
          animate={hop && !reduced ? { scaleY: [1, 1.12, 0.95, 1], scaleX: [1, 0.96, 1.03, 1] } : {}}
          transition={{ duration: 0.55 }}
        >
          <svg viewBox="0 0 180 150" role="img" aria-label="Friendly purple mascot">
            <path d="M27 145V85Q27 18 90 18Q153 18 153 85V145Z" fill="#6266ff" stroke="#c987ff" strokeWidth="5" />
            <ellipse cx="64" cy="80" rx="15" ry={blink ? 2 : 19} fill="white" />
            <ellipse cx="116" cy="80" rx="15" ry={blink ? 2 : 19} fill="white" />
            <circle cx={64 + eyes.x} cy={80 + eyes.y} r="8" fill="#101b28" />
            <circle cx={116 + eyes.x} cy={80 + eyes.y} r="8" fill="#101b28" />
            <ellipse cx="43" cy="103" rx="11" ry="6" fill="#ff3158" opacity=".8" />
            <ellipse cx="137" cy="103" rx="11" ry="6" fill="#ff3158" opacity=".8" />
            <path d={sad ? "M78 117Q90 105 102 117" : "M78 110Q90 123 102 110"} fill="none" stroke="#101b28" strokeWidth="4" strokeLinecap="round" />
            <path d="M20 140Q38 125 55 141M125 141Q142 125 160 140" fill="none" stroke="#ffd04a" strokeWidth="10" strokeLinecap="round" />
          </svg>
        </motion.button>
      </div>
      <div className="section-shell footer-main">
        <div className="footer-identity">
          <strong>{site.name}</strong>
          <span>{site.role}</span>
          <span>{site.location}</span>
        </div>
        <div className="footer-contact">
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <a href={`tel:${site.phone.replaceAll(" ", "")}`}>{site.phone}</a>
          <a href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
          {!site.github.includes("your-github-username") && <a href={site.github} target="_blank" rel="noreferrer">GitHub ↗</a>}
        </div>
        <button type="button" className="footer-top-button" onClick={backToTop}>Back to top ↑</button>
      </div>
      <div className="section-shell footer-bottom"><span>Made with curiosity by {site.name}.</span><span>{site.location}</span></div>
    </footer>
  );
}