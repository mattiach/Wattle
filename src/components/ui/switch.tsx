import { Switch as SwitchPrimitive } from "@base-ui/react/switch";

import { cn } from "@/lib/utils";

/**
 * On or off, for a setting that is exactly that.
 *
 * On is filled with the palette's mark rather than its action colour: this says
 * how things are, and the action colour is kept for what a screen is for doing.
 * Off is an outline, so the two are told apart by shape and by position before
 * anybody has to tell them apart by hue.
 *
 * It carries no words of its own, so it needs an accessible name from whoever
 * places it: the setting it stands beside.
 */
function Switch({ className, ...props }: SwitchPrimitive.Root.Props) {
  return (
    <SwitchPrimitive.Root
      className={cn(
        "group/switch border-muted-foreground/70 hover:border-foreground focus-visible:ring-ring focus-visible:ring-offset-card data-checked:border-wattle data-checked:bg-wattle data-checked:hover:border-foreground relative inline-flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors duration-150 outline-none after:absolute after:-inset-2 focus-visible:ring-2 focus-visible:ring-offset-2 data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      data-slot="switch"
      {...props}
    >
      <SwitchPrimitive.Thumb
        className="bg-muted-foreground ease-out-soft data-checked:bg-background pointer-events-none block size-4.5 scale-75 rounded-full transition-[translate,scale,background-color] duration-150 data-checked:translate-x-4 data-checked:scale-100"
        data-slot="switch-thumb"
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
