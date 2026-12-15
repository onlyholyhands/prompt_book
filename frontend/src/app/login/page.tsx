"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { AuthLayout } from "@/components/AuthLayout";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      router.push("/my-prompts");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      heading="Sign in to Promptbook"
      subheading="Access your personal prompts, likes, and comments."
    >
      <div className="rounded-xl border border-[#E5D9CC] bg-[#FFFDF9] p-6">
        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-[#E5D9CC] bg-[#F7F0E7] px-3 py-2 text-sm text-[#B91C1C]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-[#1F1815] mb-1.5"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-10 w-full rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-3 text-sm text-[#1F1815] placeholder:text-[#6E5F56]/60 focus:border-[#C83E26] focus:outline-none"
              required
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-[#1F1815] mb-1.5"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-3 text-sm text-[#1F1815] focus:border-[#C83E26] focus:outline-none"
              required
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-[#C83E26] px-4 text-sm font-medium text-white hover:bg-[#AC311B] transition-colors disabled:opacity-60"
          >
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>

      <p className="mt-5 text-center text-sm text-[#6E5F56]">
        New to Promptbook?{" "}
        <Link
          href="/register"
          className="font-medium text-[#C83E26] hover:underline"
        >
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
