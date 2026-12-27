import type { Editor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";

/**
 * Whether the page this node stands on can be written in, right now.
 *
 * Locking a page stops ProseMirror from taking keystrokes, and that is all it
 * stops: a control inside a node view changes the document by command, and a
 * command runs whether or not anybody could have typed it. So every such
 * control asks here first, and is not drawn when the answer is no.
 *
 * Subscribed to rather than read once, because a page is unlocked with its
 * pictures and its code already on it.
 */
export const useIsEditable = (editor: Editor): boolean =>
  useEditorState({
    editor,
    selector: ({ editor: current }) => current.isEditable,
  });
