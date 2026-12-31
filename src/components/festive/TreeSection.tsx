import { useSuspenseQuery } from "@tanstack/react-query";
import { Lightbulb, LightbulbOff, Sparkles, TreePine } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ORNAMENT_BG, ORNAMENT_COLORS, ORNAMENT_FILL, ORNAMENT_TEXT, type OrnamentColor } from "@/lib/festive";
import { wishesQueryOptions, type Wish } from "@/lib/wishes";

import { SectionHeading } from "./SectionHeading";

const VIEW_W = 400;
const VIEW_H = 520;

// Garlands of lights: [left x, right x, y, bulbs]
const GARLANDS: ReadonlyArray<readonly [number, number, number, number]> = [
  [170, 230, 132, 4],
  [138, 262, 218, 6],
  [104, 296, 304, 8],
  [66, 334, 398, 10],
];
const SAG = 26;

const BULBS = GARLANDS.flatMap(([x0, x1, y, count], g) =>
  Array.from({ length: count }, (_, i) => {
    const t = (i + 0.5) / count;
    return {
      key: `${g}-${i}`,
      x: x0 + (x1 - x0) * t,
      y: y + 2 * (1 - t) * t * SAG * 2,
      color: ORNAMENT_COLORS[(i + g) % ORNAMENT_COLORS.length] ?? ("gold" as OrnamentColor),
      delay: ((i * 7 + g * 3) % 9) * 0.2,
    };
  }),
);

// Where ornaments hang, in tree coordinates.
const SLOTS: ReadonlyArray<readonly [number, number]> = [
  [200, 268], [152, 190], [250, 286], [186, 108], [118, 362], [226, 176],
  [288, 366], [150, 280], [204, 358], [216, 138], [164, 372], [244, 372],
];
const DECOR_COLORS: readonly OrnamentColor[] = ["red", "gold", "white", "gold", "red", "white"];

const SPARKLES: ReadonlyArray<readonly [number, number, number]> = [
  [8, 22, 0], [88, 30, 0.6], [16, 62, 1.1], [84, 68, 0.3], [50, 2, 0.9],
];

function Ornament({ color, lit, index, wish }: { color: OrnamentColor; lit: boolean; index: number; wish?: Wish }) {
  const ball = (
    <span
      className={`block size-full rounded-full ${ORNAMENT_BG[color]} ${ORNAMENT_TEXT[color]} transition-[box-shadow,opacity] duration-700 ${
        lit ? "animate-sparkle" : "opacity-80"
      }`}
      style={{
        backgroundImage: "radial-gradient(circle at 32% 28%, oklch(1 0 0 / 75%), transparent 46%)",
        boxShadow: lit
          ? `0 0 ${wish ? 22 : 12}px ${wish ? 5 : 2}px currentColor`
          : "inset 0 -3px 6px oklch(0 0 0 / 35%)",
        animationDelay: `${(index % 6) * 0.25}s`,
      }}
    />
  );
  if (!wish) return <span aria-hidden="true" className="block size-full">{ball}</span>;
  return (
    <Popover>
      <PopoverTrigger
        aria-label={`Read a wish${wish.author ? ` from ${wish.author}` : ""}`}
        className="block size-full cursor-pointer rounded-full ring-2 ring-snow/50 transition-transform hover:scale-125 focus-visible:ring-4 focus-visible:ring-ring focus-visible:outline-hidden"
      >
        {ball}
      </PopoverTrigger>
      <PopoverContent className="w-64 rounded-2xl border-gold/30 bg-popover/95 text-center backdrop-blur-md">
        <p className="font-display text-xl leading-snug">&ldquo;{wish.message}&rdquo;</p>
        <p className="mt-2 text-xs tracking-widest text-gold uppercase">{wish.author || "A kind stranger"}</p>
      </PopoverContent>
    </Popover>
  );
}

