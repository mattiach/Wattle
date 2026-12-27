/**
 * The one spring the whole application animates on.
 *
 * Defined once rather than per component so a saved spark, an arriving memory
 * and the navigation pill all move at the same rate - which is what makes them
 * read as one interface rather than three. `bounce: 0` means every motion
 * glides to a stop with nothing left to settle.
 */
export const springTransition = {
  bounce: 0,
  type: "spring",
  visualDuration: 0.34,
} as const;

/**
 * Something that appeared without being asked for: a memory, a spark echo, the
 * card under a picked calendar day.
 *
 * A fade and nothing else, for the same reason the page intro is: arriving is
 * not travelling, and reserving movement for what genuinely moves is what
 * keeps the movement meaningful.
 */
export const arrivalTransition = {
  duration: 0.24,
  ease: [0.22, 1, 0.36, 1],
} as const;

export const arrivalInitial = { opacity: 0 } as const;
export const arrivalAnimate = { opacity: 1 } as const;

/**
 * Nearly all of the movement in the first third, then a long settle. The one
 * easing curve the arriving surfaces share.
 */
const EXPO_OUT = [0.16, 1, 0.3, 1] as const;

/**
 * No animation at all.
 *
 * Used for the first paint of a shared-layout element: Motion has nothing to
 * animate *from* on mount, so letting it run produces a drop-in rather than
 * the horizontal slide the same element makes on every later change.
 */
export const instantTransition = { duration: 0 } as const;

/**
 * A control resizing under the pointer - a field opening, a bar widening.
 *
 * Deliberately quicker than the spring: the spring is for something travelling
 * across the screen, and reusing it here made the search field feel like it was
 * being dragged open rather than simply making room.
 */
export const resizeTransition = {
  duration: 0.32,
  ease: EXPO_OUT,
} as const;

/**
 * Something that kept the reader waiting before it could appear.
 *
 * `arrivalTransition` is a quick fade, which is right for a surface that is
 * already there when the screen paints. The writing nudge is not one of those:
 * it lands seconds later, whenever a local model has finished thinking, and a
 * 0.24s fade arriving out of nowhere reads as a snap rather than an offer. So
 * it takes longer over the same thing.
 */
export const settleInitial = { opacity: 0 } as const;
export const settleAnimate = { opacity: 1 } as const;

export const settleTransition = {
  duration: 0.45,
  ease: EXPO_OUT,
} as const;

/**
 * A screen arriving.
 *
 * **Nothing travels, nothing is staged, and nothing comes into focus.** This is
 * a place somebody opens to write one sentence, and a masthead, a toolbar and a
 * list resolving one after another is a performance standing between them and
 * the page. A single short fade takes the edge off the cut between two screens;
 * that is all of it.
 *
 * Mount-only: nothing animates on the way *out*, so navigating away is never
 * delayed.
 */
export const pageIntroInitial = { opacity: 0 } as const;
export const pageIntroAnimate = { opacity: 1 } as const;

export const pageIntroTransition = {
  duration: 0.16,
  ease: EXPO_OUT,
} as const;
