"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, apiFetch } from "@/lib/api";
import type { User } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { Avatar } from "@/components/Avatar";

export default function ProfileSettingsPage() {
  const { user, loading, setUser } = useAuth();
  const router = useRouter();

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");

  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    } else if (user) {
      setName(user.name);
      setUsername(user.username);
      setBio(user.bio ?? "");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return null;
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      const res = await apiFetch<{ user: User }>("/profile", {
        method: "PATCH",
        body: JSON.stringify({
          name: name.trim(),
          username: username.trim(),
          bio: bio.trim() || null,
        }),
      });
      setUser(res.user);
      setMessage("Profile updated.");
    } catch (err) {
      if (err instanceof ApiError && err.errors) {
        const first = Object.values(err.errors)[0];
        setError(first?.[0] ?? err.message);
      } else {
        setError(
          err instanceof Error ? err.message : "Could not update profile."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAvatar(true);
    setError(null);
    setMessage(null);

    try {
      const formData = new FormData();
      formData.append("avatar", file);
      const res = await apiFetch<{ user: User }>("/profile/avatar", {
        method: "POST",
        body: formData,
      });
      setUser(res.user);
      setMessage("Profile picture updated.");
    } catch (err) {
      if (err instanceof ApiError && err.errors?.avatar?.[0]) {
        setError(err.errors.avatar[0]);
      } else {
        setError(
          err instanceof Error ? err.message : "Could not upload image."
        );
      }
    } finally {
      setUploadingAvatar(false);
      e.target.value = "";
    }
  };

  const handleRemoveAvatar = async () => {
    setUploadingAvatar(true);
    setError(null);
    setMessage(null);
    try {
      const res = await apiFetch<{ user: User }>("/profile/avatar", {
        method: "DELETE",
      });
      setUser(res.user);
      setMessage("Profile picture removed.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not remove image."
      );
    } finally {
      setUploadingAvatar(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight text-[#1F1815]">
        Profile settings
      </h1>
      <p className="mt-1 text-sm text-[#6E5F56]">
        Your name and profile picture appear on prompts you publish and comments you post.
      </p>

      {message && (
        <div className="mt-5 rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-4 py-3 text-sm text-[#2A7247]">
          {message}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-4 py-3 text-sm text-[#B91C1C]"
        >
          {error}
        </div>
      )}

      <div className="mt-6 rounded-xl border border-[#E5D9CC] bg-[#FFFDF9] p-6">
        <h2 className="text-sm font-medium text-[#1F1815]">Profile picture</h2>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <Avatar name={user.name} avatarUrl={user.avatar_url} size="lg" />
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-3.5 text-sm font-medium text-[#1F1815] hover:bg-[#F7F0E7]">
              <span>{uploadingAvatar ? "Uploading..." : "Upload photo"}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleAvatarChange}
                disabled={uploadingAvatar}
                className="sr-only"
              />
            </label>
            {user.avatar_url && (
              <button
                type="button"
                onClick={handleRemoveAvatar}
                disabled={uploadingAvatar}
                className="inline-flex h-9 items-center rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-3.5 text-sm font-medium text-[#B91C1C] hover:bg-[#F7F0E7]"
              >
                Remove
              </button>
            )}
          </div>
        </div>
        <p className="mt-2 text-xs text-[#6E5F56]">
          JPG, PNG, or WebP up to 2 MB.
        </p>
      </div>

      <form
        onSubmit={handleSaveProfile}
        className="mt-6 rounded-xl border border-[#E5D9CC] bg-[#FFFDF9] p-6 space-y-4"
      >
        <div>
          <label
            htmlFor="settings-name"
            className="block text-sm font-medium text-[#1F1815] mb-1.5"
          >
            Display name
          </label>
          <input
            id="settings-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-9 w-full rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-3 text-sm text-[#1F1815] focus:border-[#C83E26] focus:outline-none"
            required
          />
        </div>

        <div>
          <label
            htmlFor="settings-username"
            className="block text-sm font-medium text-[#1F1815] mb-1.5"
          >
            Username
          </label>
          <input
            id="settings-username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="h-9 w-full rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-3 text-sm text-[#1F1815] focus:border-[#C83E26] focus:outline-none"
            required
          />
        </div>

        <div>
          <label
            htmlFor="settings-bio"
            className="block text-sm font-medium text-[#1F1815] mb-1.5"
          >
            Bio
          </label>
          <textarea
            id="settings-bio"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="What kind of prompts do you write or collect?"
            className="w-full rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] p-3 text-sm text-[#1F1815] focus:border-[#C83E26] focus:outline-none"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-9 items-center rounded-lg bg-[#C83E26] px-4 text-sm font-medium text-white hover:bg-[#AC311B] disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
