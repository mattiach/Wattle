import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import type { ReactNode } from "react";
import { useCallback } from "react";

import { cn } from "@/lib/utils";

interface SegmentedOption<Value extends string> {
  /**
   * A node rather than a string: a segment is usually a word, but it can be
   * the thing itself - the reading sizes are chosen from four samples set at
   * the sizes they stand for.
   */
  label: ReactNode;
  value: Value;
}

interface SegmentedProps<Value extends string> {
  className?: string;
  /** Holds the whole group, for when the choice is not the user's to make yet. */
  disabled?: boolean;
  /** For a segment that holds more than one line. The single-line shape is the default. */
  itemClassName?: string;
  onValueChange: (value: Value) => void;
  options: SegmentedOption<Value>[];
  value: Value;
}

function Segmented<Value extends string>({
  className,
  disabled,
  itemClassName,
  onValueChange,
  options,
  value,
}: SegmentedProps<Value>) {
  const handleValueChange = useCallback(
    (groupValue: Value[]) => {
      const nextValue = groupValue.at(0);
      if (nextValue) {
        onValueChange(nextValue);
      }
    },
    [onValueChange]
  );

  return (
    <ToggleGroup
      className={cn(
        "bg-muted inline-flex items-center gap-0.5 rounded-lg p-0.5 data-disabled:opacity-50",
        className
      )}
      data-slot="segmented"
      disabled={disabled}
      onValueChange={handleValueChange}
      value={[value]}
    >
      {options.map((option) => (
        <Toggle
          className={cn(
            "text-muted-foreground hover:text-foreground focus-visible:ring-ring/60 data-pressed:bg-card data-pressed:text-foreground inline-flex h-7 items-center justify-center rounded-[calc(var(--radius-lg)-0.25rem)] px-3 text-sm font-medium outline-none select-none focus-visible:ring-2 data-pressed:shadow-[0_1px_2px_oklch(0_0_0/0.06)]",
            itemClassName
          )}
          key={option.value}
          value={option.value}
        >
          {option.label}
        </Toggle>
      ))}
    </ToggleGroup>
  );
}

export { Segmented };
