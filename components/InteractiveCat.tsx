"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

type CatReaction = "idle" | "wave" | "jump" | "happy";

const idleMessages = ["Hey there!", "Keep exploring!", "Meow!"];

export function InteractiveCat() {
  const reducedMotion = useReducedMotion();
  const [reaction, setReaction] = useState<CatReaction>("idle");
  const [blinking, setBlinking] = useState(false);
  const [speech, setSpeech] = useState<string | null>(null);
  const clickCount = useRef(0);
  const reactionRef = useRef<CatReaction>("idle");
  const reactionTimeout = useRef<number | null>(null);
  const blinkTimeout = useRef<number | null>(null);
  const speechTimeout = useRef<number | null>(null);

  const showSpeech = useCallback((message: string) => {
    setSpeech(message);
    if (speechTimeout.current !== null) window.clearTimeout(speechTimeout.current);
    speechTimeout.current = window.setTimeout(() => {
      setSpeech(null);
      speechTimeout.current = null;
    }, 2200);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    let messageIndex = 0;
    const interval = window.setInterval(() => {
      if (reactionRef.current === "idle") {
        showSpeech(idleMessages[messageIndex % idleMessages.length]);
        messageIndex += 1;
      }
    }, 14000);
    return () => window.clearInterval(interval);
  }, [reducedMotion, showSpeech]);

  useEffect(() => () => {
    if (reactionTimeout.current !== null) window.clearTimeout(reactionTimeout.current);
    if (blinkTimeout.current !== null) window.clearTimeout(blinkTimeout.current);
    if (speechTimeout.current !== null) window.clearTimeout(speechTimeout.current);
  }, []);

  const react = () => {
    const click = clickCount.current % 3;
    clickCount.current += 1;
    const nextReaction: CatReaction = click === 0 ? "wave" : click === 1 ? "jump" : "happy";
    reactionRef.current = nextReaction;
    setReaction(nextReaction);

    if (reactionTimeout.current !== null) window.clearTimeout(reactionTimeout.current);
    if (blinkTimeout.current !== null) window.clearTimeout(blinkTimeout.current);

    if (click === 0) {
      setBlinking(true);
      blinkTimeout.current = window.setTimeout(() => {
        setBlinking(false);
        blinkTimeout.current = null;
      }, 240);
    } else {
      setBlinking(false);
    }

    showSpeech(idleMessages[click]);
    reactionTimeout.current = window.setTimeout(() => {
      reactionRef.current = "idle";
      setReaction("idle");
      reactionTimeout.current = null;
    }, 1050);
  };

  const animate = reducedMotion
    ? { y: 0 }
    : reaction === "jump"
      ? { y: [0, -22, 0], rotate: [0, -4, 3, 0] }
      : reaction === "happy"
        ? { y: [0, -5, 0], rotate: [0, -6, 6, 0], scale: [1, 1.08, 1] }
        : { y: [0, -4, 0] };
  const transition = reaction === "idle" || reaction === "wave"
    ? { duration: 3, repeat: Infinity, ease: "easeInOut" as const }
    : { duration: 0.72, ease: "easeOut" as const };

  return (
    <div className="building-cat-anchor">
      {speech && <span className="building-cat-speech" role="status">{speech}</span>}
      <motion.button
        type="button"
        className={`building-cat-button reaction-${reaction}${reducedMotion ? " motion-reduced" : ""}`}
        aria-label="Play with the floating cat"
        onClick={react}
        animate={animate}
        transition={transition}
        whileHover={reducedMotion ? undefined : { scale: 1.04 }}
        whileTap={reducedMotion ? undefined : { scale: 0.96 }}
      >
        <svg className="building-cat-illustration" viewBox="0 0 160 160" aria-hidden="true">
          <path className="cat-tail" d="M115 128c20 8 31-4 23-14-4-5-10-6-15-3" fill="none" stroke="#253448" strokeWidth="8" strokeLinecap="round" />
          <path d="M55 103c-7 15-7 37 2 49h22v-18h22v18h22c8-13 5-34-5-48" fill="#fff" stroke="#253448" strokeWidth="4" strokeLinejoin="round" />
          <path d="M38 64 29 30c-1-5 3-7 7-5l26 17c10-4 21-5 31-2l27-17c4-3 8-1 7 4l-3 32c11 9 17 22 17 37 0 25-18 40-43 42H67c-24-2-41-17-41-41 0-13 4-25 12-33Z" fill="#fff" stroke="#253448" strokeWidth="4" strokeLinejoin="round" />
          <path d="m38 32 19 13-11 13-8-26Zm78-1-20 13 12 13 8-26Z" fill="#f3b8c2" />
          <path d="M45 95c7-5 14-5 20 0m26 0c7-5 14-5 20 0" fill="none" stroke="#e8aab7" strokeWidth="3" strokeLinecap="round" />
          {blinking ? (
            <path d="M58 78q6 6 12 0m28 0q6 6 12 0" fill="none" stroke="#253448" strokeWidth="4" strokeLinecap="round" />
          ) : (
            <>
              <ellipse cx="64" cy="78" rx="6" ry="8" fill="#182538" />
              <ellipse cx="102" cy="78" rx="6" ry="8" fill="#182538" />
              <circle cx="66" cy="75" r="2" fill="#fff" />
              <circle cx="104" cy="75" r="2" fill="#fff" />
            </>
          )}
          <path d="m80 89 4 3 4-3q-1 6-4 6t-4-6Zm4 7q-6 7-11 0m11 0q6 7 11 0" fill="none" stroke="#253448" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M53 109c7 0 10 4 12 10l-8 9-10-6Z" fill="#ffd64a" />
          <path d="m53 111 2.3 4.7 5.2.8-3.8 3.6.9 5.2-4.6-2.5-4.6 2.5.9-5.2-3.8-3.6 5.2-.8Z" fill="#ffca28" />
          <path d="M42 86 27 81m16 13-17 1m91-9 14-5m-15 18 17 2" fill="none" stroke="#253448" strokeWidth="2" strokeLinecap="round" />
          <g className="cat-wave-paw">
            <path d="M126 107c9-8 15-12 20-8 5 5-2 14-12 20l-8 4" fill="#fff" stroke="#253448" strokeWidth="4" strokeLinejoin="round" />
            <path d="m140 102 2-5m2 8 4-3" fill="none" stroke="#f3b8c2" strokeWidth="2.5" strokeLinecap="round" />
          </g>
          {reaction === "happy" && (
            <path className="cat-happy-star" d="m128 28 3.5 8.5L140 40l-8.5 3.5L128 52l-3.5-8.5L116 40l8.5-3.5Z" fill="#ffd64a" stroke="#253448" strokeWidth="1.5" />
          )}
        </svg>
      </motion.button>
    </div>
  );
}
