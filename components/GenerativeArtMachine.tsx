"use client";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import { motion, useReducedMotion } from "framer-motion";

type Preset = "Wave Flow" | "Neon Lines" | "Abstract Motion";
type Pattern = "flow" | "neon" | "abstract";
type Settings = {
  amplitude: number;
  complexity: number;
  frequency: number;
  phase: number;
  palette: number;
  pattern: Pattern;
  seed: number;
};

const initialSettings: Settings = {
  amplitude: 25,
  complexity: 4,
  frequency: 3.2,
  phase: 0.4,
  palette: 0,
  pattern: "flow",
  seed: 1,
};

const presets: Record<Preset, Settings> = {
  "Wave Flow": initialSettings,
  "Neon Lines": {
    amplitude: 29, complexity: 7, frequency: 5.8, phase: 1.15, palette: 1, pattern: "neon", seed: 37,
  },
  "Abstract Motion": {
    amplitude: 36, complexity: 8, frequency: 7.1, phase: 2.4, palette: 2, pattern: "abstract", seed: 83,
  },
};

const palettes = [
  ["#53e4cf", "#5bc8ff", "#9e87ff", "#e78aff", "#ffe36e", "#6be6a2"],
  ["#ff51c8", "#a76bff", "#55d9ff", "#ffe25d", "#ff8b67", "#69f0c1"],
  ["#50e5b3", "#5abaff", "#b486ff", "#ff72b7", "#ffd15a", "#75e9ef"],
];

