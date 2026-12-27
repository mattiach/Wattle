import type { Ref } from "react";
import { useEffect, useImperativeHandle, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@/lib/utils";

import type { SlashCommandItem } from "./slash-command-items";

export interface SlashCommandMenuHandle {
  onKeyDown: (event: KeyboardEvent) => boolean;
}

interface SlashCommandMenuProps {
  command: (item: SlashCommandItem) => void;
  items: SlashCommandItem[];
  ref?: Ref<SlashCommandMenuHandle>;
}

const menuClassName =
  "w-[19rem] overflow-hidden rounded-lg border border-border bg-popover p-1 shadow-float duration-150 animate-in fade-in zoom-in-95";

export const SlashCommandMenu = ({
  command,
  items,
  ref,
}: SlashCommandMenuProps) => {
  const { t } = useTranslation();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [previousItems, setPreviousItems] = useState(items);
  const listRef = useRef<HTMLDivElement>(null);

  if (items !== previousItems) {
    setPreviousItems(items);
    setSelectedIndex(0);
  }

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${selectedIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex]);

  useImperativeHandle(
    ref,
    () => ({
      onKeyDown: (event) => {
        if (items.length === 0) {
          return false;
        }
        if (event.key === "ArrowDown") {
          setSelectedIndex((index) => (index + 1) % items.length);
          return true;
        }
        if (event.key === "ArrowUp") {
          setSelectedIndex(
            (index) => (index - 1 + items.length) % items.length
          );
          return true;
        }
        if (event.key === "Enter" || event.key === "Tab") {
          const item = items[selectedIndex];
          if (item) {
            command(item);
          }
          return true;
        }
        return false;
      },
    }),
    [items, selectedIndex, command]
  );

  if (items.length === 0) {
    return (
      <div className={menuClassName}>
        <p
          aria-live="polite"
          className="text-muted-foreground px-3 py-2.5 text-sm"
        >
          {t("slashNoResults")}
        </p>
      </div>
    );
  }

  return (
    <div className={menuClassName}>
      {/* The caret stays in the document while this is open, so nothing here is
          ever focused: the choice has to be said out loud instead. */}
      <p aria-live="assertive" className="sr-only">
        {items[selectedIndex]?.title}
      </p>
      <div
        className="max-h-[19rem] overflow-y-auto overscroll-contain"
        ref={listRef}
      >
        {items.map((item, index) => (
          <div key={item.title}>
            {items[index - 1]?.category === item.category ? null : (
              <p className="caption px-2.5 pt-2.5 pb-1">
                {t(`slashCategory.${item.category}`)}
              </p>
            )}
            <SlashCommandMenuItem
              index={index}
              isSelected={index === selectedIndex}
              item={item}
              onHover={setSelectedIndex}
              onSelect={command}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

interface SlashCommandMenuItemProps {
  index: number;
  isSelected: boolean;
  item: SlashCommandItem;
  onHover: (index: number) => void;
  onSelect: (item: SlashCommandItem) => void;
}

const SlashCommandMenuItem = ({
  index,
  isSelected,
  item,
  onHover,
  onSelect,
}: SlashCommandMenuItemProps) => {
  const Icon = item.icon;

  const handleHover = () => {
    onHover(index);
  };

  const handleSelect = () => {
    onSelect(item);
  };

  return (
    <button
      aria-current={isSelected}
      className={cn(
        "flex w-full items-center gap-2 rounded-md px-1.5 py-1.5 text-left",
        isSelected && "bg-accent"
      )}
      data-index={index}
      onClick={handleSelect}
      onMouseEnter={handleHover}
      type="button"
    >
      <span
        className={cn(
          "text-muted-foreground flex size-7 shrink-0 items-center justify-center",
          isSelected && "text-wattle-ink"
        )}
      >
        <Icon className="size-4" />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="text-foreground truncate text-[0.875rem] leading-tight font-medium">
          {item.title}
        </span>
        <span className="text-muted-foreground truncate text-[0.75rem] leading-tight">
          {item.description}
        </span>
      </span>
    </button>
  );
};
