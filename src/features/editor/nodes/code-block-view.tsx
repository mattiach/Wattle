import type { NodeViewProps } from "@tiptap/core";
import { NodeViewContent, NodeViewWrapper } from "@tiptap/react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useIsEditable } from "../hooks/use-is-editable";
import { CODE_LANGUAGES, NO_LANGUAGE } from "./code-languages";

interface CodeBlockAttrs {
  language: string | null;
}

/**
 * A code block that says what it is.
 *
 * The `language` attribute has been in the document all along - `content.rs`
 * has always written it into the Markdown fence and the exported
 * `class="language-…"` - but nothing in the interface ever set it, so it was
 * always empty and the block was always grey. This is the control that fills
 * it, and the colour follows from it.
 *
 * Auto-detection is left on for a block nobody labels, so pasting a snippet
 * still colours; choosing a language is how you correct it when the guess is
 * wrong. That is the only reason the picker exists - it is not a setting.
 *
 * The picker sits where the ✕ on an attachment sits, and appears when that ✕
 * appears. Editor chrome that reveals itself under different rules in different
 * places reads as several editors.
 */
export const CodeBlockView = ({
  editor,
  node,
  updateAttributes,
}: NodeViewProps) => {
  const { t } = useTranslation();
  const isEditable = useIsEditable(editor);
  const { language } = node.attrs as CodeBlockAttrs;
  const current = language ?? NO_LANGUAGE;
  const label =
    CODE_LANGUAGES.find((entry) => entry.id === current)?.label ??
    t("codeLanguagePlain");

  const handleChange = (value: unknown) => {
    updateAttributes({
      language: value === NO_LANGUAGE ? null : (value as string),
    });
  };

  return (
    <NodeViewWrapper as="div" className="group relative">
      {/* `contentEditable={false}` is not optional inside a node view: without
          it ProseMirror treats the menu as part of the document and tries to
          put a caret in it. */}
      <div
        className="absolute top-2 right-2 opacity-0 transition-opacity duration-150 group-hover:opacity-100 focus-within:opacity-100"
        contentEditable={false}
      >
        {isEditable ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  aria-label={t("codeLanguage")}
                  className="bg-popover text-muted-foreground hover:text-foreground h-7 px-2 font-sans text-xs"
                  type="button"
                  variant="ghost"
                />
              }
            >
              {label}
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="max-h-72 overflow-y-auto"
            >
              <DropdownMenuRadioGroup
                onValueChange={handleChange}
                value={current}
              >
                <DropdownMenuRadioItem value={NO_LANGUAGE}>
                  {t("codeLanguagePlain")}
                </DropdownMenuRadioItem>
                {CODE_LANGUAGES.map((entry) => (
                  <DropdownMenuRadioItem key={entry.id} value={entry.id}>
                    {entry.label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          // Still said on a locked page, as a fact rather than as a choice.
          <span className="text-muted-foreground bg-popover rounded-md px-2 py-1 font-sans text-xs">
            {label}
          </span>
        )}
      </div>
      <pre>
        <NodeViewContent<"code"> as="code" />
      </pre>
    </NodeViewWrapper>
  );
};
