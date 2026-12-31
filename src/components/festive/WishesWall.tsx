import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { ChevronDown, Send, Sparkles, Star } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ORNAMENT_BG, ORNAMENT_COLORS, ORNAMENT_LABEL, ORNAMENT_TEXT, type OrnamentColor } from "@/lib/festive";
import { AUTHOR_MAX, WISH_MAX, addWish, wishInputSchema, wishesQueryOptions } from "@/lib/wishes";

import { SectionHeading } from "./SectionHeading";

const PAGE = 9;
const fieldClass =
  "rounded-xl border-input bg-night-deep/50 px-4 text-base placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-ring md:text-base";

export function WishesWall() {
  const queryClient = useQueryClient();
  const { data } = useSuspenseQuery(wishesQueryOptions);
  const { wishes, available } = data;
  const [message, setMessage] = useState("");
  const [author, setAuthor] = useState("");
  const [color, setColor] = useState<OrnamentColor>("gold");
  const [error, setError] = useState<string | null>(null);
  const [shown, setShown] = useState(PAGE);

  const mutation = useMutation({
    mutationFn: addWish,
    onSuccess: async () => {
      setMessage("");
      setError(null);
      await queryClient.invalidateQueries({ queryKey: wishesQueryOptions.queryKey });
      toast.success("Your wish is glowing on the tree.");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Your wish could not be saved."),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = wishInputSchema.safeParse({ message, author, color });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your wish.");
      return;
    }
    setError(null);
    mutation.mutate(parsed.data);
  };

  const visible = wishes.slice(0, shown);

  return (
    <section id="wishes" className="relative px-5 py-20 sm:py-28">
      <SectionHeading
        icon={Sparkles}
        eyebrow="Wishes wall"
        title="Hang a wish for the season"
        text="Write a wish and it becomes a glowing ornament, on the tree and here on the wall, for everyone who visits."
      />

      {available && (
      <form onSubmit={submit} noValidate className="glass mx-auto mt-12 max-w-3xl rounded-3xl p-6 sm:p-8">
        <div className="grid gap-2">
          <div className="flex items-baseline justify-between gap-3">
            <Label htmlFor="wish-message">Your wish</Label>
            <span className="text-xs text-muted-foreground tabular-nums">
              {message.length}/{WISH_MAX}
            </span>
          </div>
          <Textarea
            id="wish-message"
            value={message}
            maxLength={WISH_MAX}
            rows={3}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="I wish for..."
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "wish-error" : undefined}
            className={`${fieldClass} resize-none py-3`}
          />
          {error && (
            <p id="wish-error" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <div className="grid gap-2">
            <Label htmlFor="wish-author">Your name (optional)</Label>
            <Input
              id="wish-author"
              value={author}
              maxLength={AUTHOR_MAX}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="e.g. Ryan"
              className={`${fieldClass} h-12`}
            />
          </div>
          <div className="grid gap-2">
            <span id="wish-color-label" className="text-sm leading-none font-medium">
              Ornament color
            </span>
            <div role="radiogroup" aria-labelledby="wish-color-label" className="flex h-12 items-center gap-3">
              {ORNAMENT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={color === c}
                  aria-label={ORNAMENT_LABEL[c]}
                  onClick={() => setColor(c)}
                  className={`size-9 cursor-pointer rounded-full ${ORNAMENT_BG[c]} ${ORNAMENT_TEXT[c]} transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-night focus-visible:outline-hidden ${
                    color === c ? "scale-110 ring-2 ring-snow ring-offset-2 ring-offset-night" : "opacity-70"
                  }`}
                  style={color === c ? { boxShadow: "0 0 18px 2px currentColor" } : undefined}
                />
              ))}
            </div>
          </div>
        </div>

        <Button type="submit" variant="ember" size="xl" disabled={mutation.isPending} className="mt-7 w-full sm:w-auto">
          <Send />
          {mutation.isPending ? "Hanging your wish..." : "Hang My Wish"}
        </Button>
      </form>
      )}

      {!available ? (
        <div role="status" className="glass mx-auto mt-12 max-w-xl rounded-3xl p-8 text-center">
          <p className="font-display text-2xl">The wishes wall is resting for now</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Wishes can&apos;t be loaded or added at the moment. Please check back soon.
          </p>
        </div>
      ) : wishes.length === 0 ? (
        <p className="mx-auto mt-12 max-w-md text-center text-muted-foreground">
          The wall is waiting for its first wish. Yours could be the one.
        </p>
      ) : (
        <ul className="mx-auto mt-12 grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-3" data-testid="wish-list">
          {visible.map((w) => (
            <li key={w.id} className="glass group relative animate-pop rounded-3xl p-6 pt-9 transition-transform duration-300 hover:-translate-y-1">
              <span
                aria-hidden="true"
                className={`absolute -top-4 left-6 grid size-9 place-items-center rounded-full ${ORNAMENT_BG[w.color]} ${ORNAMENT_TEXT[w.color]} animate-glow`}
                style={{
                  boxShadow: "0 0 22px 3px currentColor",
                  backgroundImage: "radial-gradient(circle at 32% 28%, oklch(1 0 0 / 70%), transparent 48%)",
                }}
              >
                <Star className="size-4 fill-night-deep/40 text-night-deep/60" />
              </span>
              <p className="font-display text-2xl leading-snug text-pretty wrap-anywhere">&ldquo;{w.message}&rdquo;</p>
              <p className="mt-4 truncate text-xs font-semibold tracking-[0.2em] text-gold uppercase">
                {w.author || "A kind stranger"}
              </p>
            </li>
          ))}
        </ul>
      )}

      {wishes.length > shown && (
        <div className="mt-8 flex justify-center">
          <Button type="button" variant="glass" size="xl" onClick={() => setShown((n) => n + PAGE)}>
            <ChevronDown />
            Show more wishes
          </Button>
        </div>
      )}
    </section>
  );
}