export function TreeSection() {
  const [lit, setLit] = useState(false);
  const { data } = useSuspenseQuery(wishesQueryOptions);
  const wishes = data.wishes;
  const toggle = () => setLit((v) => !v);

  return (
    <section id="tree" className="relative px-5 py-20 sm:py-28">
      <SectionHeading
        icon={TreePine}
        eyebrow="The tree"
        title="Bring the tree to life"
        text="Tap the tree or the button to switch on the lights. The ornaments with a bright ring hold wishes from the wall. Tap one to read it."
      />

      <div className="relative mx-auto mt-10 w-full max-w-md">
        <div
          aria-hidden="true"
          className={`absolute inset-x-6 top-10 bottom-16 rounded-full bg-gold/25 blur-3xl transition-opacity duration-1000 ${
            lit ? "animate-glow opacity-100" : "opacity-0"
          }`}
        />
        {lit &&
          SPARKLES.map(([left, top, delay]) => (
            <Sparkles
              key={`${left}-${top}`}
              aria-hidden="true"
              className="pointer-events-none absolute size-6 animate-twinkle text-gold-soft"
              style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${delay}s` }}
            />
          ))}

        <div className="relative" style={{ aspectRatio: `${VIEW_W} / ${VIEW_H}` }}>
          <button
            type="button"
            onClick={toggle}
            aria-pressed={lit}
            aria-label={lit ? "Christmas tree, lights on. Tap to turn the lights off" : "Christmas tree, lights off. Tap to turn the lights on"}
            data-testid="tree"
            className="absolute inset-0 cursor-pointer rounded-3xl transition-transform duration-500 hover:scale-[1.015] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden active:scale-[0.99]"
          >
            <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="size-full overflow-visible" aria-hidden="true">
              <defs>
                <linearGradient id="tree-tier" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="var(--pine)" />
                  <stop offset="1" stopColor="var(--pine-deep)" />
                </linearGradient>
              </defs>
              <ellipse cx="200" cy="492" rx="170" ry="20" className="fill-snow/15" />
              <ellipse cx="200" cy="494" rx="110" ry="11" className="fill-snow/25" />
              <rect x="180" y="436" width="40" height="56" rx="6" className="fill-bark" />
              <path d="M200 250 L364 438 Q200 474 36 438 Z" fill="url(#tree-tier)" />
              <path d="M200 168 L322 340 Q200 370 78 340 Z" fill="url(#tree-tier)" />
              <path d="M200 98 L282 250 Q200 276 118 250 Z" fill="url(#tree-tier)" />
              <path d="M200 46 L250 160 Q200 180 150 160 Z" fill="url(#tree-tier)" />
              {/* snow on the branches */}
              <path d="M36 438 Q200 474 364 438 Q200 452 36 438 Z" className="fill-snow/30" />
              <path d="M78 340 Q200 370 322 340 Q200 350 78 340 Z" className="fill-snow/30" />
              <path d="M118 250 Q200 276 282 250 Q200 258 118 250 Z" className="fill-snow/30" />
              <path d="M150 160 Q200 180 250 160 Q200 166 150 160 Z" className="fill-snow/30" />

              {GARLANDS.map(([x0, x1, y]) => (
                <path
                  key={y}
                  d={`M${x0} ${y} Q200 ${y + SAG * 2} ${x1} ${y}`}
                  fill="none"
                  className="stroke-night-deep/60"
                  strokeWidth="1.5"
                />
              ))}
              {BULBS.map((b) => (
                <g
                  key={b.key}
                  className={`${ORNAMENT_FILL[b.color]} transition-opacity duration-700 ${lit ? "animate-bulb" : "opacity-25"}`}
                  style={{ animationDelay: `${b.delay}s` }}
                >
                  {lit && <circle cx={b.x} cy={b.y} r="15" opacity="0.28" />}
                  {lit && <circle cx={b.x} cy={b.y} r="10" opacity="0.4" />}
                  <circle cx={b.x} cy={b.y} r={lit ? 6.5 : 5} />
                  {lit && <circle cx={b.x} cy={b.y} r="2.6" className="fill-snow" opacity="0.85" />}
                </g>
              ))}

              <g
                className={`origin-center transition-opacity duration-700 [transform-box:fill-box] ${lit ? "animate-sparkle" : "opacity-60"}`}
              >
                {lit && <circle cx="200" cy="40" r="34" className="fill-gold/25" />}
                <path
                  d="M200 8 L209.4 29.1 L232.3 31.5 L215.2 46.9 L220 69.5 L200 58 L180 69.5 L184.8 46.9 L167.7 31.5 L190.6 29.1 Z"
                  className="fill-gold"
                />
              </g>
            </svg>
          </button>

          {SLOTS.map(([x, y], i) => {
            const wish = wishes[i];
            const color = wish ? wish.color : (DECOR_COLORS[i % DECOR_COLORS.length] ?? "gold");
            return (
              <span
                key={wish ? wish.id : `decor-${i}`}
                className={`absolute -translate-x-1/2 -translate-y-1/2 ${wish ? "z-10 aspect-square w-[8%] animate-pop" : "pointer-events-none aspect-square w-[6%]"}`}
                style={{ left: `${(x / VIEW_W) * 100}%`, top: `${(y / VIEW_H) * 100}%` }}
              >
                <Ornament color={color} lit={lit} index={i} {...(wish ? { wish } : {})} />
              </span>
            );
          })}
        </div>

        <div className="relative mt-6 flex justify-center">
          <Button type="button" variant={lit ? "glass" : "gold"} size="xl" onClick={toggle} aria-pressed={lit}>
            {lit ? <LightbulbOff /> : <Lightbulb />}
            {lit ? "Dim The Lights" : "Light Up The Tree"}
          </Button>
        </div>
      </div>
    </section>
  );
}
