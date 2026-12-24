import { CalendarHeart, Gift, PartyPopper, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { CHRISTMAS_2026, NEW_YEAR_2027, getTimeLeft, type TimeLeft } from "@/lib/countdown";
import { celebrate } from "@/lib/festive";

import { SectionHeading } from "./SectionHeading";

const UNITS = ["days", "hours", "minutes", "seconds"] as const;

function CountdownCard({
  icon: Icon,
  title,
  date,
  doneText,
  left,
  accent,
  testId,
}: {
  icon: LucideIcon;
  title: string;
  date: string;
  doneText: string;
  left: TimeLeft | null;
  accent: "ember" | "gold";
  testId: string;
}) {
  return (
    <article className="glass rounded-3xl p-6 sm:p-8" data-testid={testId}>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
        <span
          className={`grid size-12 shrink-0 place-items-center rounded-2xl ${
            accent === "ember" ? "bg-ember text-primary-foreground shadow-ember" : "bg-gold text-gold-foreground shadow-gold"
          }`}
        >
          <Icon className="size-6" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3 className="truncate text-2xl font-semibold sm:text-3xl">{title}</h3>
          <p className="text-sm text-muted-foreground">{date}</p>
        </div>
      </div>
      {left?.done ? (
        <p className="mt-6 animate-pop rounded-2xl border border-gold/40 bg-gold/10 px-4 py-7 text-center font-display text-3xl font-semibold text-gold-soft">
          {doneText}
        </p>
      ) : (
        <div
          className="mt-6 grid grid-cols-4 gap-2 sm:gap-3"
          role="timer"
          aria-label={
            left
              ? `${left.days} days, ${left.hours} hours, ${left.minutes} minutes until ${title}`
              : `Time until ${title}`
          }
        >
          {UNITS.map((unit) => (
            <div
              key={unit}
              className="rounded-2xl border border-border bg-night-deep/60 px-1 py-4 text-center sm:py-5"
            >
              <div
                className="font-display text-4xl leading-none font-semibold text-foreground lining-nums tabular-nums sm:text-5xl"
                data-unit={unit}
              >
                {left ? String(left[unit]).padStart(2, "0") : "--"}
              </div>
              <div className="mt-2 text-[0.65rem] tracking-[0.18em] text-muted-foreground uppercase sm:text-xs">
                {unit}
              </div>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}

export function Countdown() {
  // The clock only exists in the browser, so the first render shows placeholders.
  const [now, setNow] = useState<Date | null>(null);
  const wasDone = useRef<{ christmas: boolean; newYear: boolean } | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const christmas = now ? getTimeLeft(CHRISTMAS_2026, now) : null;
  const newYear = now ? getTimeLeft(NEW_YEAR_2027, now) : null;

  useEffect(() => {
    if (!christmas || !newYear) return;
    const prev = wasDone.current;
    if (prev) {
      if (!prev.christmas && christmas.done) {
        celebrate();
        toast("It is Christmas!", { description: "Merry Christmas to you and yours." });
      }
      if (!prev.newYear && newYear.done) {
        celebrate();
        toast("Happy New Year 2027!", { description: "The countdown is over. Welcome to the new year." });
      }
    }
    wasDone.current = { christmas: christmas.done, newYear: newYear.done };
  }, [christmas, newYear]);

  return (
    <section id="countdown" className="relative px-5 py-20 sm:py-28">
      <SectionHeading
        icon={CalendarHeart}
        eyebrow="The countdown"
        title="Every second, a little closer"
        text="Counting down in your own local time to Christmas morning and the first moment of the new year."
      />
      <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-2">
        <CountdownCard
          icon={Gift}
          title="Christmas"
          date="December 25, 2026"
          doneText="It is Christmas! Merry Christmas!"
          left={christmas}
          accent="ember"
          testId="countdown-christmas"
        />
        <CountdownCard
          icon={PartyPopper}
          title="New Year"
          date="January 1, 2027"
          doneText="Happy New Year 2027!"
          left={newYear}
          accent="gold"
          testId="countdown-new-year"
        />
      </div>
    </section>
  );
}