function createWave(index: number, settings: Settings, elapsed = 0) {
  const points: string[] = [];
  const phase = settings.phase + settings.seed * 0.137 + index * 0.61 + elapsed * (1.25 + settings.frequency * 0.42);
  const harmonic = settings.pattern === "neon" ? 2.35 : settings.pattern === "abstract" ? 1.7 + index * 0.09 : 1.28;
  const offset = settings.pattern === "abstract" ? Math.sin(phase * 1.6) * settings.amplitude * 0.42 : 0;

  for (let point = 0; point <= 80; point += 1) {
    const x = point * 4.25;
    const t = (point / 80) * Math.PI * 2;
    const main = Math.sin(t * settings.frequency + phase) * settings.amplitude;
    const detail = Math.sin(t * settings.frequency * harmonic + phase * 1.73) * settings.amplitude * (0.1 + settings.complexity * 0.014);
    const motion = settings.pattern === "abstract"
      ? Math.cos(t * (settings.frequency * 0.43) - phase) * settings.amplitude * 0.22
      : Math.sin(t * 0.48 + phase) * settings.complexity * 0.42;
    const y = 60 + (main + detail + motion + offset) * 0.72 + (index - (settings.complexity * 2 - 1) / 2) * 1.3;
    points.push(`${point === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  return points.join(" ");
}

function randomBetween(min: number, max: number) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function randomize(previous: Settings): Settings {
  const palette = (previous.palette + randomBetween(1, palettes.length - 1)) % palettes.length;
  const patternIndex = randomBetween(0, 2);
  const patterns: Pattern[] = ["flow", "neon", "abstract"];
  return {
    amplitude: randomBetween(14, 40),
    complexity: randomBetween(2, 9),
    frequency: 2 + Math.random() * 6.5,
    phase: Math.random() * Math.PI * 2,
    palette,
    pattern: patterns[patternIndex],
    seed: previous.seed + randomBetween(19, 997),
  };
}

function presetName(pattern: Pattern): Preset {
  if (pattern === "neon") return "Neon Lines";
  if (pattern === "abstract") return "Abstract Motion";
  return "Wave Flow";
}

export function GenerativeArtMachine() {
  const [powered, setPowered] = useState(true);
  const [inView, setInView] = useState(false);
  const [settings, setSettings] = useState<Settings>(initialSettings);
  const [selectedPreset, setSelectedPreset] = useState<Preset | null>("Wave Flow");
  const reducedMotion = useReducedMotion();
  const instanceId = useId().replace(/:/g, "");
  const screenSvgRef = useRef<SVGSVGElement>(null);
  const settingsRef = useRef(settings);
  const animationTime = useRef(0);
  const lines = useMemo(
    () => Array.from({ length: settings.complexity * 2 }, (_, index) => createWave(index, settings, animationTime.current)),
    [settings],
  );
  const palette = palettes[settings.palette];
  const currentPreset = presetName(settings.pattern);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    const screen = screenSvgRef.current;
    if (!screen) return;
    if (!("IntersectionObserver" in window)) {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: "100px",
    });
    observer.observe(screen);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!powered || reducedMotion || !inView) return;

    let frame = 0;
    let previousTimestamp: number | null = null;
    const animate = (timestamp: number) => {
      frame = 0;
      if (document.hidden) return;
      if (previousTimestamp !== null) {
        animationTime.current += Math.min((timestamp - previousTimestamp) / 1000, 0.05);
      }
      previousTimestamp = timestamp;

      const activeSettings = settingsRef.current;
      const paths = screenSvgRef.current?.querySelectorAll<SVGPathElement>(".art-generated-wave");
      paths?.forEach((path, index) => {
        path.setAttribute("d", createWave(index, activeSettings, animationTime.current));
      });

      frame = window.requestAnimationFrame(animate);
    };

    const startAnimation = () => {
      if (!document.hidden && !frame) frame = window.requestAnimationFrame(animate);
    };
    const handleVisibilityChange = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(frame);
        frame = 0;
        previousTimestamp = null;
      } else {
        startAnimation();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    startAnimation();
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.cancelAnimationFrame(frame);
    };
  }, [powered, reducedMotion, inView]);

  const changeAmplitude = (amplitude: number) => {
    setSettings((current) => ({ ...current, amplitude }));
    setSelectedPreset(null);
  };

  const changeComplexity = (complexity: number) => {
    setSettings((current) => ({
      ...current,
      complexity,
      frequency: 1.7 + complexity * 0.68,
    }));
    setSelectedPreset(null);
  };

  const selectPreset = (name: Preset) => {
    setSettings((current) => ({ ...presets[name], seed: current.seed + 11 }));
    setSelectedPreset(name);
  };

  const reset = () => {
    setSettings(initialSettings);
    setSelectedPreset("Wave Flow");
  };

  return (
    <motion.article
      className={`play-card generative-art-card ${powered ? "machine-powered" : "machine-off"}`}
      whileHover={reducedMotion ? undefined : { y: -3 }}
    >
      <div className="play-card-head">
        <span>06 / GENERATIVE ART</span>
        <span className="art-machine-status" role="status"><i aria-hidden="true" />{powered ? "MACHINE ON" : "MACHINE OFF"}</span>
      </div>

      <div className={`art-machine ${powered ? "is-powered" : "is-off"}`}>
        <div className="art-machine-display">
          <div className="art-machine-screen-top">
            <span>GENERATIVE ART ENGINE</span>
            <span>{String(settings.seed % 999).padStart(3, "0")}</span>
          </div>
          <div className="art-main-screen">
            <svg ref={screenSvgRef} viewBox="0 0 340 120" role="img" aria-label={`${powered ? "Animated" : "Paused"} ${currentPreset} generative artwork, ${lines.length} lines`}>
              <defs>
                <clipPath id={`${instanceId}-screen-clip`}><rect width="340" height="120" rx="8" /></clipPath>
              </defs>
              <g clipPath={`url(#${instanceId}-screen-clip)`}>
                <rect width="340" height="120" rx="8" fill="#08131d" />
                <path d="M0 30H340M0 60H340M0 90H340M68 0V120M136 0V120M204 0V120M272 0V120" stroke="#90a5bb" strokeOpacity=".12" />
                {lines.map((wave, index) => (
                  <path
                    key={`${settings.seed}-${index}`}
                    className="art-generated-wave"
                    d={powered && !reducedMotion ? wave : createWave(index, settings, animationTime.current)}
                    fill="none"
                    stroke={palette[(index + settings.seed) % palette.length]}
                    strokeWidth={index % 4 === 0 ? 1.8 : 1.15}
                    opacity={(0.68 + settings.amplitude / 125) - (index % 5) * 0.07}
                    style={{
                      filter: `drop-shadow(0 0 ${settings.amplitude > 30 ? 3 : 1.5}px ${palette[(index + settings.seed) % palette.length]})`,
                    }}
                  />
                ))}
                {!powered && <rect className="art-screen-off" width="340" height="120" rx="8" />}
              </g>
            </svg>
            {!powered && <span className="art-screen-off-label">ENGINE STANDBY</span>}
          </div>
          <div className="art-mini-displays" aria-hidden="true">
            <svg viewBox="0 0 82 24"><path d="M0 13H10L14 10L18 16L22 4L27 20L31 12H43L48 7L53 17L58 12H82" /></svg>
            <svg viewBox="0 0 82 24"><path d="M0 13C10 2 17 2 27 13S44 24 54 13S72 2 82 13" /></svg>
            <div className="art-rainbow-lines"><i /><i /><i /><i /><i /><i /></div>
          </div>
        </div>

        <div className="art-machine-controls">
          <div className="art-led-row" aria-label={powered ? "Indicator lights on" : "Indicator lights off"}>
            {["#54e6a4", "#ffd04a", "#52c8ff", "#ff6eae", "#a879ff"].map((color, index) => (
              <i key={color} style={{ "--led-color": color, animationDelay: `${index * 0.16}s` } as CSSProperties & { "--led-color": string }} />
            ))}
          </div>
          <div className="art-slider-row">
            <label className="art-slider">
              <span>AMP</span>
              <input
                aria-label="Color and wave amplitude"
                type="range"
                min="8"
                max="40"
                value={settings.amplitude}
                disabled={!powered}
                onChange={(event) => changeAmplitude(Number(event.target.value))}
              />
              <output>{settings.amplitude}</output>
            </label>
            <label className="art-slider">
              <span>DETAIL</span>
              <input
                aria-label="Complexity and number of lines"
                type="range"
                min="1"
                max="9"
                value={settings.complexity}
                disabled={!powered}
                onChange={(event) => changeComplexity(Number(event.target.value))}
              />
              <output>{settings.complexity}</output>
            </label>
          </div>
          <svg className="art-globe" viewBox="0 0 64 64" role="img" aria-label="Decorative blue and green globe display">
            <defs>
              <clipPath id={`${instanceId}-globe-clip`}><circle cx="32" cy="32" r="25" /></clipPath>
              <radialGradient id={`${instanceId}-globe-sheen`} cx="30%" cy="24%"><stop stopColor="#76dcff" /><stop offset="1" stopColor="#176baf" /></radialGradient>
            </defs>
            <circle cx="32" cy="32" r="27" fill="#8795a4" />
            <circle cx="32" cy="32" r="25" fill={`url(#${instanceId}-globe-sheen)`} />
            <g clipPath={`url(#${instanceId}-globe-clip)`} fill="#65d69b">
              <path d="M7 25l9-8 9 2 2 7-5 4-2 8-6 2-4-7-5-2zm21-17 7 3 2 7-4 4-5-4 2-5zm9 19 9-5 9 4 3 9-7 2-4 8-8-2-2-8-5-3zm16-20 8 6-1 6-7 1-4-6z" />
            </g>
            <circle cx="32" cy="32" r="25" fill="none" stroke="#ffffff80" />
          </svg>
          <button
            className="art-power-button"
            type="button"
            aria-label={powered ? "Turn generative art machine off" : "Turn generative art machine on"}
            aria-pressed={powered}
            title={powered ? "Turn the art engine off" : "Turn the art engine on"}
            onClick={() => setPowered((current) => !current)}
          ><span aria-hidden="true" /></button>
        </div>
      </div>

      <div className="art-machine-presets" role="group" aria-label="Generative art presets">
        {(Object.keys(presets) as Preset[]).map((preset) => (
          <button
            key={preset}
            className={selectedPreset === preset ? "is-selected" : ""}
            type="button"
            disabled={!powered}
            aria-pressed={selectedPreset === preset}
            onClick={() => selectPreset(preset)}
          >{preset}</button>
        ))}
      </div>
      <div className="art-machine-actions">
        <button className="mini-action" type="button" disabled={!powered} onClick={() => {
          setSettings((current) => randomize(current));
          setSelectedPreset(null);
        }}>✦ Randomize</button>
        <button className="mini-action secondary-action" type="button" disabled={!powered} onClick={reset}>Reset</button>
      </div>
      <p className="generative-art-description">
        I enjoy building cool / weird stuff with code. A few years ago, I built a generative art machine that lets users create funky line art by dragging sliders.
        <span>I also created an explorable explanation about sound.</span>
      </p>
    </motion.article>
  );
}
