import { Heart, Snowflake } from "lucide-react";

import { ShareButton } from "./ShareButton";

export function Footer() {
  return (
    <footer className="relative border-t border-border px-5 py-14 text-center">
      <Snowflake className="mx-auto size-7 animate-float-slow text-gold" aria-hidden="true" />
      <p className="mt-5 font-script text-5xl text-gold-soft sm:text-6xl">Merry Christmas</p>
      <div className="mt-7 flex justify-center">
        <ShareButton size="lg" className="rounded-full" />
      </div>
      <p className="mx-auto mt-8 max-w-xl text-sm text-pretty text-muted-foreground">
        <Heart className="mr-2 inline size-4 fill-primary align-[-2px] text-primary" aria-hidden="true" />
        Made with love for Christmas 2026 And A Happy New Year 2027.
      </p>
      <p className="mt-2 text-sm text-gold-soft">by Ryan Mwei &amp; Bravin Mwei.</p>
    </footer>
  );
}
