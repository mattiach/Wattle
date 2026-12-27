import type { Variants } from "motion/react";
import { motion, useAnimation } from "motion/react";
import type { Ref, SVGAttributes } from "react";
import { useImperativeHandle } from "react";

import { cn } from "@/lib/utils";

export interface SparkIconHandle {
  startAnimation: () => void;
  stopAnimation: () => void;
}

interface SparkIconProps extends SVGAttributes<SVGSVGElement> {
  ref?: Ref<SparkIconHandle>;
  size?: number;
}

/** Catching: a flare up from the base, and back to where it was. */
const FLAME_VARIANTS: Variants = {
  catch: {
    scaleX: [1, 0.92, 1.03, 1],
    scaleY: [1, 1.1, 0.97, 1],
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
  still: { scaleX: 1, scaleY: 1 },
};

/** The flame is drawn from the bottom up, so that is where it is held. */
const FLAME_ORIGIN = { originX: "50%", originY: "100%" };

/**
 * A spark, as something struck rather than something that twinkles.
 *
 * It was a four-pointed star with smaller stars beside it, which is by now the
 * sign every application puts on its assistant - and this is the one surface in
 * Wattle an assistant has nothing to do with.
 */
const SparkIcon = ({ className, size = 28, ref, ...props }: SparkIconProps) => {
  const controls = useAnimation();

  useImperativeHandle(ref, () => ({
    startAnimation: () => controls.start("catch"),
    stopAnimation: () => controls.start("still"),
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
      <motion.path
        animate={controls}
        d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4"
        style={FLAME_ORIGIN}
        variants={FLAME_VARIANTS}
      />
    </svg>
  );
};

export { SparkIcon };
