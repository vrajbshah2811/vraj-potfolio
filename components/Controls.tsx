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
  return <button className="text-button" type="button" onClick={toggle}>{enabled ? "Disable sounds" : "Enable sounds"}</button>;
}
