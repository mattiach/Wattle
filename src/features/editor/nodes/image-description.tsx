import { Captions } from "lucide-react";
import type { ChangeEvent, KeyboardEvent } from "react";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

import { attachmentControlClassName } from "./attachment-frame";

/** Two sentences. Past that it is a paragraph, and belongs on the page. */
const DESCRIPTION_MAX_CHARS = 300;

interface ImageDescriptionProps {
  onChange: (description: string) => void;
  value: string;
}

/**
 * What a picture shows, in words, for whoever cannot see it.
 *
 * On the picture rather than in the page, because it is not part of what was
 * written: nobody looking at the entry reads it, and somebody listening to it
 * hears it exactly where the picture is.
 *
 * Written straight into the document as it is typed, like the rest of the page.
 * There is no button to save it with, because nothing else here has one, and a
 * field that quietly dropped its text when it was clicked away from would be
 * the only place in Wattle where that can happen.
 */
export const ImageDescription = ({
  onChange,
  value,
}: ImageDescriptionProps) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const fieldId = useId();
  const hintId = useId();

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    onChange(event.target.value);
  };

  // One line of speech, so Enter finishes it rather than breaking it.
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      setOpen(false);
    }
  };

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger
        render={
          <button
            aria-label={t("imageDescribe")}
            className={cn(
              attachmentControlClassName,
              "aria-expanded:opacity-100",
              // Told apart from a picture still waiting for one.
              value && "text-wattle-ink"
            )}
            type="button"
          />
        }
      >
        <Captions className="size-3.5" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80">
        <label className="font-medium" htmlFor={fieldId}>
          {t("imageDescription")}
        </label>
        <textarea
          aria-describedby={hintId}
          className="border-input bg-card placeholder:text-placeholder focus-visible:border-ring focus-visible:ring-ring dark:bg-input/20 resize-none rounded-lg border px-3 py-2 text-sm leading-relaxed outline-none focus-visible:ring-2"
          id={fieldId}
          maxLength={DESCRIPTION_MAX_CHARS}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          rows={3}
          value={value}
        />
        <p className="text-muted-foreground text-meta" id={hintId}>
          {t("imageDescriptionHint")}
        </p>
      </PopoverContent>
    </Popover>
  );
};
