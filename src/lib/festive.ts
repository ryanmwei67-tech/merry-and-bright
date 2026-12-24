/** Seeded pseudo-random generator: same sequence on the server and in the browser. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Reads a design token from src/styles.css so canvas drawing shares the page palette. */
export function readToken(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const CELEBRATE_EVENT = "festive:celebrate";

/** Starts the fireworks and confetti overlay. */
export function celebrate(): void {
  window.dispatchEvent(new CustomEvent(CELEBRATE_EVENT));
}

export function onCelebrate(handler: () => void): () => void {
  window.addEventListener(CELEBRATE_EVENT, handler);
  return () => window.removeEventListener(CELEBRATE_EVENT, handler);
}

export type OrnamentColor = "red" | "gold" | "white" | "green";

export const ORNAMENT_COLORS: readonly OrnamentColor[] = ["red", "gold", "white", "green"];

export const ORNAMENT_LABEL: Record<OrnamentColor, string> = {
  red: "Red",
  gold: "Gold",
  white: "White",
  green: "Green",
};

/** Static class strings so Tailwind sees every one of them. */
export const ORNAMENT_BG: Record<OrnamentColor, string> = {
  red: "bg-primary",
  gold: "bg-gold",
  white: "bg-snow",
  green: "bg-pine-bright",
};

export const ORNAMENT_TEXT: Record<OrnamentColor, string> = {
  red: "text-primary",
  gold: "text-gold",
  white: "text-snow",
  green: "text-pine-bright",
};

export const ORNAMENT_FILL: Record<OrnamentColor, string> = {
  red: "fill-primary",
  gold: "fill-gold",
  white: "fill-snow",
  green: "fill-pine-bright",
};

export function isOrnamentColor(value: string): value is OrnamentColor {
  return (ORNAMENT_COLORS as readonly string[]).includes(value);
}
