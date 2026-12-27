import type { Variants } from "motion/react";
import { motion, useAnimation } from "motion/react";
import type { Ref, SVGAttributes } from "react";
import { useImperativeHandle } from "react";

import { cn } from "@/lib/utils";

export interface BotIconHandle {
  startAnimation: () => void;
  stopAnimation: () => void;
}

interface BotIconProps extends SVGAttributes<SVGSVGElement> {
  ref?: Ref<BotIconHandle>;
  size?: number;
}

/** One blink: shut, held for a moment, and open again. */
const EYE_VARIANTS: Variants = {
  animate: {
    scaleY: [1, 0.2, 0, 0, 0.2, 1],
    transition: {
      duration: 0.32,
      ease: [0.4, 0, 0.2, 1],
      times: [0, 0.35, 0.45, 0.62, 0.72, 1],
    },
  },
  normal: { scaleY: 1 },
};

/** Lids close on the middle of an eye. */
const EYE_ORIGIN = { originX: "50%", originY: "50%" };

/** Where the two eyes stand, from left to right. */
const EYES_X = [9, 15];

const BotIcon = ({ className, size = 28, ref, ...props }: BotIconProps) => {
  const controls = useAnimation();

  useImperativeHandle(ref, () => ({
    startAnimation: () => controls.start("animate"),
    stopAnimation: () => controls.start("normal"),
  }));

  return (
    <svg
      aria-hidden="true"
      className={cn(className)}
      {...props}
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
      width={size}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M12 8V4H8" />
      <rect height="12" rx="2" width="16" x="4" y="8" />
      <path d="M2 14h2" />
      <path d="M20 14h2" />
      {/* Drawn where they belong and only squashed to blink. Their ends used to
          be the animation's to set, and when it set nothing the eyes were left
          at the top of the drawing, above the head. */}
      {EYES_X.map((x) => (
        <motion.path
          animate={controls}
          d={`M${x} 13v2`}
          key={x}
          style={EYE_ORIGIN}
          variants={EYE_VARIANTS}
        />
      ))}
    </svg>
  );
};

export { BotIcon };
