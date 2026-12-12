import { useRef, useState } from "react";
import { Sun, Moon } from "lucide-react";
import { getTheme, switchTheme } from "../lib/theme";

export default function ThemeToggle({ className = "" }) {
  const [theme, setTheme] = useState(getTheme);
  const busy = useRef(false);
  const isDark = theme === "dark";

  function toggle(e) {
    if (busy.current) return;
    busy.current = true;
    setTimeout(() => (busy.current = false), 950);

    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    switchTheme(isDark ? "light" : "dark", x, y, setTheme);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className={`press group relative w-8 h-8 rounded-full flex items-center justify-center text-muted hover:text-ink hover:bg-canvas ${className}`}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Light mode" : "Dark mode"}
    >
      <Sun
        className={`absolute w-4 h-4 transition-all duration-500 ease-spring ${
          isDark ? "opacity-100 rotate-0 scale-100 text-amber-400" : "opacity-0 -rotate-90 scale-50"
        } group-hover:rotate-45`}
      />
      <Moon
        className={`absolute w-4 h-4 transition-all duration-500 ease-spring ${
          isDark ? "opacity-0 rotate-90 scale-50" : "opacity-100 rotate-0 scale-100"
        } group-hover:-rotate-12`}
      />
    </button>
  );
}
