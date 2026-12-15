"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ChatCircle,
  Check,
  Copy,
  GlobeHemisphereWest,
  Heart,
  LockSimple,
} from "@phosphor-icons/react";
import type { Prompt } from "@/lib/types";
import { formatRelativeDate } from "@/lib/api";
import { Avatar } from "@/components/Avatar";
import { PromptPreview } from "@/components/PromptPreview";

interface PromptCardProps {
  prompt: Prompt;
  showVisibility?: boolean;
  onLikeToggle?: (promptId: number) => Promise<void>;
  onVisibilityToggle?: (promptId: number) => Promise<void>;
}

export function PromptCard({
  prompt,
  showVisibility = false,
  onLikeToggle,
  onVisibilityToggle,
}: PromptCardProps) {
  const [copied, setCopied] = useState(false);
  const [liking, setLiking] = useState(false);
  const [togglingVis, setTogglingVis] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(prompt.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleLike = async () => {
    if (!onLikeToggle || liking) return;
    setLiking(true);
    try {
      await onLikeToggle(prompt.id);
    } finally {
      setLiking(false);
    }
  };

  const handleToggleVis = async () => {
    if (!onVisibilityToggle || togglingVis) return;
    setTogglingVis(true);
    try {
      await onVisibilityToggle(prompt.id);
    } finally {
      setTogglingVis(false);
    }
  };

  return (
    <article className="flex h-full flex-col justify-between rounded-xl border border-[#E5D9CC] bg-[#FFFDF9] p-5 transition-colors hover:border-[#D4C3B0]">
      <div>
        <div className="flex items-start justify-between gap-3">
          <Link
            href={`/u/${prompt.owner.username}`}
            className="inline-flex min-w-0 items-center gap-2.5 group"
          >
            <Avatar
              name={prompt.owner.name}
              avatarUrl={prompt.owner.avatar_url}
              size="sm"
            />
            <div className="min-w-0">
              <div className="truncate text-sm font-medium text-[#1F1815] group-hover:underline">
                {prompt.owner.name}
              </div>
              <div className="truncate text-xs text-[#6E5F56]">
                @{prompt.owner.username} · {formatRelativeDate(prompt.created_at)}
              </div>
            </div>
          </Link>

          <div className="flex shrink-0 flex-col items-end gap-1 text-xs">
            {prompt.category && (
              <span className="font-medium text-[#6E5F56]">
                {prompt.category}
              </span>
            )}
            {showVisibility && (
              <span
                className={`inline-flex items-center gap-1 font-medium ${
                  prompt.visibility === "public"
                    ? "text-[#2A7247]"
                    : "text-[#6E5F56]"
                }`}
              >
                {prompt.visibility === "public" ? (
                  <GlobeHemisphereWest className="h-3.5 w-3.5" weight="duotone" />
                ) : (
                  <LockSimple className="h-3.5 w-3.5" weight="duotone" />
                )}
                {prompt.visibility === "public" ? "Public" : "Personal"}
              </span>
            )}
          </div>
        </div>

        <Link href={`/prompts/${prompt.id}`} className="mt-4 block group">
          <h2 className="text-base font-semibold leading-snug text-[#1F1815] group-hover:text-[#C83E26] transition-colors line-clamp-2">
            {prompt.title}
          </h2>
          {prompt.description && (
            <p className="mt-1.5 text-sm text-[#6E5F56] leading-relaxed line-clamp-2">
              {prompt.description}
            </p>
          )}
        </Link>

        <div className="mt-3.5 h-24 overflow-hidden rounded-lg border border-[#E5D9CC] bg-[#F7F0E7] p-3">
          <PromptPreview content={prompt.content} />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E5D9CC]">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={handleLike}
            disabled={!onLikeToggle || liking}
            className={`inline-flex items-center gap-1.5 text-sm transition-colors ${
              prompt.liked_by_me
                ? "text-[#C83E26] font-medium"
                : "text-[#6E5F56] hover:text-[#1F1815]"
            } disabled:opacity-60`}
            aria-label={prompt.liked_by_me ? "Unlike prompt" : "Like prompt"}
          >
            <Heart
              className="h-4 w-4"
              weight={prompt.liked_by_me ? "fill" : "duotone"}
            />
            <span>{prompt.likes_count}</span>
          </button>

          <Link
            href={`/prompts/${prompt.id}#comments`}
            className="inline-flex items-center gap-1.5 text-sm text-[#6E5F56] hover:text-[#1F1815] transition-colors"
          >
            <ChatCircle className="h-4 w-4" weight="duotone" />
            <span>{prompt.comments_count}</span>
          </Link>
        </div>

        <div className="flex items-center gap-1.5">
          {onVisibilityToggle && (
            <button
              type="button"
              onClick={handleToggleVis}
              disabled={togglingVis}
              className="inline-flex h-8 items-center rounded-md border border-[#E5D9CC] bg-[#FFFDF9] px-2.5 text-xs font-medium text-[#1F1815] hover:bg-[#F7F0E7] transition-colors disabled:opacity-60"
            >
              {prompt.visibility === "public"
                ? "Make personal"
                : "Make public"}
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E5D9CC] bg-[#FFFDF9] px-2.5 text-xs font-medium text-[#1F1815] hover:bg-[#F7F0E7] transition-colors"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#2A7247]" weight="bold" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[#6E5F56]" weight="duotone" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
