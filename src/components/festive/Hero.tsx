import { Gift, PartyPopper } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { celebrate, ORNAMENT_BG, ORNAMENT_COLORS, ORNAMENT_TEXT } from "@/lib/festive";

import { ShareButton } from "./ShareButton";

const BULBS = Array.from({ length: 17 }, (_, i) => i);

function LightString() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-20 h-24 overflow-x-clip sm:top-24">
      <svg viewBox="0 0 1600 64" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-16 w-full text-snow/30">
        <path
          d={`M0 6 ${Array.from({ length: 8 }, (_, i) => `Q${i * 200 + 100} 60 ${(i + 1) * 200} 6`).join(" ")}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {BULBS.map((i) => {
        const color = ORNAMENT_COLORS[i % ORNAMENT_COLORS.length] ?? "gold";
        return (
          <span
            key={i}
            className={`absolute -translate-x-1/2 ${ORNAMENT_TEXT[color]} ${i % 2 === 1 ? "hidden sm:block" : ""}`}
            style={{ left: `${(i / 16) * 100}%`, top: i % 2 === 0 ? "4px" : "31px" }}
          >
            <span
              className={`block h-3.5 w-2.5 animate-bulb rounded-full ${ORNAMENT_BG[color]}`}
              style={{ boxShadow: "0 0 14px 3px currentColor", animationDelay: `${(i % 5) * 0.35}s` }}
            />
          </span>
        );
      })}
    </div>
  );
}

export function Hero() {
  const newYear = () => {
    celebrate();
    toast("Happy New Year 2027!", { description: "Here is to a bright and joyful year ahead." });
  };

  return (
    <section id="top" className="relative flex min-h-svh items-center justify-center px-5 pt-40 pb-20 text-center">
      <LightString />
      <div className="relative mx-auto max-w-4xl">
        <p className="animate-rise text-xs font-semibold tracking-[0.35em] text-gold uppercase sm:text-sm">
          Season&rsquo;s greetings &middot; 2026
        </p>
        <h1 className="mt-6">
          <span className="block font-script text-[clamp(4rem,17vw,10.5rem)] leading-[1.05]">
            <span
              className="inline-block animate-rise px-3 pb-4"
              style={{ animationDelay: "0.15s" }}
            >
              <span className="text-gold-gradient inline-block animate-shimmer px-2 pb-3 drop-shadow-[0_0_30px_color-mix(in_oklab,var(--gold)_45%,transparent)]">
                Merry Christmas
              </span>
            </span>
          </span>
          <span
            className="mt-1 block animate-rise text-[clamp(1.75rem,6vw,3.75rem)] leading-tight font-medium tracking-wide"
            style={{ animationDelay: "0.55s" }}
          >
            <span className="text-primary">&amp;</span> Happy New Year{" "}
            <span className="font-semibold text-gold">2027</span>
          </span>
        </h1>
        <p
          className="mx-auto mt-7 max-w-xl animate-rise text-base text-pretty text-muted-foreground sm:text-lg"
          style={{ animationDelay: "0.8s" }}
        >
          Light the tree, count down the last days of the year, send a card to someone you love, and
          hang a wish for the season.
        </p>
        <div
          className="mt-10 flex animate-rise flex-col items-center justify-center gap-3 sm:flex-row"
          style={{ animationDelay: "1s" }}
        >
          <Button type="button" variant="ember" size="xl" onClick={newYear}>
            <PartyPopper />
            Happy New Year
          </Button>
          <Button asChild variant="gold" size="xl">
            <a href="#cards">
              <Gift />
              Make a Card
            </a>
          </Button>
          <ShareButton />
        </div>
      </div>
    </section>
  );
}
