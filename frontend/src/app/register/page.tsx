"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { AuthLayout } from "@/components/AuthLayout";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await register({
        name,
        username,
        email,
        password,
        password_confirmation: passwordConfirmation,
      });
      router.push("/my-prompts");
    } catch (err) {
      if (err instanceof ApiError && err.errors) {
        const firstField = Object.values(err.errors)[0];
        setError(firstField?.[0] ?? err.message);
      } else {
        setError(
          err instanceof Error ? err.message : "Could not create account."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      heading="Create your account"
      subheading="Set up your profile to save personal prompts and publish to the community."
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
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-[#1F1815] mb-1.5"
              >
                Display name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Maya Lin"
                className="h-10 w-full rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-3 text-sm text-[#1F1815] placeholder:text-[#6E5F56]/60 focus:border-[#C83E26] focus:outline-none"
                required
              />
            </div>

            <div>
              <label
                htmlFor="username"
                className="block text-sm font-medium text-[#1F1815] mb-1.5"
              >
                Username
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="mayalin"
                className="h-10 w-full rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-3 text-sm text-[#1F1815] placeholder:text-[#6E5F56]/60 focus:border-[#C83E26] focus:outline-none"
                required
              />
            </div>
          </div>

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

          <div className="grid gap-4 sm:grid-cols-2">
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
                minLength={8}
                required
              />
            </div>

            <div>
              <label
                htmlFor="password_confirmation"
                className="block text-sm font-medium text-[#1F1815] mb-1.5"
              >
                Confirm password
              </label>
              <input
                id="password_confirmation"
                type="password"
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-3 text-sm text-[#1F1815] focus:border-[#C83E26] focus:outline-none"
                minLength={8}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-[#C83E26] px-4 text-sm font-medium text-white hover:bg-[#AC311B] transition-colors disabled:opacity-60"
          >
            {submitting ? "Creating account..." : "Create account"}
          </button>
        </form>
      </div>

      <p className="mt-5 text-center text-sm text-[#6E5F56]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-[#C83E26] hover:underline"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
