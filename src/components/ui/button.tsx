import { cn } from "@/lib/utils";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";
import type { ComponentProps } from "react";
import { Link } from "react-router";

const buttonVariants = cva(
  "group/button focus-visible:border-ring focus-visible:ring-ring aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-[color,background-color,border-color,translate] duration-150 outline-none select-none focus-visible:ring-2 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:ring-3 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default:
          "h-9 gap-2 px-3.5 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        icon: "size-9",
        "icon-lg": "size-10",
        "icon-sm":
          "size-8 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-xs":
          "size-7 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        lg: "h-10 gap-2 px-4 has-data-[icon=inline-end]:pr-3.5 has-data-[icon=inline-start]:pl-3.5",
        sm: "text-meta h-8 gap-1.5 rounded-[min(var(--radius-md),12px)] px-3 in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        xs: "h-7 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
      },
      variant: {
        // Out of reach is a different surface, not the same one faded: half a
        // yellow under half an ink is a label nobody can read.
        default:
          "bg-primary text-primary-foreground disabled:bg-secondary disabled:text-muted-foreground hover:bg-[color-mix(in_oklch,var(--primary),var(--foreground)_12%)] disabled:opacity-100",
        destructive:
          "border-destructive/40 text-destructive hover:border-destructive hover:bg-destructive hover:text-background focus-visible:border-destructive focus-visible:ring-destructive",
        // The last word in a dialog. Filled, because by then the question has
        // been asked, and the two answers to it must not look like a pair.
        destructiveFill:
          "bg-destructive text-background focus-visible:border-destructive focus-visible:ring-destructive hover:bg-[color-mix(in_oklch,var(--destructive),var(--foreground)_15%)]",
        // A destructive action with no surface of its own: the delete icon in a
        // row, a card or a header. Red at rest rather than only on hover - a
        // control that deletes something should say so before the pointer
        // reaches it.
        destructiveGhost:
          "text-destructive hover:bg-destructive/10 hover:text-destructive focus-visible:border-destructive focus-visible:ring-destructive",
        ghost:
          "hover:bg-accent hover:text-foreground aria-expanded:bg-accent aria-expanded:text-foreground",
        link: "text-wattle-ink underline-offset-4 hover:underline",
        outline:
          "border-input hover:bg-accent hover:text-foreground aria-expanded:bg-accent aria-expanded:text-foreground bg-transparent",
        secondary:
          "bg-secondary text-secondary-foreground aria-expanded:bg-secondary aria-expanded:text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]",
        tertiary:
          "bg-accent text-accent-foreground hover:bg-[color-mix(in_oklch,var(--accent),var(--foreground)_8%)]",
      },
    },
  }
);

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      className={cn(buttonVariants({ className, size, variant }))}
      data-slot="button"
      {...props}
    />
  );
}

/**
 * A link that looks like a button, and is still a link.
 *
 * `Button` with a `Link` rendered into it is announced as a button: it promises
 * to do something here, and then the page changes. Anything that goes somewhere
 * uses this instead.
 */
function ButtonLink({
  className,
  variant = "default",
  size = "default",
  ...props
}: ComponentProps<typeof Link> & VariantProps<typeof buttonVariants>) {
  return (
    <Link
      className={cn(buttonVariants({ className, size, variant }))}
      data-slot="button"
      {...props}
    />
  );
}

export { Button, ButtonLink, buttonVariants };
