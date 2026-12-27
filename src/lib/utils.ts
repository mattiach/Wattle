import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * The type scale `globals.css` adds, named for the merger.
 *
 * It only knows Tailwind's own sizes, and `text-` is also how a colour is
 * spelled - so an unnamed `text-body-sm` was taken for one and dropped the
 * moment a real colour stood beside it, or took the colour down with it.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["display", "title", "section", "body", "body-sm", "meta"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
