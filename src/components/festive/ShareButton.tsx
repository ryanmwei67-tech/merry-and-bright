import { Share2 } from "lucide-react";
import { toast } from "sonner";

import { Button, type ButtonProps } from "@/components/ui/button";

export function ShareButton({ variant = "glass", size = "xl", className }: Pick<ButtonProps, "variant" | "size" | "className">) {
  const share = async () => {
    const data = {
      title: "Merry Christmas & Happy New Year 2027",
      text: "A little festive greeting for you.",
      url: window.location.href,
    };
    if (typeof navigator.share === "function") {
      try {
        await navigator.share(data);
      } catch {
        // the visitor closed the share sheet
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(data.url);
      toast.success("Link copied. Send it to someone you love.");
    } catch {
      toast.error("The link could not be copied.");
    }
  };

  return (
    <Button type="button" variant={variant} size={size} onClick={share} {...(className ? { className } : {})}>
      <Share2 />
      Share the joy
    </Button>
  );
}
