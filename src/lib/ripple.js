/**
 * Spawns a soft ripple at the pointer position inside the clicked element.
 * Usage: <button className="ripple-host ..." onPointerDown={ripple}>
 * The ripple takes the element's text color (currentColor).
 */
export function ripple(e) {
  const host = e.currentTarget;
  if (!host || host.disabled) return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  const rect = host.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 2;
  const span = document.createElement("span");
  span.className = "ripple";
  span.style.width = span.style.height = `${size}px`;
  span.style.left = `${e.clientX - rect.left - size / 2}px`;
  span.style.top = `${e.clientY - rect.top - size / 2}px`;
  span.addEventListener("animationend", () => span.remove());
  host.appendChild(span);
}
