"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { playground, site } from "@/lib/content";
import { YellowHoodieMascot } from "./YellowHoodieMascot";
import { InteractiveCat } from "./InteractiveCat";
import { useSound } from "./SoundProvider";
import { GenerativeArtMachine } from "./GenerativeArtMachine";

const musicalKeys = ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"] as const;
type MusicalKey = (typeof musicalKeys)[number];
const soundModes = ["Piano", "Soft Synth", "Retro", "Mechanical"] as const;
type SoundMode = (typeof soundModes)[number];
type DeskMode = "Focus" | "Coding" | "Chill";
type DeskTab = "Terminal" | "Code Editor" | "About Me" | "Tech Stack" | "Currently Building";
const deskTabs: DeskTab[] = ["Terminal", "Code Editor", "About Me", "Tech Stack", "Currently Building"];
const deskFiles = {
  "agent.py": `from langchain.agents import create_agent

def build_assistant(model, tools):
    return create_agent(
        model=model,
        tools=tools,
        system_prompt="Be useful and cite your sources.",
    )`,
  "retrieval.py": `def retrieve_context(query, vector_store):
    documents = vector_store.similarity_search(
        query,
        k=4,
    )
    return [document.page_content for document in documents]`,
  "workflow.py": `async def run_support_flow(question):
    context = await retrieve_context(question)
    answer = await assistant.ainvoke({
        "question": question,
        "context": context,
    })
    return answer`,
};
type DeskFile = keyof typeof deskFiles;
const notes: Record<MusicalKey, number> = {
  Q: 261.63, W: 293.66, E: 329.63, R: 349.23, T: 392,
  Y: 440, U: 493.88, I: 523.25, O: 587.33, P: 659.25,
};
const homeMapPoint = {
  x: ((playground.longitude + 180) / 360) * 600,
  y: ((90 - playground.latitude) / 180) * 250,
};

function isMusicalKey(value: string): value is MusicalKey {
  return musicalKeys.some(key => key === value);
}

function isSoundMode(value: string): value is SoundMode {
  return soundModes.some(mode => mode === value);
}

