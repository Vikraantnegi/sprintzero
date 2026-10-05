/**
 * Shared class strings. Kept out of any "use client" module: a server component that
 * imports a constant from a client module gets a client reference, not the string.
 */

/** Underline that draws from the left on hover (transform only). */
export const underline =
  "relative after:absolute after:inset-x-0 after:-bottom-[2px] after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-[var(--base)] after:ease-snap hover:after:scale-x-100";
