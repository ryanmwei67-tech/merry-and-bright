import { Download, Gift, MailOpen, Wand2 } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { deliverFile } from "@/lib/download";
import { CARD_HEIGHT, CARD_MESSAGES, CARD_WIDTH, canvasToPng, drawGreetingCard } from "@/lib/greeting-card";

import { SectionHeading } from "./SectionHeading";

const NAME_MAX = 30;
const fieldClass =
  "h-12 rounded-xl border-input bg-night-deep/50 px-4 text-base placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-ring md:text-base";

export function CardGenerator() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [messageId, setMessageId] = useState(CARD_MESSAGES[0]?.id ?? "");
  const [generated, setGenerated] = useState(false);
  const [busy, setBusy] = useState(false);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [errors, setErrors] = useState<{ from?: string; to?: string }>({});
  const run = useRef(0);

  const message = CARD_MESSAGES.find((m) => m.id === messageId) ?? CARD_MESSAGES[0];

  const render = async (): Promise<boolean> => {
    const canvas = canvasRef.current;
    if (!canvas || !message) return false;
    const id = ++run.current;
    setBusy(true);
    try {
      await drawGreetingCard(canvas, { from: from.trim(), to: to.trim(), message: message.text });
      const png = await canvasToPng(canvas);
      if (id === run.current) setBlob(png);
      return true;
    } catch {
      if (id === run.current) toast.error("The card could not be created. Please try again.");
      return false;
    } finally {
      if (id === run.current) setBusy(false);
    }
  };

  // Once a card exists, keep it in step with the form.
  useEffect(() => {
    if (!generated || !from.trim() || !to.trim()) return;
    const id = window.setTimeout(() => void render(), 250);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to, messageId]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: { from?: string; to?: string } = {};
    if (!from.trim()) next.from = "Add your name so they know who it is from.";
    if (!to.trim()) next.to = "Add your friend's name.";
    setErrors(next);
    if (next.from || next.to) return;
    if (await render()) {
      setGenerated(true);
      toast.success("Your card is ready.");
    }
  };

  const download = () => {
    if (!blob) return;
    const slug = to.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "you";
    void deliverFile(blob, `christmas-card-for-${slug}.png`);
  };

  return (
    <section id="cards" className="relative px-5 py-20 sm:py-28">
      <SectionHeading
        icon={Gift}
        eyebrow="Greeting cards"
        title="Send a card made with care"
        text="Add two names, choose the words, and download a card ready to share in any chat."
      />

      <div className="mx-auto mt-12 grid max-w-5xl items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
        <form onSubmit={submit} noValidate className="glass rounded-3xl p-6 sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="card-from">Your Name</Label>
              <Input
                id="card-from"
                value={from}
                maxLength={NAME_MAX}
                onChange={(e) => setFrom(e.target.value)}
                placeholder="e.g. Ryan"
                autoComplete="given-name"
                aria-invalid={errors.from ? true : undefined}
                aria-describedby={errors.from ? "card-from-error" : undefined}
                className={fieldClass}
              />
              {errors.from && (
                <p id="card-from-error" className="text-sm text-destructive">
                  {errors.from}
                </p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="card-to">Friend&rsquo;s Name</Label>
              <Input
                id="card-to"
                value={to}
                maxLength={NAME_MAX}
                onChange={(e) => setTo(e.target.value)}
                placeholder="e.g. Amina"
                autoComplete="off"
                aria-invalid={errors.to ? true : undefined}
                aria-describedby={errors.to ? "card-to-error" : undefined}
                className={fieldClass}
              />
              {errors.to && (
                <p id="card-to-error" className="text-sm text-destructive">
                  {errors.to}
                </p>
              )}
            </div>
          </div>

          <div className="mt-5 grid gap-2">
            <Label htmlFor="card-message">Message</Label>
            <Select value={messageId} onValueChange={setMessageId}>
              <SelectTrigger id="card-message" className={fieldClass}>
                <SelectValue placeholder="Choose a message" />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-border">
                {CARD_MESSAGES.map((m) => (
                  <SelectItem key={m.id} value={m.id} className="rounded-lg py-2.5 text-base">
                    {m.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {message && (
              <p className="mt-2 rounded-2xl border border-border bg-night-deep/40 p-4 font-display text-xl leading-relaxed text-pretty text-foreground/90 italic">
                &ldquo;{message.text}&rdquo;
              </p>
            )}
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Button type="submit" variant="ember" size="xl" disabled={busy}>
              <Wand2 />
              {generated ? "Update Card" : "Generate Card"}
            </Button>
            {generated && (
              <Button type="button" variant="gold" size="xl" onClick={download} disabled={!blob || busy}>
                <Download />
                Download Card
              </Button>
            )}
          </div>
        </form>

        <div className="glass relative overflow-hidden rounded-3xl p-3">
          <div className="relative overflow-hidden rounded-2xl" style={{ aspectRatio: `${CARD_WIDTH} / ${CARD_HEIGHT}` }}>
            <canvas
              ref={canvasRef}
              width={CARD_WIDTH}
              height={CARD_HEIGHT}
              role="img"
              aria-label={generated ? `Greeting card for ${to.trim()} from ${from.trim()}` : "Greeting card preview"}
              data-testid="card-canvas"
              className={`size-full transition-opacity duration-700 ${generated ? "opacity-100" : "opacity-0"}`}
            />
            {!generated && (
              <div className="absolute inset-0 grid place-items-center rounded-2xl border border-dashed border-gold/40 bg-night-deep/50 p-8 text-center">
                <div>
                  <MailOpen className="mx-auto size-10 text-gold" aria-hidden="true" />
                  <p className="mt-4 font-display text-2xl">Your card will appear here</p>
                  <p className="mt-2 text-sm text-muted-foreground">Fill in the names and press Generate Card.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
