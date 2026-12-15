"use client";

import React, { useRef, useState } from "react";
import {
  BracketsCurly,
  Eye,
  ListBullets,
  ListNumbers,
  PencilSimple,
  Quotes,
  TextH,
} from "@phosphor-icons/react";
import { extractVariables, PROMPT_CATEGORIES } from "@/lib/api";
import type { PromptVisibility } from "@/lib/types";
import { PromptPreview } from "@/components/PromptPreview";

export interface PromptFormValues {
  title: string;
  description: string;
  category: string;
  visibility: PromptVisibility;
  content: string;
}

interface PromptEditorProps {
  initialValues?: Partial<PromptFormValues>;
  submitLabel: string;
  onSubmit: (values: PromptFormValues) => Promise<void>;
  onCancel?: () => void;
}

export function PromptEditor({
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
}: PromptEditorProps) {
  const [title, setTitle] = useState(initialValues?.title ?? "");
  const [description, setDescription] = useState(
    initialValues?.description ?? ""
  );
  const [category, setCategory] = useState(initialValues?.category ?? "");
  const [visibility, setVisibility] = useState<PromptVisibility>(
    initialValues?.visibility ?? "personal"
  );
  const [content, setContent] = useState(initialValues?.content ?? "");
  const [mode, setMode] = useState<"write" | "preview">("write");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const variables = extractVariables(content);
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  const insertSnippet = (before: string, after = "", placeholder = "") => {
    const el = textareaRef.current;
    if (!el) {
      setContent((prev) => `${prev}${before}${placeholder}${after}`);
      return;
    }

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end) || placeholder;
    const next =
      content.slice(0, start) + before + selected + after + content.slice(end);
    setContent(next);

    requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + before.length;
      const cursorEnd = cursorStart + selected.length;
      el.setSelectionRange(cursorStart, cursorEnd);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Please add a title for your prompt.");
      return;
    }
    if (!content.trim()) {
      setError("Prompt content cannot be empty.");
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        category,
        visibility,
        content,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save prompt."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-4 py-3 text-sm text-[#B91C1C]"
        >
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label
            htmlFor="prompt-title"
            className="block text-sm font-medium text-[#1F1815] mb-1.5"
          >
            Title
          </label>
          <input
            id="prompt-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Structured Technical Spec Reviewer"
            className="h-9 w-full rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-3 text-sm text-[#1F1815] placeholder:text-[#6E5F56]/60 focus:border-[#C83E26] focus:outline-none"
            required
          />
        </div>

        <div>
          <label
            htmlFor="prompt-category"
            className="block text-sm font-medium text-[#1F1815] mb-1.5"
          >
            Category
          </label>
          <select
            id="prompt-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-9 w-full rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-3 text-sm text-[#1F1815] focus:border-[#C83E26] focus:outline-none"
          >
            <option value="">Uncategorized</option>
            {PROMPT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="prompt-description"
          className="block text-sm font-medium text-[#1F1815] mb-1.5"
        >
          Summary
        </label>
        <input
          id="prompt-description"
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Briefly describe when and how to use this prompt"
          className="h-9 w-full rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-3 text-sm text-[#1F1815] placeholder:text-[#6E5F56]/60 focus:border-[#C83E26] focus:outline-none"
        />
      </div>

      <div>
        <span className="block text-sm font-medium text-[#1F1815] mb-1.5">
          Visibility
        </span>
        <div className="grid gap-3 sm:grid-cols-2">
          <label
            className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors ${
              visibility === "personal"
                ? "border-[#C83E26] bg-[#FFFDF9]"
                : "border-[#E5D9CC] bg-[#FFFDF9] hover:border-[#6E5F56]/50"
            }`}
          >
            <input
              type="radio"
              name="visibility"
              value="personal"
              checked={visibility === "personal"}
              onChange={() => setVisibility("personal")}
              className="mt-0.5 accent-[#C83E26]"
            />
            <div>
              <div className="text-sm font-medium text-[#1F1815]">
                Personal (default)
              </div>
              <div className="text-xs text-[#6E5F56]">
                Only visible to you in your workspace.
              </div>
            </div>
          </label>

          <label
            className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors ${
              visibility === "public"
                ? "border-[#C83E26] bg-[#FFFDF9]"
                : "border-[#E5D9CC] bg-[#FFFDF9] hover:border-[#6E5F56]/50"
            }`}
          >
            <input
              type="radio"
              name="visibility"
              value="public"
              checked={visibility === "public"}
              onChange={() => setVisibility("public")}
              className="mt-0.5 accent-[#C83E26]"
            />
            <div>
              <div className="text-sm font-medium text-[#1F1815]">Public</div>
              <div className="text-xs text-[#6E5F56]">
                Visible on Explore and your public profile; others can like and comment.
              </div>
            </div>
          </label>
        </div>
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
          <label
            htmlFor="prompt-content"
            className="text-sm font-medium text-[#1F1815]"
          >
            Prompt editor
          </label>
          <div className="inline-flex rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] p-0.5">
            <button
              type="button"
              onClick={() => setMode("write")}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                mode === "write"
                  ? "bg-[#1F1815] text-white"
                  : "text-[#6E5F56] hover:text-[#1F1815]"
              }`}
            >
              <PencilSimple className="h-3.5 w-3.5" weight="duotone" />
              Write
            </button>
            <button
              type="button"
              onClick={() => setMode("preview")}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                mode === "preview"
                  ? "bg-[#1F1815] text-white"
                  : "text-[#6E5F56] hover:text-[#1F1815]"
              }`}
            >
              <Eye className="h-3.5 w-3.5" weight="duotone" />
              Preview
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#E5D9CC] bg-[#FFFDF9]">
          {mode === "write" && (
            <div className="flex flex-wrap items-center gap-1 border-b border-[#E5D9CC] bg-[#F7F0E7] px-2.5 py-1.5">
              <button
                type="button"
                onClick={() => insertSnippet("{{", "}}", "variable")}
                className="inline-flex h-7 items-center gap-1 rounded px-2 text-xs font-medium text-[#1F1815] hover:bg-[#EAE0D3] transition-colors"
                title="Insert variable placeholder"
              >
                <BracketsCurly className="h-3.5 w-3.5 text-[#6E5F56]" weight="duotone" />
                Variable
              </button>
              <button
                type="button"
                onClick={() => insertSnippet("## ", "", "Section")}
                className="inline-flex h-7 items-center gap-1 rounded px-2 text-xs font-medium text-[#1F1815] hover:bg-[#EAE0D3] transition-colors"
                title="Insert heading"
              >
                <TextH className="h-3.5 w-3.5 text-[#6E5F56]" weight="duotone" />
                Heading
              </button>
              <button
                type="button"
                onClick={() => insertSnippet("- ", "", "Item")}
                className="inline-flex h-7 items-center gap-1 rounded px-2 text-xs font-medium text-[#1F1815] hover:bg-[#EAE0D3] transition-colors"
                title="Insert bullet"
              >
                <ListBullets className="h-3.5 w-3.5 text-[#6E5F56]" weight="duotone" />
                List
              </button>
              <button
                type="button"
                onClick={() => insertSnippet("1. ", "", "Step")}
                className="inline-flex h-7 items-center gap-1 rounded px-2 text-xs font-medium text-[#1F1815] hover:bg-[#EAE0D3] transition-colors"
                title="Insert numbered step"
              >
                <ListNumbers className="h-3.5 w-3.5 text-[#6E5F56]" weight="duotone" />
                Steps
              </button>
              <button
                type="button"
                onClick={() => insertSnippet("> ", "", "Context")}
                className="inline-flex h-7 items-center gap-1 rounded px-2 text-xs font-medium text-[#1F1815] hover:bg-[#EAE0D3] transition-colors"
                title="Insert context block"
              >
                <Quotes className="h-3.5 w-3.5 text-[#6E5F56]" weight="duotone" />
                Context
              </button>
            </div>
          )}

          {mode === "write" ? (
            <textarea
              ref={textareaRef}
              id="prompt-content"
              rows={12}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your prompt here. Use {{variable_name}} for reusable inputs."
              className="w-full resize-y bg-[#FFFDF9] p-4 font-mono text-sm text-[#1F1815] leading-relaxed placeholder:text-[#6E5F56]/60 focus:outline-none"
              required
            />
          ) : (
            <div className="min-h-[18rem] bg-[#FFFDF9] p-4">
              <PromptPreview content={content} />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5D9CC] bg-[#F7F0E7] px-3 py-2 text-xs text-[#6E5F56]">
            <div>
              {variables.length > 0 ? (
                <span>
                  Detected variables:{" "}
                  <span className="font-mono text-[#1F1815]">
                    {variables.map((v) => `{{${v}}}`).join(", ")}
                  </span>
                </span>
              ) : (
                <span>Tip: use {"{{variable}}"} for reusable placeholders.</span>
              )}
            </div>
            <div>
              {wordCount} words, {content.length} chars
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-9 items-center rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-4 text-sm font-medium text-[#1F1815] hover:bg-[#F7F0E7] transition-colors"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-9 items-center rounded-lg bg-[#C83E26] px-4 text-sm font-medium text-white hover:bg-[#AC311B] transition-colors disabled:opacity-60"
        >
          {saving ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
