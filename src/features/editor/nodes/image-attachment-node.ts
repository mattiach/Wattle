import TiptapImage from "@tiptap/extension-image";
import { ReactNodeViewRenderer } from "@tiptap/react";

import { ImageAttachmentView } from "./image-attachment-view";

export const ImageAttachment = TiptapImage.extend({
  addAttributes() {
    return {
      // What the picture shows, for whoever cannot see it. `null` until somebody
      // writes one, so an old entry is not a different document for having been
      // opened.
      alt: { default: null },
      attachmentId: { default: null },
      mimeType: { default: null },
      path: { default: null },
      width: { default: null },
    };
  },

  addNodeView() {
    return ReactNodeViewRenderer(ImageAttachmentView);
  },

  name: "imageAttachment",
});
