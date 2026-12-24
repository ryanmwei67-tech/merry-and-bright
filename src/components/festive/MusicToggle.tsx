import { Music, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { JinglePlayer } from "@/lib/jingle";

/** Christmas music, off until the visitor turns it on. */
export function MusicToggle() {
  const [playing, setPlaying] = useState(false);
  const player = useRef<JinglePlayer | null>(null);

  useEffect(() => () => player.current?.dispose(), []);

  const toggle = async () => {
    if (playing) {
      player.current?.stop();
      setPlaying(false);
      return;
    }
    try {
      player.current ??= new JinglePlayer();
      await player.current.start();
      setPlaying(true);
    } catch {
      toast.error("Music could not start on this device.");
    }
  };

  return (
    <Button
      type="button"
      variant="glass"
      size="sm"
      onClick={toggle}
      aria-pressed={playing}
      aria-label={playing ? "Turn Christmas music off" : "Turn Christmas music on"}
      className="h-10 px-4 text-sm"
    >
      {playing ? <Music className="animate-glow text-gold" /> : <VolumeX />}
      <span>{playing ? "Music on" : "Music off"}</span>
    </Button>
  );
}
