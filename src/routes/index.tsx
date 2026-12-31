import { Link, createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";

import { CardGenerator } from "@/components/festive/CardGenerator";
import { Countdown } from "@/components/festive/Countdown";
import { Fireworks } from "@/components/festive/Fireworks";
import { Footer } from "@/components/festive/Footer";
import { Header } from "@/components/festive/Header";
import { Hero } from "@/components/festive/Hero";
import { Snowfall } from "@/components/festive/Snowfall";
import { Stars } from "@/components/festive/Stars";
import { TreeSection } from "@/components/festive/TreeSection";
import { WishesWall } from "@/components/festive/WishesWall";
import { Button } from "@/components/ui/button";
import { wishesQueryOptions } from "@/lib/wishes";

const TITLE = "Merry Christmas & Happy New Year 2027";
const DESCRIPTION =
  "A warm festive greeting: live countdowns to Christmas and New Year, a tree you can light up, greeting cards to download and a shared wall of wishes.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  // Wishes are optional decoration for the page; never let them block the greeting.
  loader: ({ context }) => context.queryClient.ensureQueryData(wishesQueryOptions).catch(() => undefined),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
  errorComponent: IndexError,
  notFoundComponent: IndexNotFound,
});

function Index() {
  return (
    <div className="relative">
      <Stars />
      <Snowfall />
      <Fireworks />
      <Header />
      <main className="relative z-10">
        <Hero />
        <Countdown />
        <TreeSection />
        <CardGenerator />
        <WishesWall />
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}

function IndexError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  console.error(error);
  return (
    <div className="grid min-h-svh place-items-center px-5 text-center">
      <div className="glass max-w-md rounded-3xl p-8">
        <h1 className="text-3xl font-semibold">The lights flickered</h1>
        <p className="mt-3 text-muted-foreground">The page could not load just now. Please try again.</p>
        <Button
          type="button"
          variant="gold"
          size="xl"
          className="mt-6"
          onClick={() => {
            void router.invalidate();
            reset();
          }}
        >
          Try again
        </Button>
      </div>
    </div>
  );
}

function IndexNotFound() {
  return (
    <div className="grid min-h-svh place-items-center px-5 text-center">
      <div className="glass max-w-md rounded-3xl p-8">
        <h1 className="text-3xl font-semibold">Nothing here</h1>
        <p className="mt-3 text-muted-foreground">This page is not part of the celebration.</p>
        <Button asChild variant="gold" size="xl" className="mt-6">
          <Link to="/">Back to the greeting</Link>
        </Button>
      </div>
    </div>
  );
}
