import { Star } from "lucide-react";

import { MusicToggle } from "./MusicToggle";

const LINKS = [
  { href: "#countdown", label: "Countdown" },
  { href: "#tree", label: "Tree" },
  { href: "#cards", label: "Cards" },
  { href: "#wishes", label: "Wishes" },
] as const;

export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-30 px-3 pt-3 sm:px-6">
      <div className="glass mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-full py-2 pr-2 pl-4 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <a href="#top" className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-gold text-gold-foreground shadow-gold">
            <Star className="size-4 fill-current" aria-hidden="true" />
          </span>
          <span className="truncate font-display text-xl font-semibold tracking-wide">Merry &amp; Bright</span>
        </a>
        <nav aria-label="Sections" className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex justify-end">
          <MusicToggle />
        </div>
      </div>
    </header>
  );
}
