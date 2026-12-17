
"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";

const colors = [
  "#ff3158",
  "#ffbd35",
  "#19dc91",
  "#6266ff",
  "#c88bff",
];

export function HeroRainbow() {
  const [active, setActive] = useState<number | null>(null);
  const [gaze, setGaze] = useState({ x: 0, y: 0 });
  const [blinking, setBlinking] = useState(false);
  const [mascotAction, setMascotAction] = useState(false);
  const mascotTimer = useRef<number | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => () => {
    if (mascotTimer.current !== null) window.clearTimeout(mascotTimer.current);
  }, []);

  useEffect(() => {
    if (reduced) return;
    let timer: ReturnType<typeof setTimeout>;
    const blink = () => {
      timer = setTimeout(() => {
        setBlinking(true);
        timer = setTimeout(() => {
          setBlinking(false);
          blink();
        }, 130);
      }, 2400 + Math.random() * 2600);
    };
    blink();
    return () => clearTimeout(timer);
  }, [reduced]);

  const lookAtPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    setGaze({
      x: Math.max(-3, Math.min(3, (event.clientX - bounds.left - bounds.width * 0.5) / 34)),
      y: Math.max(-2, Math.min(2, (event.clientY - bounds.top - bounds.height * 0.42) / 45)),
    });
  };

  return (
    <section className="hero-split">
      <div className="hero-bg" />
      <div className="hero-mountain mountain-one" />
      <div className="hero-mountain mountain-two" />

      <div className="hero-layout">

        {/* LEFT: YOUR NAME AND INTRODUCTION */}
        <div className="hero-copy">
          <div className="hero-greeting">
            <span className="online-dot" />
            hello, internet! ✦
          </div>

          <p className="hero-eyebrow">I'M</p>

          <h1>
            Vraj
            <br />
            <span>Shah.</span>
          </h1>

          <div className="hero-role">
            AI Automation Developer
          </div>

          <p className="hero-description">
            I build intelligent AI systems, automate workflows
            and turn curious ideas into useful products.
          </p>

          <div className="hero-actions">
            <Link href="/projects" className="hero-primary">
              Explore my work ↗
            </Link>

            <Link href="/contact" className="hero-secondary">
              Let's talk
            </Link>
          </div>

          <div className="hero-location">
            <span>⌖</span> Ahmedabad, India
          </div>
        </div>

        {/* RIGHT: RAINBOW + CHARACTER */}
        <div className="hero-visual" onPointerMove={lookAtPointer} onPointerLeave={() => setGaze({ x: 0, y: 0 })}>

          <div className="rainbow-caption">
            building with curiosity ✦
          </div>

          <svg
            className="rainbow-arc"
            viewBox="0 0 700 440"
            onPointerLeave={() => setActive(null)}
            aria-label="Interactive rainbow"
          >
            <defs>
              <filter id="rainbowGlow">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {colors.map((color, i) => {
              const inset = i * 22;
              const left = 35 + inset;
              const right = 665 - inset;
              const bottom = 390 - inset * 0.4;
              const top = 25 + inset * 0.9;

              return (
                <motion.path
                  key={color}
                  d={`M ${left} ${bottom} A ${(right - left) / 2} ${bottom - top} 0 0 1 ${right} ${bottom}`}
                  fill="none"
                  stroke={color}
                  strokeWidth={active === i ? 19 : 15}
                  strokeLinecap="round"
                  strokeDasharray="23 15"
                  style={{
                    cursor: "pointer",
                    filter:
                      active === i ? "url(#rainbowGlow)" : "none",
                    opacity:
                      active === null || active === i ? 1 : 0.48,
                  }}
                  onPointerEnter={() => setActive(i)}
                  initial={reduced ? false : { pathLength: 0 }}
                  animate={{
                    pathLength: 1,
                    strokeDashoffset: active === i ? -38 : 0,
                  }}
                  transition={{
                    duration: reduced ? 0 : 1,
                    delay: i * 0.12,
                  }}
                />
              );
            })}
          </svg>

          {/* IMPROVED YELLOW HOODIE CHARACTER */}
          <motion.div
            className="hero-boy"
            animate={reduced ? undefined : mascotAction ? { y: [0, -34, 0], rotate: [0, -4, 0] } : { y: [0, -8, 0] }}
            transition={{
              duration: mascotAction ? 0.7 : 4,
              repeat: mascotAction ? 0 : Infinity,
              ease: "easeInOut",
            }}
          >
            <button
              type="button"
              className="hero-boy-control"
              aria-label="Vraj's mascot. Click to make it wave."
              onClick={() => {
                if (reduced) return;
                setMascotAction(true);
                if (mascotTimer.current !== null) window.clearTimeout(mascotTimer.current);
                mascotTimer.current = window.setTimeout(() => {
                  setMascotAction(false);
                  mascotTimer.current = null;
                }, 700);
              }}
              style={{ width: "100%", display: "block", padding: 0, border: 0, background: "transparent" }}
            >
            <svg viewBox="0 0 300 380" role="img" aria-label="Cute character in yellow hoodie">
              <defs>
                <linearGradient id="skin" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ffd9bb" />
                  <stop offset="100%" stopColor="#c98b69" />
                </linearGradient>

                <linearGradient id="yellow" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ffe36a" />
                  <stop offset="55%" stopColor="#ffbd24" />
                  <stop offset="100%" stopColor="#d98208" />
                </linearGradient>

                <linearGradient id="hair" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#453027" />
                  <stop offset="100%" stopColor="#140e0c" />
                </linearGradient>

                <linearGradient id="trousers" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#393a40" />
                  <stop offset="100%" stopColor="#08090c" />
                </linearGradient>
              </defs>

              {/* Shadow */}
              <ellipse cx="150" cy="360" rx="94" ry="12" fill="#000" opacity=".3" />

              {/* Back hair */}
              <path
                d="M75 105 Q50 25 135 17 Q240 5 238 100 L224 160 L78 157Z"
                fill="url(#hair)"
              />

              {/* Neck */}
              <rect x="126" y="145" width="49" height="42" rx="18" fill="url(#skin)" />

              {/* Body hoodie */}
              <path
                d="M78 170 Q90 145 126 151 L176 151 Q211 145 228 174
                L261 278 Q241 306 203 301 L90 301 Q53 302 38 277Z"
                fill="url(#yellow)"
                stroke="#bd780b"
                strokeWidth="4"
              />

              {/* Hoodie hood */}
              <path
                d="M98 158 Q149 197 203 158 L218 203 Q151 235 82 202Z"
                fill="#ffd34d"
                stroke="#d58a12"
                strokeWidth="4"
              />

              {/* Hoodie inner shirt */}
              <path
                d="M111 185 Q150 203 191 185 L202 281 Q151 303 96 281Z"
                fill="#f3eee5"
              />

              {/* Head */}
              <path
                d="M82 72 Q95 32 151 32 Q213 32 225 83
                L218 153 Q205 193 151 196 Q98 192 82 153Z"
                fill="url(#skin)"
                stroke="#a56f53"
                strokeWidth="3"
              />

              {/* Ears */}
              <ellipse cx="78" cy="120" rx="13" ry="23" fill="#dba17d" />
              <ellipse cx="225" cy="120" rx="13" ry="23" fill="#dba17d" />

              {/* Hair top */}
              <path
                d="M76 113 Q61 43 118 19 Q184 -3 226 48
                Q244 74 226 115 Q207 88 187 77
                Q162 98 135 85 Q103 79 76 113Z"
                fill="url(#hair)"
              />

              {/* Hair fringe */}
              <path
                d="M82 88 Q104 53 127 62 Q146 79 169 65
                Q199 52 219 89 L216 113 Q192 97 174 105
                Q145 118 118 102 Q98 99 82 118Z"
                fill="#35251e"
              />

              {/* Eyes */}
              <ellipse cx="124" cy="130" rx="8" ry={blinking ? 1 : 12} fill="#171216" />
              <ellipse cx="178" cy="130" rx="8" ry={blinking ? 1 : 12} fill="#171216" />
              <circle cx={124 + gaze.x} cy={130 + gaze.y} r="4" fill="#09080a" />
              <circle cx={178 + gaze.x} cy={130 + gaze.y} r="4" fill="#09080a" />
              <circle cx={127 + gaze.x} cy={126 + gaze.y} r="3" fill="white" />
              <circle cx={181 + gaze.x} cy={126 + gaze.y} r="3" fill="white" />

              {/* Cheeks */}
              <ellipse cx="103" cy="153" rx="13" ry="7" fill="#ef9290" opacity=".7" />
              <ellipse cx="199" cy="153" rx="13" ry="7" fill="#ef9290" opacity=".7" />

              {/* Smile */}
              <path
                d="M139 165 Q151 178 165 165"
                stroke="#92564a"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
              />

              {/* Arms */}
              <path
                d="M73 190 Q39 205 53 245 L105 290 Q125 300 135 281
                L95 232Z"
                fill="url(#yellow)"
                stroke="#bd780b"
                strokeWidth="4"
              />

              <motion.path
                d="M228 190 Q261 205 247 245 L195 290 Q175 300 165 281
                L205 232Z"
                fill="url(#yellow)"
                stroke="#bd780b"
                strokeWidth="4"
                animate={mascotAction && !reduced ? { rotate: [-14, 14, -14, 0] } : { rotate: 0 }}
                transition={{ duration: 0.65 }}
                style={{ transformOrigin: "228px 190px" }}
              />

              {/* Hands together */}
              <ellipse cx="139" cy="284" rx="22" ry="15" fill="url(#skin)" />
              <ellipse cx="160" cy="284" rx="22" ry="15" fill="url(#skin)" />

              {/* Crossed legs */}
              <path
                d="M85 295 Q42 298 44 333 Q55 358 130 348
                Q155 337 160 315 L139 292Z"
                fill="url(#trousers)"
              />

              <path
                d="M215 295 Q258 298 256 333 Q245 358 170 348
                Q145 337 140 315 L161 292Z"
                fill="url(#trousers)"
              />

              {/* Shoes */}
              <path
                d="M49 330 Q29 334 39 356 Q52 372 112 360
                Q128 352 109 340 L82 328Z"
                fill="#f6f4ef"
              />

              <path
                d="M251 330 Q271 334 261 356 Q248 372 188 360
                Q172 352 191 340 L218 328Z"
                fill="#f6f4ef"
              />

              <path
                d="M47 356 Q78 367 111 356 M189 356 Q220 367 253 356"
                fill="none"
                stroke="#c8c3bb"
                strokeWidth="4"
              />
            </svg>
            </button>
          </motion.div>

          <div className="visual-sparkle sparkle-one">✦</div>
          <div className="visual-sparkle sparkle-two">✳</div>
          <div className="visual-sparkle sparkle-three">✦</div>
        </div>
      </div>

      <a className="hero-bottom" href="#about" aria-label="Scroll to About section">
        <span>SCROLL TO EXPLORE</span>
        <span className="down-arrow">↓</span>
      </a>

      <style jsx>{`
        .hero-split {
          min-height: calc(100svh - 82px);
          position: relative;
          overflow: hidden;
          background: var(--hero-background);
          color: var(--foreground);
          isolation: isolate;
          display: flex;
          align-items: flex-start;
        }

        .hero-bg {
          position: absolute;
          inset: 0;
          background: var(--hero-background);
          z-index: -3;
        }

        .hero-mountain {
          position: absolute;
          pointer-events: none;
          z-index: -2;
        }

        .mountain-one {
          inset: auto -5% 15%;
          height: 48%;
          background: var(--hero-mountain);
          clip-path: polygon(0 25%, 12% 5%, 25% 35%, 38% 15%, 52% 42%, 66% 18%, 81% 40%, 93% 10%, 100% 25%, 100% 100%, 0 100%);
        }

        .mountain-two {
          inset: auto -5% -2%;
          height: 35%;
          background: var(--hero-mountain-back);
          clip-path: polygon(0 30%, 14% 55%, 28% 90%, 43% 60%, 58% 40%, 72% 70%, 88% 35%, 100% 20%, 100% 100%, 0 100%);
        }

        .hero-layout {
          position: relative;
          z-index: 1;
          width: min(1440px, 92%);
          margin: 0 auto;
          display: grid;
          grid-template-columns: 0.85fr 1.15fr;
          align-items: center;
          gap: 25px;
          padding: 42px 0 48px;
        }

        .hero-copy {
          z-index: 5;
          max-width: 530px;
        }

        .hero-greeting {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 12px 18px;
          border: 1px solid var(--hero-badge-border);
          border-radius: 16px;
          background: var(--hero-badge);
          transform: rotate(-4deg);
          font-weight: 600;
          margin-bottom: 38px;
        }

        .online-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #35e6a1;
          box-shadow: 0 0 12px #35e6a1;
        }

        .hero-eyebrow {
          color: var(--hero-purple);
          letter-spacing: .3em;
          font-size: .85rem;
          font-weight: 700;
          margin: 0 0 8px;
        }

        .hero-copy h1 {
          font-size: clamp(4.5rem, 8vw, 8rem);
          line-height: .86;
          letter-spacing: -.075em;
          font-weight: 850;
          margin: 0;
        }

        .hero-copy h1 span {
          color: var(--hero-yellow-text);
          text-shadow: 0 5px 35px #ffc43b33;
        }

        .hero-role {
          display: inline-block;
          margin-top: 28px;
          padding: 10px 16px;
          border: 1px solid var(--hero-role-border);
          border-radius: 30px;
          color: var(--hero-role);
          font-weight: 650;
          background: var(--hero-role-background);
        }

        .hero-description {
          max-width: 430px;
          line-height: 1.8;
          color: var(--hero-description);
          font-size: 1rem;
          margin: 22px 0;
        }

        .hero-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 13px;
          margin-top: 25px;
        }

        .hero-primary,
        .hero-secondary {
          text-decoration: none;
          padding: 13px 19px;
          border-radius: 12px;
          font-weight: 700;
          transition: .2s ease;
        }

        .hero-primary {
          background: #ffd04a;
          color: #17130b;
        }

        .hero-primary:hover {
          transform: translateY(-4px);
          box-shadow: 0 10px 30px #ffd04a44;
        }

        .hero-secondary {
          color: var(--hero-secondary);
          border: 1px solid var(--hero-secondary-border);
          background: var(--hero-secondary-background);
        }

        .hero-secondary:hover {
          background: color-mix(in srgb,var(--hero-secondary-background) 72%,var(--foreground) 8%);
          transform: translateY(-4px);
        }

        .hero-location {
          margin-top: 35px;
          color: var(--hero-location);
          font-size: .85rem;
        }

        .hero-location span {
          color: #ffd04a;
          margin-right: 7px;
        }

        .hero-visual {
          position: relative;
          width: 100%;
          min-height: 560px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .rainbow-arc {
          position: absolute;
          width: 110%;
          max-width: 850px;
          height: auto;
          top: 1%;
          left: 50%;
          transform: translateX(-50%);
          overflow: visible;
          z-index: 1;
        }

        .rainbow-caption {
          position: absolute;
          z-index: 4;
          top: 49%;
          right: -1%;
          background: var(--hero-caption);
          border: 1px solid var(--hero-badge-border);
          border-radius: 15px;
          padding: 12px 17px;
          font-size: .85rem;
          font-weight: 650;
          transform: rotate(4deg);
        }

        .visual-sparkle {
          position: absolute;
          z-index: 3;
          color: var(--hero-purple);
          font-size: 2rem;
        }

        .sparkle-one { top: 18%; left: 8%; }
        .sparkle-two { top: 20%; right: 12%; }
        .sparkle-three { bottom: 15%; left: 10%; }

        .hero-bottom {
          position: absolute;
          bottom: 22px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          align-items: center;
          gap: 10px;
          color: var(--hero-location);
          font-size: .65rem;
          letter-spacing: .17em;
          z-index: 5;
        }

        .down-arrow {
          color: var(--hero-arrow);
          font-size: 1.2rem;
          animation: arrow-down 1.2s infinite ease-in-out;
        }

        @keyframes arrow-down {
          50% { transform: translateY(6px); }
        }

        @media(max-width: 850px) {
          .hero-split {
            min-height: 0;
          }

          .hero-layout {
            grid-template-columns: 1fr;
            text-align: center;
            gap: 0;
            padding: 24px 0 20px;
          }

          .hero-copy {
            margin: 0 auto;
          }

          .hero-greeting {
            margin-bottom: 18px;
          }

          .hero-role {
            margin-top: 20px;
          }

          .hero-description {
            margin: 16px auto;
          }

          .hero-actions {
            margin-top: 18px;
          }

          .hero-location {
            margin-top: 14px;
          }

          .hero-copy h1 {
            font-size: clamp(4rem, 15vw, 6rem);
          }

          .hero-description {
            margin-left: auto;
            margin-right: auto;
          }

          .hero-actions {
            justify-content: center;
          }

          .hero-visual {
            min-height: 300px;
            margin-top: -5px;
          }

          .rainbow-arc {
            width: 115%;
            top: 0;
          }

          .rainbow-caption {
            right: 2%;
            top: 53%;
          }
        }

        @media(max-width: 480px) {
          .hero-layout {
            width: 94%;
            padding: 20px 0 18px;
          }

          .hero-visual {
            min-height: clamp(260px, 70vw, 300px);
          }

          .rainbow-arc {
            width: 100%;
          }

          .rainbow-caption {
            font-size: .7rem;
            padding: 8px 10px;
            top: 57%;
          }

          .hero-bottom {
            bottom: 12px;
          }
        }

        @media(max-width: 850px) and (min-width: 700px) and (orientation: landscape) {
          .hero-layout {
            grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr);
            gap: 12px;
            padding: 10px 0 24px;
            text-align: left;
          }

          .hero-copy {
            margin: 0;
          }

          .hero-greeting {
            margin-bottom: 14px;
            padding: 8px 12px;
            font-size: .78rem;
          }

          .hero-copy h1 {
            font-size: clamp(2.8rem, 6vw, 3.5rem);
          }

          .hero-role {
            margin-top: 16px;
            padding: 8px 12px;
            font-size: .82rem;
          }

          .hero-description {
            margin: 12px 0;
            font-size: .84rem;
            line-height: 1.5;
          }

          .hero-actions {
            justify-content: flex-start;
            gap: 9px;
            margin-top: 12px;
          }

          .hero-primary,
          .hero-secondary {
            padding: 10px 12px;
            font-size: .82rem;
          }

          .hero-location {
            margin-top: 10px;
            font-size: .76rem;
          }

          .hero-visual {
            min-height: 300px;
            margin-top: 0;
          }
        }

        @media(prefers-reduced-motion: reduce) {
          .down-arrow {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}
