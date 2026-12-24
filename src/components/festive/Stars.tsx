import { seededRandom } from "@/lib/festive";

const rand = seededRandom(1225);
const STARS = Array.from({ length: 90 }, (_, i) => ({
  id: i,
  left: (rand() * 100).toFixed(2),
  top: (rand() * 100).toFixed(2),
  size: (1 + rand() * 2.2).toFixed(1),
  delay: (rand() * 4).toFixed(2),
  duration: (2.4 + rand() * 3).toFixed(2),
  gold: rand() > 0.75,
}));

/** Twinkling night sky behind everything. */
export function Stars() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute -top-40 left-1/2 h-[520px] w-[820px] max-w-[160vw] -translate-x-1/2 rounded-full bg-gold/10 blur-3xl" />
      <div className="absolute top-1/3 -left-40 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute right-[-10rem] bottom-0 h-96 w-96 rounded-full bg-pine/15 blur-3xl" />
      {STARS.map((s) => (
        <span
          key={s.id}
          className={`absolute animate-twinkle rounded-full ${s.gold ? "bg-gold-soft" : "bg-snow"}`}
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
