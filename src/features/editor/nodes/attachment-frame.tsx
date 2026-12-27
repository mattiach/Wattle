import { X } from "lucide-react";
import type {
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  ReactNode,
} from "react";
import { useTranslation } from "react-i18next";

/**
 * The ✕ every attachment wears, wherever it sits.
 *
 * A class string rather than a component, because the file chip needs it in
 * the flow and the two media nodes need it absolutely positioned - same pill,
 * same reveal, different corner. What must not drift is how it looks and when
 * it appears, and that is what lives here.
 */
export const attachmentControlClassName =
  "rounded-md border border-border bg-popover p-1.5 text-foreground opacity-0 outline-none transition-opacity duration-150 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring group-hover:opacity-100 group-data-[selected=true]:opacity-100";

export const attachmentRemoveClassName = `${attachmentControlClassName} hover:text-destructive`;

interface AttachmentFrameProps {
  /** Controls of this kind of media's own, standing beside the ✕. */
  actions?: ReactNode;
  /** The `<img>` or `<video>` itself. */
  children: ReactNode;
  /** False on a locked page, where the media is only there to be looked at. */
  editable: boolean;
  /** Takes the node out of the document. Never the file off the disk. */
  onRemove: () => void;
  /** The resize handle, from the keyboard. */
  onResizeKey?: (event: ReactKeyboardEvent) => void;
  /** Absent on media that cannot be resized: no handle is drawn. */
  onResizeStart?: (event: ReactMouseEvent) => void;
  /** What the resize handle is called. Required when there is one. */
  resizeLabel?: string;
  /** The node is selected, which is the other way to reach the handle. */
  selected: boolean;
}

/**
 * The chrome around a piece of attached media.
 *
 * The image had all of this and the video had none of it. Rather than copy it
 * across, it moved here - so a picture and a clip are removed the same way,
 * resized the same way, reveal their controls at the same moment, and cannot
 * stop being alike later.
 *
 * The frame shrink-wraps (`inline-block`) so the ✕ and the handle sit against
 * the media rather than against the column. Alignment is applied by the caller,
 * on the wrapper outside this, for the same reason.
 */
export const AttachmentFrame = ({
  actions,
  children,
  editable,
  onRemove,
  onResizeKey,
  onResizeStart,
  resizeLabel,
  selected,
}: AttachmentFrameProps) => {
  const { t } = useTranslation();

  return (
    <span
      className="group relative inline-block"
      // Selecting the media is the other way to reach the handle, so it can be
      // resized whenever, not only while the pointer is over it.
      data-selected={selected}
    >
      {children}
      {editable ? (
        <span className="absolute top-2 right-2 flex gap-1">
          {actions}
          <button
            aria-label={t("removeAttachment")}
            className={attachmentRemoveClassName}
            // Only the node goes. The attachment itself is reconciled when the
            // entry is closed, so undo can still bring the media back.
            onClick={onRemove}
            type="button"
          >
            <X className="size-3.5" />
          </button>
        </span>
      ) : null}
      {editable && onResizeStart ? (
        <button
          aria-label={resizeLabel}
          className="bg-wattle focus-visible:ring-ring absolute top-1/2 right-0 h-10 w-1.5 translate-x-1/2 -translate-y-1/2 cursor-ew-resize rounded-full opacity-0 transition-opacity duration-150 outline-none group-hover:opacity-100 group-data-[selected=true]:opacity-100 after:absolute after:-inset-x-2.5 after:inset-y-0 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-offset-2"
          onKeyDown={onResizeKey}
          onMouseDown={onResizeStart}
          type="button"
        />
      ) : null}
    </span>
  );
};
