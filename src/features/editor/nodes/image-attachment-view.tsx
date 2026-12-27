import { convertFileSrc } from "@tauri-apps/api/core";
import type { NodeViewProps } from "@tiptap/core";
import { NodeViewWrapper } from "@tiptap/react";
import { useRef } from "react";
import { useTranslation } from "react-i18next";

import { useWattleDir } from "../wattle-dir-context";
import { AttachmentFrame } from "./attachment-frame";
import { ImageDescription } from "./image-description";
import { useIsEditable } from "../hooks/use-is-editable";
import { useMediaResize } from "../hooks/use-media-resize";

interface ImageAttachmentAttrs {
  /** What the picture shows, once somebody has said. */
  alt: string | null;
  attachmentId: number | null;
  mimeType: string | null;
  path: string | null;
  /** Set by the same bubble-menu buttons that align a paragraph. */
  textAlign: "left" | "center" | "right" | null;
  width: number | null;
}

export const ImageAttachmentView = ({
  editor,
  node,
  selected,
  updateAttributes,
  deleteNode,
}: NodeViewProps) => {
  const { t } = useTranslation();
  const wattleDir = useWattleDir();
  const { alt, path, attachmentId, textAlign, width } =
    node.attrs as ImageAttachmentAttrs;
  const imageRef = useRef<HTMLImageElement>(null);
  const { draggingWidth, handleResizeKey, handleResizeStart } = useMediaResize(
    imageRef,
    (next) => updateAttributes({ width: next })
  );

  const isEditable = useIsEditable(editor);

  const handleDescribe = (description: string) => {
    updateAttributes({ alt: description || null });
  };

  if (!(wattleDir && path)) {
    return <NodeViewWrapper as="div" data-attachment-id={attachmentId} />;
  }

  const src = convertFileSrc(`${wattleDir}/${path}`);
  const shown = draggingWidth ?? width;

  return (
    // The outer block carries the alignment; the frame inside it stays
    // shrink-wrapped around the image, which is what keeps the ✕ and the resize
    // handle positioned against the picture rather than against the column.
    <NodeViewWrapper
      as="div"
      data-attachment-id={attachmentId}
      style={textAlign ? { textAlign } : undefined}
    >
      <AttachmentFrame
        actions={
          <ImageDescription onChange={handleDescribe} value={alt ?? ""} />
        }
        editable={isEditable}
        onRemove={deleteNode}
        onResizeKey={handleResizeKey}
        onResizeStart={handleResizeStart}
        resizeLabel={t("resizeImage")}
        selected={selected}
      >
        {/* biome-ignore lint/correctness/useImageSize: attachment images have unknown natural dimensions ahead of load; width/height aren't part of the persisted attachment schema */}
        <img
          // Never empty: an empty one means "decoration", and a listener would
          // not learn that there is a picture here at all.
          alt={alt?.trim() || t("imageUndescribed")}
          className="ring-hairline block max-w-full rounded-lg ring-1"
          ref={imageRef}
          src={src}
          style={shown ? { width: shown } : undefined}
        />
      </AttachmentFrame>
    </NodeViewWrapper>
  );
};
