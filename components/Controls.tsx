"use client";
import { useSound } from "./SoundProvider";
import { useTheme } from "./ThemeProvider";
export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const { play } = useSound();
  const nextTheme = theme === "dark" ? "light" : "dark";
  return (
    <button
      className="icon-button"
      type="button"
      aria-label={`Switch to ${nextTheme} theme`}
      title={`Switch to ${nextTheme} theme`}
      onClick={() => { toggle(); play("click"); }}
    >
      {theme === "dark" ? "☀" : "☾"}
    </button>
  );
}

export function SoundToggle() {
  const { enabled, toggle } = useSound();
  const label = enabled ? "Disable sounds" : "Enable sounds";
  return (
    <button className="text-button sound-toggle" type="button" aria-label={label} title={label} onClick={toggle}>
      <span className="sound-toggle-label">{label}</span>
      <span className="sound-toggle-icon" aria-hidden="true">{enabled ? "♫" : "♪"}</span>
    </button>
  );
}
