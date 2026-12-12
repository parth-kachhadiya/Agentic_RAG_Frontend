import { flushSync } from "react-dom";

const KEY = "octra_theme";

export function getTheme() {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function applyTheme(theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* storage unavailable: theme still applies for this visit */
  }
}

/** Concentric rings that trail the wave front, like ripples on a pond. */
function spawnRings(x, y, radius) {
  const rings = [
    { delay: 0, duration: 900, opacity: 0.9 },
    { delay: 160, duration: 1100, opacity: 0.6 },
    { delay: 320, duration: 1300, opacity: 0.35 },
  ];
  for (const r of rings) {
    const el = document.createElement("span");
    el.className = "theme-ring";
    el.setAttribute("aria-hidden", "true");
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.width = el.style.height = `${radius * 2}px`;
    document.body.appendChild(el);
    el
      .animate(
        [
          { transform: "translate(-50%, -50%) scale(0)", opacity: r.opacity },
          { transform: "translate(-50%, -50%) scale(1)", opacity: 0 },
        ],
        { duration: r.duration, delay: r.delay, easing: "cubic-bezier(0.45, 0, 0.2, 1)", fill: "both" }
      )
      .finished.finally(() => el.remove());
  }
}

/**
 * Switches theme with a circular "stone in a pond" reveal that starts at (x, y)
 * and spreads until it covers the whole page. Falls back to an instant switch
 * where the View Transitions API is missing or the user prefers reduced motion.
 * onCommit(next) runs synchronously inside the transition so React state matches.
 */
export function switchTheme(next, x, y, onCommit) {
  const update = () => {
    flushSync(() => onCommit?.(next));
    applyTheme(next);
  };

  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduce) {
    update();
    return;
  }

  const w = window.innerWidth;
  const h = window.innerHeight;
  const radius = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));

  const transition = document.startViewTransition(() => {
    update();
    spawnRings(x, y, radius);
  });

  transition.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 900,
          easing: "cubic-bezier(0.45, 0, 0.2, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    })
    .catch(() => {});
}
