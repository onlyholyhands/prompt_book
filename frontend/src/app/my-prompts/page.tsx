"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { apiFetch } from "@/lib/api";
import type { Prompt } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { PromptCard } from "@/components/PromptCard";

type VisibilityFilter = "all" | "personal" | "public";

export default function MyPromptsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<VisibilityFilter>("all");
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  const loadMine = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filter !== "all") params.set("visibility", filter);
      if (query.trim()) params.set("q", query.trim());

      const res = await apiFetch<{ data: Prompt[] }>(
        `/my/prompts?${params.toString()}`
      );
      setPrompts(res.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load your prompts."
      );
    } finally {
      setLoading(false);
    }
  }, [user, filter, query]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadMine();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadMine]);

  const handleVisibilityToggle = async (promptId: number) => {
    const res = await apiFetch<{ data: Prompt }>(
      `/prompts/${promptId}/visibility`,
      { method: "PATCH" }
    );
    setPrompts((prev) => {
      const updated = prev.map((p) => (p.id === promptId ? res.data : p));
      if (filter !== "all") {
        return updated.filter((p) => p.visibility === filter);
      }
      return updated;
    });
  };

  const handleLikeToggle = async (promptId: number) => {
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

  if (authLoading || !user) {
    return null;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1F1815]">
            My prompts
          </h1>
          <p className="mt-1 text-sm text-[#6E5F56]">
            Personal prompts are private to you until you switch them to public.
          </p>
        </div>

        <Link
          href="/prompts/new"
          className="inline-flex h-9 items-center self-start rounded-lg bg-[#C83E26] px-4 text-sm font-medium text-white hover:bg-[#AC311B] transition-colors"
        >
          New prompt
        </Link>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] p-0.5 self-start">
          {(["all", "personal", "public"] as VisibilityFilter[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`h-8 rounded-md px-3 text-sm font-medium capitalize transition-colors ${
                filter === tab
                  ? "bg-[#1F1815] text-white"
                  : "text-[#6E5F56] hover:text-[#1F1815]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <MagnifyingGlass
            className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#6E5F56]"
            weight="duotone"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your prompts"
            className="h-9 w-full rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] pl-9 pr-3 text-sm text-[#1F1815] placeholder:text-[#6E5F56]/60 focus:border-[#C83E26] focus:outline-none"
          />
        </div>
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
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-60 rounded-xl border border-[#E5D9CC] bg-[#FFFDF9] p-5 animate-pulse"
              />
            ))}
          </div>
        ) : prompts.length === 0 ? (
          <div className="rounded-xl border border-[#E5D9CC] bg-[#FFFDF9] p-8 text-center">
            <p className="text-sm font-medium text-[#1F1815]">
              No prompts in this view yet.
            </p>
            <p className="mt-1 text-sm text-[#6E5F56]">
              Draft a personal prompt or publish one for others to use.
            </p>
            <Link
              href="/prompts/new"
              className="mt-4 inline-flex h-9 items-center rounded-lg bg-[#C83E26] px-4 text-sm font-medium text-white hover:bg-[#AC311B] transition-colors"
            >
              Create your first prompt
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {prompts.map((prompt) => (
              <PromptCard
                key={prompt.id}
                prompt={prompt}
                showVisibility
                onLikeToggle={handleLikeToggle}
                onVisibilityToggle={handleVisibilityToggle}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