function distanceKm(a: number, b: number, c: number, d: number) {
  const r = 6371;
  const rad = (value: number) => value * Math.PI / 180;
  const dl = rad(c - a);
  const dn = rad(d - b);
  const x = Math.sin(dl / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(dn / 2) ** 2;
  return 2 * r * Math.asin(Math.sqrt(x));
}

function isEditableTarget(target: EventTarget | null) {
  return target instanceof HTMLElement
    && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
}

export function Playground({ showIntro = true }: { showIntro?: boolean }) {
  const { play } = useSound();
  const reducedMotion = useReducedMotion();
  const [clock, setClock] = useState("");
  const [distance, setDistance] = useState("");
  const [geo, setGeo] = useState("");
  const [visitorXY, setVisitorXY] = useState<{ x: number; y: number } | null>(null);
  const [mapPopupOpen, setMapPopupOpen] = useState(false);
  const [soundMode, setSoundMode] = useState<SoundMode>("Piano");
  const [activeKeys, setActiveKeys] = useState<string[]>([]);
  const [volume, setVolume] = useState(0.45);
  const [keyboardMuted, setKeyboardMuted] = useState(false);
  const [audioError, setAudioError] = useState("");
  const [height, setHeight] = useState(playground.heightStart);
  const [growing, setGrowing] = useState(false);
  const [touchGrowth, setTouchGrowth] = useState(false);
  const touchPointer = useRef(false);
  const [coffee, setCoffee] = useState(0);
  const [deskMode, setDeskMode] = useState<DeskMode>("Coding");
  const [deskTab, setDeskTab] = useState<DeskTab>("Code Editor");
  const [deskOpen, setDeskOpen] = useState(false);
  const [deskFile, setDeskFile] = useState<DeskFile>("agent.py");
  const [terminalInput, setTerminalInput] = useState("");
  const [terminalLines, setTerminalLines] = useState([
    "vraj@workspace:~$ help",
    "Commands: help, about, skills, projects, date, clear",
  ]);
  const [coffeeMessage, setCoffeeMessage] = useState("");
  const deskDialog = useRef<HTMLDialogElement | null>(null);
  const coffeeMessageTimer = useRef<number | null>(null);
  const audioContext = useRef<AudioContext | null>(null);
  const activeVoices = useRef(new Set<OscillatorNode>());
  const keyTimers = useRef(new Map<string, number>());
  const soundConfig = useRef({ muted: keyboardMuted, volume, mode: soundMode });

  useEffect(() => {
    soundConfig.current = { muted: keyboardMuted, volume, mode: soundMode };
  }, [keyboardMuted, volume, soundMode]);

  useEffect(() => {
    const tick = () => setClock(new Intl.DateTimeFormat("en-IN", {
      timeZone: playground.timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit",
    }).format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const dialog = deskDialog.current;
    if (!dialog) return;
    if (deskOpen && !dialog.open) dialog.showModal();
    else if (!deskOpen && dialog.open) dialog.close();
  }, [deskOpen]);

  useEffect(() => () => {
    if (coffeeMessageTimer.current !== null) window.clearTimeout(coffeeMessageTimer.current);
  }, []);

  useEffect(() => () => {
    keyTimers.current.forEach(window.clearTimeout);
    activeVoices.current.forEach(voice => {
      try { voice.stop(); } catch { /* Voices may already have ended. */ }
    });
    if (audioContext.current && audioContext.current.state !== "closed") {
      void audioContext.current.close();
    }
  }, []);

  const releaseKey = useCallback((key: string) => {
    const timer = keyTimers.current.get(key);
    if (timer) window.clearTimeout(timer);
    keyTimers.current.delete(key);
    setActiveKeys(current => current.filter(active => active !== key));
  }, []);

  const playNote = useCallback(async (key: MusicalKey) => {
    const config = soundConfig.current;
    if (config.muted || config.volume === 0) return;

    try {
      const AudioContextConstructor = window.AudioContext
        || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextConstructor) {
        throw new Error("Web Audio is not supported in this browser.");
      }

      let context = audioContext.current;
      if (!context || context.state === "closed") {
        context = new AudioContextConstructor();
        audioContext.current = context;
      }
      if (context.state !== "running") await context.resume();
      if (context.state !== "running") throw new Error("The audio context could not be started.");

      const now = context.currentTime;
      const mode = config.mode;
      const partials = mode === "Piano"
        ? [{ ratio: 1, level: 0.7, decay: 0.62 }, { ratio: 2, level: 0.2, decay: 0.34 }, { ratio: 3, level: 0.08, decay: 0.2 }]
        : [{ ratio: 1, level: 1, decay: mode === "Soft Synth" ? 0.42 : mode === "Retro" ? 0.28 : 0.14 }];
      const waveform: OscillatorType = mode === "Retro" ? "square" : mode === "Mechanical" ? "triangle" : "sine";

      for (const partial of partials) {
        if (activeVoices.current.size >= 48) {
          activeVoices.current.values().next().value?.stop();
        }

        const oscillator = context.createOscillator();
        const envelope = context.createGain();
        oscillator.type = waveform;
        oscillator.frequency.setValueAtTime(notes[key] * partial.ratio, now);
        envelope.gain.setValueAtTime(0.0001, now);
        envelope.gain.linearRampToValueAtTime(
          config.volume * partial.level,
          now + (mode === "Mechanical" ? 0.004 : 0.009),
        );
        envelope.gain.exponentialRampToValueAtTime(0.0001, now + partial.decay);
        oscillator.connect(envelope);
        envelope.connect(context.destination);
        activeVoices.current.add(oscillator);
        oscillator.onended = () => {
          activeVoices.current.delete(oscillator);
          oscillator.disconnect();
          envelope.disconnect();
        };
        oscillator.start(now);
        oscillator.stop(now + partial.decay + 0.02);
      }
      setAudioError("");
    } catch (error) {
      setAudioError(error instanceof Error ? `Audio unavailable: ${error.message}` : "Audio unavailable in this browser.");
    }
  }, []);

  const pressKey = useCallback((key: MusicalKey) => {
    setActiveKeys(current => current.includes(key) ? current : [...current, key]);
    const previousTimer = keyTimers.current.get(key);
    if (previousTimer) window.clearTimeout(previousTimer);
    keyTimers.current.set(key, window.setTimeout(() => releaseKey(key), 150));
    void playNote(key);
  }, [playNote, releaseKey]);

  const addCoffee = () => {
    setCoffee(value => value + 1);
    setCoffeeMessage("Coffee added. Back to building!");
    if (coffeeMessageTimer.current !== null) window.clearTimeout(coffeeMessageTimer.current);
    coffeeMessageTimer.current = window.setTimeout(() => setCoffeeMessage(""), 2400);
    play("pop");
  };

  const runTerminalCommand = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const command = terminalInput.trim().toLowerCase();
    if (!command) return;

    const prompt = `vraj@workspace:~$ ${command}`;
    if (command === "clear") {
      setTerminalLines([]);
    } else {
      let output: string[];
      switch (command) {
        case "help":
          output = ["Commands: help, about, skills, projects, date, clear"];
          break;
        case "about":
          output = [`${site.name} · ${site.role}`, site.location, site.intro];
          break;
        case "skills":
          output = [playground.technologies.join(" · ")];
          break;
        case "projects":
          output = site.projects.map(project => `• ${project.title}`);
          break;
        case "date":
          output = [new Date().toLocaleString()];
          break;
        default:
          output = [`Command not found: ${command}. Type "help" to see available commands.`];
      }
      setTerminalLines(lines => [...lines, prompt, ...output].slice(-18));
    }
    setTerminalInput("");
  };

  const changeDeskMode = (mode: DeskMode) => {
    setDeskMode(mode);
    setDeskTab(mode === "Focus" ? "Terminal" : mode === "Coding" ? "Code Editor" : "About Me");
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || isEditableTarget(event.target)) return;
      const key = event.key.toUpperCase();
      if (isMusicalKey(key)) {
        event.preventDefault();
        pressKey(key);
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      const key = event.key.toUpperCase();
      if (isMusicalKey(key)) releaseKey(key);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [pressKey, releaseKey]);

  const locate = () => {
    setGeo("Checking browser location…");
    setDistance("");
    setVisitorXY(null);
    if (!navigator.geolocation) {
      setGeo("Your browser does not support location.");
      return;
    }
    navigator.geolocation.getCurrentPosition(position => {
      const km = distanceKm(
        position.coords.latitude, position.coords.longitude,
        playground.latitude, playground.longitude,
      );
      setDistance(km < 1 ? `${Math.round(km * 1000)} m` : `${Math.round(km).toLocaleString()} km`);
      const accuracy = position.coords.accuracy;
      const accuracyLabel = accuracy >= 1000
        ? `±${(accuracy / 1000).toFixed(1)} km`
        : `±${Math.round(accuracy)} m`;
      setVisitorXY({
        x: Math.max(2, Math.min(598, ((position.coords.longitude + 180) / 360) * 600)),
        y: Math.max(2, Math.min(248, ((90 - position.coords.latitude) / 180) * 250)),
      });
      setGeo(`Approximate location (${accuracyLabel}); used only in this browser.`);
    }, () => setGeo("Location unavailable. Allow permission and try again."), {
      enableHighAccuracy: true, timeout: 10000,
    });
  };

  const mapCard = (
    <motion.article key="map" className="play-card map-card">
      <div className="play-card-head"><span>01 / WORLD MAP</span><span className="live-dot">● HOME BASE</span></div>
      <div className="mini-map">
        <svg viewBox="0 0 600 250" role="img" aria-label="Stylized dotted world map">
          <g fill="currentColor" opacity=".24">
            <path d="M42 57l24-21 43-8 29 13 7 23-18 12-9 28-25 12-22-16-18-4-16-20zM160 119l19-13 29 8 19 22-8 31-17 19-12-22-20-8zM274 58l30-19 48 5 22 20-13 20-30 5-18 20-23-11-27-17zM315 118l34-17 42 12 23 33-14 39-31 16-25-21-20-28zM422 61l31-17 53 6 38 20-12 27-43 4-22 22-34-18zM490 158l23-16 31 9 18 25-19 24-29-8-20-17z" />
          </g>
          {visitorXY && <>
            <path d={`M${homeMapPoint.x} ${homeMapPoint.y} L${visitorXY.x} ${visitorXY.y}`} stroke="#a99cff" strokeWidth="2" strokeDasharray="5 5" fill="none" className="map-route" />
            <circle cx={visitorXY.x} cy={visitorXY.y} r="6" fill="#70d9b1" />
          </>}
          <path d="M413 78L421 76L428 81L434 89L432 96L427 101L424 111L419 106L417 99L412 94L414 87Z" fill="#ffd04a26" stroke="#ffd04a88" strokeWidth="1.5" className="india-highlight" />
          <circle cx={homeMapPoint.x} cy={homeMapPoint.y} r="15" className="home-location-glow" />
        </svg>
        <button
          type="button"
          className="map-mascot-pin"
          style={{ left: `${homeMapPoint.x / 6}%`, top: `${homeMapPoint.y / 2.5}%` }}
          aria-label="Vraj Shah — Ahmedabad, India. Click for location details."
          aria-expanded={mapPopupOpen}
          title="Vraj Shah — Ahmedabad, India"
          onClick={() => setMapPopupOpen(value => !value)}
        >
          <span className="map-pin-glow" />
          <YellowHoodieMascot />
        </button>
        <span className="map-pin-label" style={{ left: `${homeMapPoint.x / 6 + 1}%`, top: `${homeMapPoint.y / 2.5 + 9}%` }}>Ahmedabad, India</span>
        {mapPopupOpen && (
          <div className="map-location-popup" style={{ left: `${homeMapPoint.x / 6}%` }} role="status">
            <strong>Vraj Shah</strong><span>Ahmedabad, India</span>
          </div>
        )}
      </div>
      <div className="map-info"><strong>Ahmedabad · India</strong><button className="mini-action" onClick={locate}>Share my location</button></div>
      {distance && <p className="play-muted">You are {distance} from Ahmedabad. {geo}</p>}
      {geo && !distance && <p className="play-muted">{geo}</p>}
    </motion.article>
  );

  const countryCard = (
    <motion.article key="country" className="play-card country-card" whileHover={reducedMotion ? undefined : { y: -4 }}>
      <div className="play-card-head"><span>02 / HOME BASE</span><span className="country-pin" aria-hidden="true">⌖</span></div>
      <div className="country-flag" role="img" aria-label="Flag of India">
        <Image
          className="country-flag-image"
          src="/india-flag.png"
          alt=""
          fill
          sizes="43px"
        />
      </div>
      <p className="country-name">{playground.country}</p>
      <p className="country-city">{playground.city.split(",")[0]}, {playground.state}</p>
      <div className="country-clock"><span>{playground.timeZoneLabel}</span><strong>{clock}</strong></div>
      <p className="country-description">{playground.locationDescription}</p>
    </motion.article>
  );

  const identityCard = (
    <motion.article key="identity" className="play-card identity-card" whileHover={reducedMotion ? undefined : { y: -4 }}>
      <div className="play-card-head"><span>03 / A LITTLE ABOUT ME</span><span className="identity-sparkle">✦</span></div>
      <div className="identity-monogram">
        <Image
          className="identity-photo"
          src="/vraj-img.jpeg"
          alt="Vraj Shah profile photo"
          fill
          sizes="34px"
        />
      </div>
      <h3>{site.name}</h3>
      <p>{site.role}</p>
      <span className="identity-location">{site.location}</span>
      <div className="identity-tags" aria-label="Technologies I explore">
        {playground.technologies.map((technology, index) => (
          <motion.span key={technology} whileHover={reducedMotion ? undefined : { y: -2, scale: 1.04 }}           style={{ animationDelay: `${index * 35}ms` }}>{technology}</motion.span>
        ))}
      </div>
    </motion.article>
  );

  const keyboardCard = (
    <motion.article key="keyboard" className="play-card keyboard-card">
      <div className="play-card-head">
        <span>07 / KEYBOARD</span>
        <label className="sound-mode">
          <span className="visually-hidden">Keyboard sound mode</span>
          <select aria-label="Keyboard sound mode" value={soundMode} onChange={event => {
            if (isSoundMode(event.target.value)) setSoundMode(event.target.value);
          }}>
            {soundModes.map(mode => <option key={mode}>{mode}</option>)}
          </select>
        </label>
      </div>
      <div className="key-row" aria-label="Musical keyboard">
        {musicalKeys.map(key => (
          <motion.button
            type="button"
            className={`keycap ${activeKeys.includes(key) ? "pressed" : ""}`}
            data-sound-exempt="true"
            key={key}
            aria-label={`Play ${key} note`}
            aria-pressed={activeKeys.includes(key)}
            whileTap={reducedMotion ? undefined : { y: 5, scale: 0.97 }}
            onClick={() => pressKey(key)}
          >{key}</motion.button>
        ))}
      </div>
      <div className="keyboard-controls">
        <label className="volume-control">Volume
          <input type="range" min="0" max="1" step="0.01" value={volume} aria-label="Keyboard master volume" onChange={event => setVolume(Number(event.target.value))} />
        </label>
        <button className={`mute-button ${keyboardMuted ? "is-muted" : ""}`} type="button" onClick={() => setKeyboardMuted(value => !value)}>
          {keyboardMuted ? "Unmute keys" : "Mute keys"}
        </button>
      </div>
      <p className="play-muted">Click a key or play Q–P · {keyboardMuted ? "Keyboard muted" : volume === 0 ? "Volume is at zero" : soundMode}</p>
      {audioError && <p className="audio-error" role="status">{audioError}</p>}
    </motion.article>
  );

  const heightPixels = 86 + ((height - 130) / 80) * 62;
  const displayHeight = heightPixels + ((growing || touchGrowth) ? 18 : 0);
  const rulerPosition = 100 - ((height - 130 + ((growing || touchGrowth) ? 10 : 0)) / 80) * 100;
  const heightCard = (
    <motion.article key="height" className="play-card height-card">
      <div className="play-card-head"><span>05 / HEIGHT STUDIO</span><span>JUST FOR FUN</span></div>
      <p className="height-caption">Hover to grow!</p>
      <div className="height-display">
        <div className="height-ruler" aria-hidden="true">
          {[210, 190, 170, 150, 130].map(mark => <span key={mark}>{mark}<i /></span>)}
          <i className="measurement-indicator" style={{ top: `${rulerPosition}%` }} />
        </div>
        <button
          type="button"
          className={`height-figure ${growing || touchGrowth ? "is-growing" : ""}`}
          style={{ height: `${displayHeight}px` }}
          aria-label="Playful height figure. Hover or tap to grow."
          aria-pressed={touchGrowth}
          onPointerEnter={event => { if (event.pointerType === "mouse") setGrowing(true); }}
          onPointerLeave={event => { if (event.pointerType === "mouse") setGrowing(false); }}
          onPointerDown={event => { touchPointer.current = event.pointerType === "touch"; }}
          onClick={event => {
            if (touchPointer.current || event.detail === 0) setTouchGrowth(value => !value);
            touchPointer.current = false;
          }}
        >
          <svg viewBox="0 0 100 200" role="img" aria-label="Animated stick figure">
            <circle cx="50" cy="19" r="15" />
            <path d="M50 35V120M50 57L20 87M50 57L80 87M50 120L25 185M50 120L75 185" />
          </svg>
        </button>
        <span className="height-grow-label">{touchGrowth ? "Tap to shrink" : "Tap the figure"}</span>
      </div>
      <strong className="height-value"><span key={height}>{height}</span> cm</strong>
      <p className="play-muted">{height > 185 ? "Tall! Hello up there." : height < 160 ? "Pocket-sized power." : "A good height for big ideas."} Playful simulator only.</p>
      <div className="height-actions">
        <button aria-label="Increase height" onClick={() => setHeight(value => Math.min(210, value + 1))}>＋</button>
        <button aria-label="Decrease height" onClick={() => setHeight(value => Math.max(130, value - 1))}>−</button>
      </div>
    </motion.article>
  );

  const deskCard = (
    <motion.article
      key="desk"
      className={`play-card desk-card desk-mode-${deskMode.toLowerCase()}`}
      data-desk-mode={deskMode.toLowerCase()}
      whileHover={reducedMotion ? undefined : { y: -3 }}
    >
      <div className="play-card-head"><span>08 / THE DESK</span><span>MY WORKSPACE</span></div>
      <div className="desk-mode-switch" role="group" aria-label="Workspace lighting mode">
        {(["Focus", "Coding", "Chill"] as const).map(mode => (
          <button type="button" key={mode} className={deskMode === mode ? "is-active" : ""} aria-pressed={deskMode === mode} onClick={() => changeDeskMode(mode)}>{mode}</button>
        ))}
      </div>
      <div
        className="desk-scene"
        data-no-snow
        role="group"
        aria-label="Interactive developer desk"
      >
        <div className="desk-lamp" aria-hidden="true"><i /><span /></div>
        <div className="desk-monitor">
          <button
            type="button"
            className="desk-monitor-screen"
            aria-label="Open interactive workspace monitor"
            onClick={() => { setDeskTab(deskMode === "Focus" ? "Terminal" : deskMode === "Chill" ? "About Me" : "Code Editor"); setDeskOpen(true); }}
          >
            <span className="desk-screen-top"><i /><i /><i /><small>{deskMode === "Coding" ? "vraj / workspace" : deskMode === "Focus" ? "FOCUS SESSION" : "a little about me"}</small></span>
            {deskMode === "Coding" ? (
              <span className="desk-screen-code" aria-hidden="true">
                <i><b>def</b> build_ideas():</i><i>  explore(<em>&quot;AI&quot;</em>)</i><i>  return <strong>&quot;useful&quot;</strong></i><i className="desk-terminal"><b>›</b> ready<span className="terminal-cursor" /></i>
              </span>
            ) : deskMode === "Focus" ? (
              <span className="desk-screen-message"><b>FOCUS</b><i>one thoughtful step</i><span className="terminal-cursor" /></span>
            ) : (
              <span className="desk-screen-message desk-chill-message"><b>hello, internet!</b><i>building with curiosity ✦</i></span>
            )}
          </button>
          <span className="desk-monitor-neck" aria-hidden="true" />
          <span className="desk-monitor-foot" aria-hidden="true" />
        </div>
        <span className="desk-plant" aria-hidden="true">✳</span>
        <div className="desk-surface">
          <div className="desk-keyboard" role="group" aria-label="Interactive desk keyboard">
            {musicalKeys.map(key => (
              <button
                type="button"
                data-sound-exempt="true"
                key={key}
                aria-label={`Play ${key} note`}
                aria-pressed={activeKeys.includes(key)}
                className={activeKeys.includes(key) ? "is-pressed" : ""}
                onClick={() => pressKey(key)}
              >{key}</button>
            ))}
          </div>
          <motion.button
            type="button"
            className="desk-mouse"
            aria-label={deskOpen ? "Close workspace monitor" : "Open workspace monitor"}
            title={deskOpen ? "Close monitor" : "Open monitor"}
            whileTap={reducedMotion ? undefined : { scale: 0.9, y: 2 }}
            onClick={() => setDeskOpen(open => !open)}
          ><span /></motion.button>
          <button type="button" className={`desk-cup ${coffeeMessage ? "is-added" : ""}`} onClick={addCoffee} aria-label={`Add a coffee, ${coffee} cups added`}>
            <span className={`desk-steam ${coffeeMessage ? "is-steaming" : ""}`} aria-hidden="true"><i /><i /><i /></span>
            <span className="desk-mug" aria-hidden="true"><i /></span>
            <span className="visually-hidden">Add coffee</span>
          </button>
          <span className="desk-cup-count" aria-hidden="true">{coffee} cups</span>
        </div>
      </div>
      <div className="desk-card-footer"><p>Where ideas turn into experiments.</p><span className="desk-coffee-feedback" role="status">{coffeeMessage}</span></div>

      <dialog
        ref={deskDialog}
        className="desk-dialog"
        aria-labelledby="desk-dialog-title"
        onCancel={() => setDeskOpen(false)}
        onClose={() => setDeskOpen(false)}
      >
        <div className="desk-dialog-head">
          <div><span className="desk-dialog-kicker">VRAJ / WORKSPACE</span><h2 id="desk-dialog-title">A window into my desk.</h2></div>
          <button type="button" className="desk-dialog-close" aria-label="Close monitor dialog" onClick={() => setDeskOpen(false)}>×</button>
        </div>
        <div className="desk-dialog-tabs" role="tablist" aria-label="Monitor views">
          {deskTabs.map(tab => (
            <button type="button" role="tab" id={`desk-tab-${tab.replaceAll(" ", "-")}`} aria-selected={deskTab === tab} aria-controls="desk-tab-panel" key={tab} onClick={() => setDeskTab(tab)}>{tab}</button>
          ))}
        </div>
        <section className="desk-dialog-panel" id="desk-tab-panel" role="tabpanel" aria-labelledby={`desk-tab-${deskTab.replaceAll(" ", "-")}`}>
          {deskTab === "Terminal" && (
            <div className="desk-terminal-panel">
              <div className="desk-terminal-output" aria-live="polite">
                {terminalLines.map((line, index) => <p key={`${index}-${line}`} className={line.startsWith("vraj@") ? "terminal-prompt" : ""}>{line}</p>)}
              </div>
              <form className="desk-command-form" onSubmit={runTerminalCommand}>
                <label htmlFor="desk-command">vraj@workspace:~$</label>
                <input id="desk-command" autoComplete="off" spellCheck={false} value={terminalInput} onChange={event => setTerminalInput(event.target.value)} aria-label="Enter a workspace command" />
                <button type="submit">Run</button>
              </form>
              <small>Available commands: help · about · skills · projects · date · clear</small>
            </div>
          )}
          {deskTab === "Code Editor" && (
            <div className="desk-editor-panel">
              <div className="desk-file-tabs" role="tablist" aria-label="Sample code files">
                {(Object.keys(deskFiles) as DeskFile[]).map(file => (
                  <button type="button" role="tab" aria-selected={deskFile === file} key={file} onClick={() => setDeskFile(file)}>{file}</button>
                ))}
              </div>
              <pre className="desk-code-editor" aria-label={`${deskFile} sample code`}><code>{deskFiles[deskFile].split("\n").map((line, index) => (
                <span className="desk-code-source-line" key={`${deskFile}-${index}`}><i>{index + 1}</i>{line.split(/(#[^\n]*|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:def|return|from|import|async|await|in|True|False|None)\b|\b\d+\b)/g).map((token, tokenIndex) => {
                  const tokenClass = token.startsWith("#") ? "code-comment" : /^["']/.test(token) ? "code-string" : /^(def|return|from|import|async|await|in|True|False|None)$/.test(token) ? "code-keyword" : /^\d+$/.test(token) ? "code-number" : "";
                  return <span className={tokenClass} key={`${tokenIndex}-${token}`}>{token}</span>;
                })}</span>
              ))}</code></pre>
              <p className="desk-editor-note">Small illustrative Python samples · not a live code editor.</p>
            </div>
          )}
          {deskTab === "About Me" && <div className="desk-about-panel"><span className="desk-profile-mark">VS</span><div><h3>{site.name}</h3><p className="desk-profile-role">{site.role} · {site.location}</p><p>{site.intro}</p></div></div>}
          {deskTab === "Tech Stack" && <div className="desk-stack-panel"><h3>Tools I explore</h3><div>{playground.technologies.map(technology => <span key={technology}>{technology}</span>)}</div></div>}
          {deskTab === "Currently Building" && <div className="desk-building-panel"><span className="live-dot">● CURRENTLY EXPLORING</span><h3>{playground.nowBuilding}</h3><p>Curiosity-led experiments, one useful step at a time.</p></div>}
        </section>
      </dialog>
    </motion.article>
  );

  const coffeeCard = (
    <motion.article key="coffee" className="play-card small-play-card coffee-card" whileHover={reducedMotion ? undefined : { y: -4 }}>
      <div className="play-card-head"><span>10 / COFFEE COUNTER</span></div>
      <div className="coffee-count">☕ {coffee}</div>
      <button className="mini-action" onClick={addCoffee}>Add a cup +</button>
    </motion.article>
  );

  const buildingCard = (
    <motion.article key="building" className="play-card small-play-card building-card" whileHover={reducedMotion ? undefined : { y: -4 }}>
      <InteractiveCat />
      <div className="play-card-head"><span>09 / NOW BUILDING</span></div>
      <p className="building-text">{playground.nowBuilding}</p>
      <span className="live-dot">● ALWAYS LEARNING</span>
    </motion.article>
  );

  const cards = [
    mapCard,
    countryCard,
    identityCard,
    heightCard,
    <GenerativeArtMachine key="generative-art" />,
    keyboardCard,
    deskCard,
    buildingCard,
    coffeeCard,
  ];

  return (
    <section id="playground" className="section section-shell playground-section">
      {showIntro && <>
        <div className="section-kicker">05 / A LITTLE PLAY AREA</div>
        <h2>Curiosity, <span className="rainbow-text">in motion.</span></h2>
        <p className="section-lead">Tiny interactive experiments. Nothing too serious — just fun things to poke at.</p>
      </>}
      <div className="playground-grid">{cards}</div>
      <p className="play-muted privacy-note">Visitor location is requested only when you choose “Share my location.” Any displayed distance and route are approximate, calculated in your browser, and not stored.</p>
    </section>
  );
}
