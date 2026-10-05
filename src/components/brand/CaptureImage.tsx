import Image from "next/image";
import { cn } from "@/lib/cn";
import type { WorkImage } from "@/lib/work";

/**
 * A capture of a real build, framed like a figure on the survey sheet: an ink
 * border on a sunken-paper plate. `eager` is for an image that can be the
 * page's LCP.
 */
export function CaptureImage({
  image,
  alt,
  sizes,
  className,
  position = "object-top",
  eager = false,
}: {
  image: WorkImage;
  alt: string;
  sizes: string;
  className?: string;
  position?: string;
  eager?: boolean;
}) {
  const load = eager ? ({ loading: "eager", fetchPriority: "high" } as const) : {};
  return (
    <div className={cn("plate", className)}>
      <Image src={image.src} alt={alt} fill sizes={sizes} className={cn("object-cover", position)} {...load} />
    </div>
  );
}
