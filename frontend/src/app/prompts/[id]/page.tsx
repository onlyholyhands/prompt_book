"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Copy,
  CopySimple,
  GlobeHemisphereWest,
  Heart,
  LockSimple,
  PencilSimple,
  Trash,
} from "@phosphor-icons/react";
import {
  apiFetch,
  extractVariables,
  formatRelativeDate,
} from "@/lib/api";
import type { Prompt, PromptComment } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { Avatar } from "@/components/Avatar";
import { PromptPreview } from "@/components/PromptPreview";

export default function PromptDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [varValues, setVarValues] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const [contentView, setContentView] = useState<"formatted" | "raw">("formatted");
  const [actionError, setActionError] = useState<string | null>(null);
  const [duplicating, setDuplicating] = useState(false);
  const [togglingVisibility, setTogglingVisibility] = useState(false);
  const [deletingPrompt, setDeletingPrompt] = useState(false);
  const [liking, setLiking] = useState(false);

  const [commentBody, setCommentBody] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);

  const loadPrompt = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ data: Prompt }>(`/prompts/${params.id}`);
      setPrompt(res.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load this prompt."
      );
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    loadPrompt();
  }, [loadPrompt]);

  const variables = useMemo(
    () => (prompt ? extractVariables(prompt.content) : []),
    [prompt]
  );

  const resolvedContent = useMemo(() => {
    if (!prompt) return "";
    let out = prompt.content;
    for (const v of variables) {
      const val = varValues[v]?.trim();
      if (val) {
        const escapedVar = v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const re = new RegExp(`\\{\\{\\s*${escapedVar}\\s*\\}\\}`, "g");
        out = out.replace(re, () => val);
      }
    }
    return out;
  }, [prompt, variables, varValues]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(resolvedContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleLike = async () => {
    if (!prompt || liking) return;
    if (!user) {
      router.push("/login");
      return;
    }

    setLiking(true);
    setActionError(null);
    try {
      const res = await apiFetch<{ liked: boolean; likes_count: number }>(
        `/prompts/${prompt.id}/like`,
        { method: "POST" }
      );
      setPrompt({
        ...prompt,
        liked_by_me: res.liked,
        likes_count: res.likes_count,
      });
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not update like."
      );
    } finally {
      setLiking(false);
    }
  };

  const handleToggleVisibility = async () => {
    if (!prompt || togglingVisibility) return;
    setTogglingVisibility(true);
    setActionError(null);
    try {
      const res = await apiFetch<{ data: Prompt }>(
        `/prompts/${prompt.id}/visibility`,
        { method: "PATCH" }
      );
      setPrompt((prev) =>
        prev ? { ...res.data, comments: prev.comments } : res.data
      );
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not update visibility."
      );
    } finally {
      setTogglingVisibility(false);
    }
  };

  const handleDuplicate = async () => {
    if (!prompt || duplicating) return;
    if (!user) {
      router.push("/login");
      return;
    }

    setDuplicating(true);
    setActionError(null);
    try {
      const res = await apiFetch<{ data: Prompt }>(
        `/prompts/${prompt.id}/duplicate`,
        { method: "POST" }
      );
      router.push(`/prompts/${res.data.id}/edit`);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not duplicate prompt."
      );
      setDuplicating(false);
    }
  };

  const handleDeletePrompt = async () => {
    if (!prompt || deletingPrompt) return;
    setDeletingPrompt(true);
    setActionError(null);
    try {
      await apiFetch(`/prompts/${prompt.id}`, { method: "DELETE" });
      router.push("/my-prompts");
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not delete prompt."
      );
      setDeletingPrompt(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt || !commentBody.trim()) return;

    setSubmittingComment(true);
    setCommentError(null);
    try {
      const res = await apiFetch<{ data: PromptComment }>(
        `/prompts/${prompt.id}/comments`,
        {
          method: "POST",
          body: JSON.stringify({ body: commentBody.trim() }),
        }
      );
      setPrompt({
        ...prompt,
        comments_count: prompt.comments_count + 1,
        comments: [res.data, ...(prompt.comments ?? [])],
      });
      setCommentBody("");
    } catch (err) {
      setCommentError(
        err instanceof Error ? err.message : "Could not post comment."
      );
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    if (!prompt) return;
    setCommentError(null);
    try {
      await apiFetch(`/comments/${commentId}`, { method: "DELETE" });
      setPrompt({
        ...prompt,
        comments_count: Math.max(0, prompt.comments_count - 1),
        comments: (prompt.comments ?? []).filter((c) => c.id !== commentId),
      });
    } catch (err) {
      setCommentError(
        err instanceof Error ? err.message : "Could not delete comment."
      );
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="h-64 rounded-xl border border-[#E5D9CC] bg-[#FFFDF9] animate-pulse" />
      </div>
    );
  }

  if (error || !prompt) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="rounded-xl border border-[#E5D9CC] bg-[#FFFDF9] p-6">
          <p className="text-sm font-medium text-[#B91C1C]">
            {error ?? "Prompt not found."}
          </p>
          <Link
            href="/explore"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#C83E26] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" weight="duotone" />
            Back to Explore
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = user?.id === prompt.owner.id;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Link
        href="/explore"
        className="inline-flex items-center gap-1.5 text-sm text-[#6E5F56] hover:text-[#1F1815] mb-6"
      >
        <ArrowLeft className="h-4 w-4" weight="duotone" />
        Back to Explore
      </Link>

      <article className="rounded-xl border border-[#E5D9CC] bg-[#FFFDF9] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <Link
            href={`/u/${prompt.owner.username}`}
            className="inline-flex items-center gap-3 group"
          >
            <Avatar
              name={prompt.owner.name}
              avatarUrl={prompt.owner.avatar_url}
              size="md"
            />
            <div>
              <div className="text-sm font-medium text-[#1F1815] group-hover:underline">
                {prompt.owner.name}
              </div>
              <div className="text-xs text-[#6E5F56]">
                @{prompt.owner.username} · {formatRelativeDate(prompt.created_at)}
              </div>
            </div>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 text-xs font-medium mr-2 ${
                prompt.visibility === "public"
                  ? "text-[#2A7247]"
                  : "text-[#6E5F56]"
              }`}
            >
              {prompt.visibility === "public" ? (
                <GlobeHemisphereWest className="h-4 w-4" weight="duotone" />
              ) : (
                <LockSimple className="h-4 w-4" weight="duotone" />
              )}
              {prompt.visibility === "public" ? "Public" : "Personal"}
            </span>

            {isOwner && (
              <>
                <button
                  type="button"
                  onClick={handleToggleVisibility}
                  disabled={togglingVisibility}
                  className="inline-flex h-8 items-center rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-2.5 text-xs font-medium text-[#1F1815] hover:bg-[#F7F0E7] disabled:opacity-60"
                >
                  {togglingVisibility
                    ? "Updating..."
                    : prompt.visibility === "public"
                      ? "Make personal"
                      : "Make public"}
                </button>
                <Link
                  href={`/prompts/${prompt.id}/edit`}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-2.5 text-xs font-medium text-[#1F1815] hover:bg-[#F7F0E7]"
                >
                  <PencilSimple className="h-3.5 w-3.5 text-[#6E5F56]" weight="duotone" />
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={handleDeletePrompt}
                  disabled={deletingPrompt}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-2.5 text-xs font-medium text-[#B91C1C] hover:bg-[#F7F0E7] disabled:opacity-60"
                >
                  <Trash className="h-3.5 w-3.5" weight="duotone" />
                  {deletingPrompt ? "Deleting..." : "Delete"}
                </button>
              </>
            )}
          </div>
        </div>

        {actionError && (
          <div className="mt-4 rounded-lg border border-[#F5C2C7] bg-[#FDF2F2] px-3 py-2 text-xs text-[#B91C1C]">
            {actionError}
          </div>
        )}

        <div className="mt-5">
          {prompt.category && (
            <div className="text-xs font-medium text-[#6E5F56] mb-1">
              {prompt.category}
            </div>
          )}
          <h1 className="text-2xl font-semibold tracking-tight text-[#1F1815]">
            {prompt.title}
          </h1>
          {prompt.description && (
            <p className="mt-2 text-sm text-[#6E5F56] leading-relaxed">
              {prompt.description}
            </p>
          )}
        </div>

        {variables.length > 0 && (
          <div className="mt-5 rounded-lg border border-[#E5D9CC] bg-[#F7F0E7] p-4">
            <div className="text-xs font-medium text-[#1F1815] mb-3">
              Fill variables before copying (optional)
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {variables.map((v) => (
                <div key={v}>
                  <label
                    htmlFor={`var-${v}`}
                    className="block font-mono text-xs text-[#6E5F56] mb-1"
                  >
                    {`{{${v}}}`}
                  </label>
                  <input
                    id={`var-${v}`}
                    type="text"
                    value={varValues[v] ?? ""}
                    onChange={(e) =>
                      setVarValues((prev) => ({ ...prev, [v]: e.target.value }))
                    }
                    placeholder={`Value for ${v}`}
                    className="h-8 w-full rounded-md border border-[#E5D9CC] bg-[#FFFDF9] px-2.5 text-xs text-[#1F1815] focus:border-[#C83E26] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-5 rounded-lg border border-[#E5D9CC] bg-[#F7F0E7] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#E5D9CC]">
            <div className="inline-flex rounded-md border border-[#E5D9CC] bg-[#FFFDF9] p-0.5">
              <button
                type="button"
                onClick={() => setContentView("formatted")}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  contentView === "formatted"
                    ? "bg-[#1F1815] text-white"
                    : "text-[#6E5F56] hover:text-[#1F1815]"
                }`}
              >
                Formatted
              </button>
              <button
                type="button"
                onClick={() => setContentView("raw")}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  contentView === "raw"
                    ? "bg-[#1F1815] text-white"
                    : "text-[#6E5F56] hover:text-[#1F1815]"
                }`}
              >
                Raw
              </button>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E5D9CC] bg-[#FFFDF9] px-3 text-xs font-medium text-[#1F1815] hover:bg-[#EFE4D6]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#2A7247]" weight="bold" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#6E5F56]" weight="duotone" />
                  <span>Copy prompt</span>
                </>
              )}
            </button>
          </div>
          {contentView === "formatted" ? (
            <PromptPreview content={resolvedContent} />
          ) : (
            <pre className="font-mono text-sm text-[#1F1815] leading-relaxed whitespace-pre-wrap">
              {resolvedContent}
            </pre>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3 pt-4 border-t border-[#E5D9CC]">
          <button
            type="button"
            onClick={handleLike}
            disabled={liking}
            className={`inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors disabled:opacity-60 ${
              prompt.liked_by_me
                ? "border-[#C83E26] text-[#C83E26] bg-[#FFFDF9]"
                : "border-[#E5D9CC] text-[#1F1815] bg-[#FFFDF9] hover:bg-[#F7F0E7]"
            }`}
          >
            <Heart
              className="h-4 w-4"
              weight={prompt.liked_by_me ? "fill" : "duotone"}
            />
            <span>{prompt.liked_by_me ? "Liked" : "Like"}</span>
            <span className="text-[#6E5F56]">{prompt.likes_count}</span>
          </button>

          <button
            type="button"
            onClick={handleDuplicate}
            disabled={duplicating}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-3 text-sm font-medium text-[#1F1815] hover:bg-[#F7F0E7] disabled:opacity-60"
          >
            <CopySimple className="h-4 w-4 text-[#6E5F56]" weight="duotone" />
            <span>{duplicating ? "Duplicating..." : "Duplicate to my prompts"}</span>
          </button>
        </div>
      </article>

      <section id="comments" className="mt-8">
        <h2 className="text-lg font-semibold text-[#1F1815]">
          Comments ({prompt.comments_count})
        </h2>

        {user ? (
          <form onSubmit={handleAddComment} className="mt-4 space-y-3">
            {commentError && (
              <p className="text-sm text-[#B91C1C]">{commentError}</p>
            )}
            <textarea
              rows={3}
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              placeholder="Share feedback or how you adapted this prompt"
              className="w-full rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] p-3 text-sm text-[#1F1815] placeholder:text-[#6E5F56]/60 focus:border-[#C83E26] focus:outline-none"
              required
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submittingComment}
                className="inline-flex h-9 items-center rounded-lg bg-[#C83E26] px-4 text-sm font-medium text-white hover:bg-[#AC311B] disabled:opacity-60"
              >
                {submittingComment ? "Posting..." : "Post comment"}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-4 rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] p-4 text-sm text-[#6E5F56]">
            <Link href="/login" className="font-medium text-[#C83E26] hover:underline">
              Sign in
            </Link>{" "}
            to leave a comment or like this prompt.
          </div>
        )}

        <div className="mt-6 space-y-3">
          {(prompt.comments ?? []).length === 0 ? (
            <p className="text-sm text-[#6E5F56]">No comments yet.</p>
          ) : (
            (prompt.comments ?? []).map((comment) => {
              const canDelete =
                user &&
                (user.id === comment.author.id || user.id === prompt.owner.id);

              return (
                <div
                  key={comment.id}
                  className="rounded-xl border border-[#E5D9CC] bg-[#FFFDF9] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      href={`/u/${comment.author.username}`}
                      className="inline-flex items-center gap-2.5 group"
                    >
                      <Avatar
                        name={comment.author.name}
                        avatarUrl={comment.author.avatar_url}
                        size="sm"
                      />
                      <div className="text-sm">
                        <span className="font-medium text-[#1F1815] group-hover:underline">
                          {comment.author.name}
                        </span>
                        <span className="ml-2 text-xs text-[#6E5F56]">
                          @{comment.author.username} ·{" "}
                          {formatRelativeDate(comment.created_at)}
                        </span>
                      </div>
                    </Link>

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDeleteComment(comment.id)}
                        className="text-xs font-medium text-[#6E5F56] hover:text-[#B91C1C]"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                  <p className="mt-2.5 text-sm text-[#1F1815] leading-relaxed whitespace-pre-wrap">
                    {comment.body}
                  </p>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
