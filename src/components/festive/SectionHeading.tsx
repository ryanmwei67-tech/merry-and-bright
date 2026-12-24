import type { LucideIcon } from "lucide-react";

export function SectionHeading({
  icon: Icon,
  eyebrow,
  title,
  text,
}: {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  text: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.3em] text-gold uppercase">
        <Icon className="size-4" aria-hidden="true" />
        {eyebrow}
      </p>
      <h2 className="mt-4 text-4xl font-semibold text-balance sm:text-5xl">{title}</h2>
      <p className="mt-4 text-base text-pretty text-muted-foreground sm:text-lg">{text}</p>
    </div>
  );
}
