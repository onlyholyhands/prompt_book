"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import type { Prompt } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import {
  PromptEditor,
  type PromptFormValues,
} from "@/components/PromptEditor";

export default function EditPromptPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    apiFetch<{ data: Prompt }>(`/prompts/${params.id}`)
      .then((res) => {
        if (res.data.owner.id !== user.id) {
          setError("You do not have permission to edit this prompt.");
        } else {
          setPrompt(res.data);
        }
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Could not load prompt.");
      })
      .finally(() => setLoading(false));
  }, [params.id, user]);

  if (authLoading || !user || loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="h-64 rounded-xl border border-[#E5D9CC] bg-[#FFFDF9] animate-pulse" />
      </div>
    );
  }

  if (error || !prompt) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="rounded-xl border border-[#E5D9CC] bg-[#FFFDF9] p-6 text-sm text-[#B91C1C]">
          {error ?? "Prompt not found."}
        </div>
      </div>
    );
  }

  const handleUpdate = async (values: PromptFormValues) => {
    await apiFetch(`/prompts/${prompt.id}`, {
      method: "PATCH",
      body: JSON.stringify({
        title: values.title,
        description: values.description || null,
        category: values.category || null,
        visibility: values.visibility,
        content: values.content,
      }),
    });
    router.push(`/prompts/${prompt.id}`);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-[#1F1815]">
          Edit prompt
        </h1>
      </div>

      <div className="rounded-xl border border-[#E5D9CC] bg-[#FFFDF9] p-6">
        <PromptEditor
          initialValues={{
            title: prompt.title,
            description: prompt.description ?? "",
            category: prompt.category ?? "",
            visibility: prompt.visibility,
            content: prompt.content,
          }}
          submitLabel="Save changes"
          onSubmit={handleUpdate}
          onCancel={() => router.back()}
        />
      </div>
    </div>
  );
}
