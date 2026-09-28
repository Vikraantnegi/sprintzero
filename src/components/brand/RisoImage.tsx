import Image from "next/image";
import { cn } from "@/lib/cn";
import type { WorkImage } from "@/lib/work";

/**
 * A capture printed as a riso duotone: a grayscale proof multiplied into an
 * ink screen (pink or green). The full-colour print sits on top and fades in
 * when the card is hovered or focused (opacity only). Both layers use the
 * same file, so the browser fetches it once. `eager` is for an image that
 * can be the page's LCP (the hero's front issue).
 */
export function RisoImage({
  image,
  alt,
  sizes,
  ink = "pink",
  className,
  position = "object-top",
  eager = false,
}: {
  image: WorkImage;
  alt: string;
  sizes: string;
  ink?: "pink" | "green";
  className?: string;
  position?: string;
  eager?: boolean;
}) {
  const load = eager ? ({ loading: "eager", fetchPriority: "high" } as const) : {};
  return (
    <div className={cn("riso-frame", ink === "green" && "green", className)}>
      <Image src={image.src} alt={alt} fill sizes={sizes} className={cn("proof object-cover", position)} {...load} />
      <Image src={image.src} alt="" aria-hidden fill sizes={sizes} className={cn("colour object-cover", position)} {...load} />
    </div>
  );
}
