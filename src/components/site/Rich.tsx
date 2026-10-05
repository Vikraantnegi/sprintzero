import { Fragment } from "react";
import { Scribble } from "./Scribble";

/** **bold**, __hand-drawn underline__, ==highlight==. Nothing else is parsed. */
const TOKEN = /(\*\*[^*]+\*\*|__[^_]+__|==[^=]+==)/g;

/**
 * Copy strings with a little emphasis in them, so long paragraphs have something
 * for the eye to catch. Use sparingly: one or two marks a paragraph.
 */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(TOKEN).map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={i} className="font-semibold text-ink">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith("__") && part.endsWith("__")) return <Scribble key={i}>{part.slice(2, -2)}</Scribble>;
        if (part.startsWith("==") && part.endsWith("==")) {
          return (
            <mark key={i} className="bg-tint px-0.5 font-medium text-ink [box-decoration-break:clone]">
              {part.slice(2, -2)}
            </mark>
          );
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}

/** The same string with the marks removed, for metadata and structured data. */
export const plain = (text: string) => text.replace(/\*\*|__|==/g, "");
