import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";

import { supabase } from "@/integrations/supabase/client";
import { isOrnamentColor, type OrnamentColor } from "@/lib/festive";

export const WISH_MAX = 140;
export const AUTHOR_MAX = 40;
const WISH_LIMIT = 60;

export interface Wish {
  id: string;
  message: string;
  author: string;
  color: OrnamentColor;
  createdAt: string;
}

export const wishInputSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Write a wish first.")
    .max(WISH_MAX, `Keep your wish under ${WISH_MAX} characters.`),
  author: z.string().trim().max(AUTHOR_MAX, `Keep your name under ${AUTHOR_MAX} characters.`),
  color: z.enum(["red", "gold", "white", "green"]),
});

export type WishInput = z.infer<typeof wishInputSchema>;

export interface WishesState {
  wishes: Wish[];
  /** False when the wishes backend is unreachable or not configured. */
  available: boolean;
}

/** The newest wishes, newest first. Never rejects: a backend outage must not take the page down. */
export const wishesQueryOptions = queryOptions({
  queryKey: ["wishes"],
  staleTime: 30_000,
  queryFn: async (): Promise<WishesState> => {
    try {
      const { data, error } = await supabase
        .from("wishes")
        .select("id, message, author, color, created_at")
        .order("created_at", { ascending: false })
        .order("id", { ascending: true })
        .limit(WISH_LIMIT);
      if (error) throw error;
      return {
        available: true,
        wishes: data.map((row) => ({
          id: row.id,
          message: row.message,
          author: row.author,
          color: isOrnamentColor(row.color) ? row.color : "gold",
          createdAt: row.created_at,
        })),
      };
    } catch (error) {
      console.error("[v0] Wishes could not be loaded:", error);
      return { wishes: [], available: false };
    }
  },
});

export async function addWish(input: WishInput): Promise<void> {
  const wish = wishInputSchema.parse(input);
  try {
    const { error } = await supabase.from("wishes").insert(wish);
    if (error) throw error;
  } catch (error) {
    console.error("[v0] Wish could not be saved:", error);
    throw new Error("Wishes can't be saved right now. Please try again soon.");
  }
}
