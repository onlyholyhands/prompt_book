"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import type { Prompt } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import {
  PromptEditor,
  type PromptFormValues,
} from "@/components/PromptEditor";

export default function NewPromptPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return null;
  }

  const handleCreate = async (values: PromptFormValues) => {
    const res = await apiFetch<{ data: Prompt }>("/prompts", {
      method: "POST",
      body: JSON.stringify({
        title: values.title,
        description: values.description || null,
        category: values.category || null,
        visibility: values.visibility,
        content: values.content,
      }),
    });
    router.push(`/prompts/${res.data.id}`);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-[#1F1815]">
          New prompt
        </h1>
        <p className="mt-1 text-sm text-[#6E5F56]">
          New prompts default to personal visibility. You can make them public now or later.
        </p>
      </div>

      <div className="rounded-xl border border-[#E5D9CC] bg-[#FFFDF9] p-6">
        <PromptEditor
          submitLabel="Save prompt"
          onSubmit={handleCreate}
          onCancel={() => router.back()}
        />
      </div>
    </div>
  );
}
