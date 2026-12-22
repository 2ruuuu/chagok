import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        "hero1",
        "hero2",
        "display1",
        "display2",
        "ticket-title",
        "heading1",
        "heading2",
        "heading3",
        "body1",
        "body2",
        "body3",
        "label1",
        "label2",
        "label3",
        "caption1",
        "caption2",
      ],
      shadow: ["spread-sm", "spread-md", "drop-100", "medal-gold"],
      blur: ["chrome"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
