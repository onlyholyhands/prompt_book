"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import type { ProfileResponse, Prompt } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { Avatar } from "@/components/Avatar";
import { PromptCard } from "@/components/PromptCard";

export default function UserProfilePage() {
  const params = useParams<{ username: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [data, setData] = useState<ProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<ProfileResponse>(
        `/profiles/${params.username}`
      );
      setData(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load profile."
      );
    } finally {
      setLoading(false);
    }
  }, [params.username]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleLikeToggle = async (promptId: number) => {
    if (!user) {
      router.push("/login");
      return;
    }
    const res = await apiFetch<{ liked: boolean; likes_count: number }>(
      `/prompts/${promptId}/like`,
      { method: "POST" }
    );
    setData((prev) =>
      prev
        ? {
            ...prev,
            prompts: prev.prompts.map((p) =>
              p.id === promptId
                ? { ...p, liked_by_me: res.liked, likes_count: res.likes_count }
                : p
            ),
          }
        : prev
    );
  };

  const handleVisibilityToggle = async (promptId: number) => {
    const res = await apiFetch<{ data: Prompt }>(
      `/prompts/${promptId}/visibility`,
      { method: "PATCH" }
    );
    setData((prev) =>
      prev
        ? {
            ...prev,
            prompts: prev.prompts.map((p) =>
              p.id === promptId ? res.data : p
            ),
          }
        : prev
    );
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-32 rounded-xl border border-[#E5D9CC] bg-[#FFFDF9] animate-pulse" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-[#E5D9CC] bg-[#FFFDF9] p-6 text-sm text-[#B91C1C]">
          {error ?? "Profile not found."}
        </div>
      </div>
    );
  }

  const { profile, prompts } = data;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-[#E5D9CC] bg-[#FFFDF9] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar
              name={profile.name}
              avatarUrl={profile.avatar_url}
              size="lg"
            />
            <div>
              <h1 className="text-xl font-semibold text-[#1F1815]">
                {profile.name}
              </h1>
              <p className="text-sm text-[#6E5F56]">@{profile.username}</p>
              {profile.bio && (
                <p className="mt-2 max-w-xl text-sm text-[#1F1815] leading-relaxed">
                  {profile.bio}
                </p>
              )}
            </div>
          </div>

          {profile.is_owner && (
            <Link
              href="/settings/profile"
              className="inline-flex h-9 items-center self-start rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-3.5 text-sm font-medium text-[#1F1815] hover:bg-[#F7F0E7]"
            >
              Edit profile
            </Link>
          )}
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold text-[#1F1815] mb-4">
          {profile.is_owner ? "Prompts" : "Public prompts"} ({prompts.length})
        </h2>

        {prompts.length === 0 ? (
          <div className="rounded-xl border border-[#E5D9CC] bg-[#FFFDF9] p-8 text-center text-sm text-[#6E5F56]">
            No prompts to show yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {prompts.map((prompt) => (
              <PromptCard
                key={prompt.id}
                prompt={prompt}
                showVisibility={profile.is_owner}
                onLikeToggle={handleLikeToggle}
                onVisibilityToggle={
                  profile.is_owner ? handleVisibilityToggle : undefined
                }
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
