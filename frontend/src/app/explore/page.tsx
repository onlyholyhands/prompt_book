"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { apiFetch, PROMPT_CATEGORIES } from "@/lib/api";
import type { PaginatedPrompts, Prompt } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { PromptCard } from "@/components/PromptCard";

export default function ExplorePage() {
  const { user } = useAuth();
  const router = useRouter();

  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<"latest" | "popular">("latest");
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  const loadPrompts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (category) params.set("category", category);
      params.set("sort", sort);
      params.set("page", String(page));

      const res = await apiFetch<PaginatedPrompts>(
        `/prompts?${params.toString()}`
      );
      setPrompts(res.data);
      setLastPage(res.meta.last_page);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load prompts."
      );
    } finally {
      setLoading(false);
    }
  }, [query, category, sort, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadPrompts();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadPrompts]);

  const handleLikeToggle = async (promptId: number) => {
    if (!user) {
      router.push("/login");
      return;
    }

    const res = await apiFetch<{ liked: boolean; likes_count: number }>(
      `/prompts/${promptId}/like`,
      { method: "POST" }
    );

    setPrompts((prev) =>
      prev.map((p) =>
        p.id === promptId
          ? { ...p, liked_by_me: res.liked, likes_count: res.likes_count }
          : p
      )
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1F1815]">
            Explore prompts
          </h1>
          <p className="mt-1 text-sm text-[#6E5F56]">
            Browse, copy, and discuss prompts shared by the community.
          </p>
        </div>

        {user && (
          <Link
            href="/prompts/new"
            className="inline-flex h-9 items-center self-start rounded-lg bg-[#C83E26] px-4 text-sm font-medium text-white hover:bg-[#AC311B] transition-colors"
          >
            Create prompt
          </Link>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <MagnifyingGlass
            className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#6E5F56]"
            weight="duotone"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search prompts by title, summary, or content"
            className="h-9 w-full rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] pl-9 pr-3 text-sm text-[#1F1815] placeholder:text-[#6E5F56]/60 focus:border-[#C83E26] focus:outline-none"
          />
        </div>

        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by category"
          className="h-9 rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-3 text-sm text-[#1F1815] focus:border-[#C83E26] focus:outline-none"
        >
          <option value="">All categories</option>
          {PROMPT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value as "latest" | "popular");
            setPage(1);
          }}
          aria-label="Sort prompts"
          className="h-9 rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-3 text-sm text-[#1F1815] focus:border-[#C83E26] focus:outline-none"
        >
          <option value="latest">Latest</option>
          <option value="popular">Most liked</option>
        </select>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] p-4 text-sm text-[#B91C1C]"
        >
          {error}
        </div>
      )}

      <div className="mt-6">
        {loading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-64 rounded-xl border border-[#E5D9CC] bg-[#FFFDF9] p-5 animate-pulse"
              />
            ))}
          </div>
        ) : prompts.length === 0 ? (
          <div className="rounded-xl border border-[#E5D9CC] bg-[#FFFDF9] p-8 text-center">
            <p className="text-sm font-medium text-[#1F1815]">
              No matching public prompts found.
            </p>
            <p className="mt-1 text-sm text-[#6E5F56]">
              Try clearing your search filters or share a new prompt.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {prompts.map((prompt) => (
              <PromptCard
                key={prompt.id}
                prompt={prompt}
                onLikeToggle={handleLikeToggle}
              />
            ))}
          </div>
        )}
      </div>

      {lastPage > 1 && (
        <div className="mt-8 flex items-center justify-between border-t border-[#E5D9CC] pt-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex h-9 items-center rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-3.5 text-sm font-medium text-[#1F1815] hover:bg-[#F7F0E7] disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-[#6E5F56]">
            Page {page} of {lastPage}
          </span>
          <button
            type="button"
            disabled={page >= lastPage}
            onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
            className="inline-flex h-9 items-center rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-3.5 text-sm font-medium text-[#1F1815] hover:bg-[#F7F0E7] disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
