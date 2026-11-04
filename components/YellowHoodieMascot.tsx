"use client";

import { motion } from "framer-motion";

type YellowHoodieMascotProps = {
  gaze?: { x: number; y: number };
  blinking?: boolean;
  waving?: boolean;
  reducedMotion?: boolean;
  className?: string;
};

export function YellowHoodieMascot({
  gaze = { x: 0, y: 0 },
  blinking = false,
  waving = false,
  reducedMotion = false,
  className,
}: YellowHoodieMascotProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 300 380"
      role="img"
      aria-label="Cute character in yellow hoodie"
    >
      <defs>
        <linearGradient id="hoodie-skin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffd9bb" />
          <stop offset="100%" stopColor="#c98b69" />
        </linearGradient>
        <linearGradient id="hoodie-yellow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffe36a" />
          <stop offset="55%" stopColor="#ffbd24" />
          <stop offset="100%" stopColor="#d98208" />
        </linearGradient>
        <linearGradient id="hoodie-hair" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#453027" />
          <stop offset="100%" stopColor="#140e0c" />
        </linearGradient>
        <linearGradient id="hoodie-trousers" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#393a40" />
          <stop offset="100%" stopColor="#08090c" />
        </linearGradient>
      </defs>
      <ellipse cx="150" cy="360" rx="94" ry="12" fill="#000" opacity=".3" />
      <path d="M75 105Q50 25 135 17Q240 5 238 100L224 160L78 157Z" fill="url(#hoodie-hair)" />
      <rect x="126" y="145" width="49" height="42" rx="18" fill="url(#hoodie-skin)" />
      <path d="M78 170Q90 145 126 151L176 151Q211 145 228 174L261 278Q241 306 203 301L90 301Q53 302 38 277Z" fill="url(#hoodie-yellow)" stroke="#bd780b" strokeWidth="4" />
      <path d="M98 158Q149 197 203 158L218 203Q151 235 82 202Z" fill="#ffd34d" stroke="#d58a12" strokeWidth="4" />
      <path d="M111 185Q150 203 191 185L202 281Q151 303 96 281Z" fill="#f3eee5" />
      <path d="M82 72Q95 32 151 32Q213 32 225 83L218 153Q205 193 151 196Q98 192 82 153Z" fill="url(#hoodie-skin)" stroke="#a56f53" strokeWidth="3" />
      <ellipse cx="78" cy="120" rx="13" ry="23" fill="#dba17d" />
      <ellipse cx="225" cy="120" rx="13" ry="23" fill="#dba17d" />
      <path d="M76 113Q61 43 118 19Q184 -3 226 48Q244 74 226 115Q207 88 187 77Q162 98 135 85Q103 79 76 113Z" fill="url(#hoodie-hair)" />
      <path d="M82 88Q104 53 127 62Q146 79 169 65Q199 52 219 89L216 113Q192 97 174 105Q145 118 118 102Q98 99 82 118Z" fill="#35251e" />
      <ellipse cx="124" cy="130" rx="8" ry={blinking ? 1 : 12} fill="#171216" />
      <ellipse cx="178" cy="130" rx="8" ry={blinking ? 1 : 12} fill="#171216" />
      <circle cx={124 + gaze.x} cy={130 + gaze.y} r="4" fill="#09080a" />
      <circle cx={178 + gaze.x} cy={130 + gaze.y} r="4" fill="#09080a" />
      <circle cx={127 + gaze.x} cy={126 + gaze.y} r="3" fill="white" />
      <circle cx={181 + gaze.x} cy={126 + gaze.y} r="3" fill="white" />
      <ellipse cx="103" cy="153" rx="13" ry="7" fill="#ef9290" opacity=".7" />
      <ellipse cx="199" cy="153" rx="13" ry="7" fill="#ef9290" opacity=".7" />
      <path d="M139 165Q151 178 165 165" stroke="#92564a" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M73 190Q39 205 53 245L105 290Q125 300 135 281L95 232Z" fill="url(#hoodie-yellow)" stroke="#bd780b" strokeWidth="4" />
      <motion.path
        d="M228 190Q261 205 247 245L195 290Q175 300 165 281L205 232Z"
        fill="url(#hoodie-yellow)"
        stroke="#bd780b"
        strokeWidth="4"
        animate={waving && !reducedMotion ? { rotate: [-14, 14, -14, 0] } : { rotate: 0 }}
        transition={{ duration: 0.65 }}
        style={{ transformOrigin: "228px 190px" }}
      />
      <ellipse cx="139" cy="284" rx="22" ry="15" fill="url(#hoodie-skin)" />
      <ellipse cx="160" cy="284" rx="22" ry="15" fill="url(#hoodie-skin)" />
      <path d="M85 295Q42 298 44 333Q55 358 130 348Q155 337 160 315L139 292Z" fill="url(#hoodie-trousers)" />
      <path d="M215 295Q258 298 256 333Q245 358 170 348Q145 337 140 315L161 292Z" fill="url(#hoodie-trousers)" />
      <path d="M49 330Q29 334 39 356Q52 372 112 360Q128 352 109 340L82 328Z" fill="#f6f4ef" />
      <path d="M251 330Q271 334 261 356Q248 372 188 360Q172 352 191 340L218 328Z" fill="#f6f4ef" />
      <path d="M47 356Q78 367 111 356M189 356Q220 367 253 356" fill="none" stroke="#c8c3bb" strokeWidth="4" />
    </svg>
  );
}
