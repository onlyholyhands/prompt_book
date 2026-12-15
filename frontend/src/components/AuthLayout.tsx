import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BracketsCurly,
  GlobeHemisphereWest,
  LockSimple,
} from "@phosphor-icons/react/dist/ssr";

interface AuthLayoutProps {
  heading: string;
  subheading: string;
  children: React.ReactNode;
}

export function AuthLayout({ heading, subheading, children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#FAF5EF] text-[#1F1815]">
      {/* Left panel: warm tomato-chili gradient + editorial write-up & visual */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#231410] via-[#6B2418] to-[#C83E26] p-12 text-[#FAF5EF]">
        <div className="relative z-10 flex items-center justify-between">
          <Link
            href="/"
            className="text-lg font-semibold tracking-tight text-[#FAF5EF]"
          >
            Promptbook
          </Link>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#FAF5EF]/80 hover:text-[#FAF5EF] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" weight="bold" />
            <span>Explore prompts</span>
          </Link>
        </div>

        {/* Center editorial graphic + write-up */}
        <div className="relative z-10 my-auto max-w-lg">
          <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
            <div className="flex items-center justify-between text-xs text-[#FAF5EF]/80 pb-3 border-b border-white/15">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <BracketsCurly className="h-4 w-4" weight="duotone" />
                Prompt template
              </span>
              <span className="inline-flex items-center gap-1.5">
                <LockSimple className="h-3.5 w-3.5" weight="duotone" />
                Personal by default
              </span>
            </div>

            <pre className="mt-3 font-mono text-xs leading-relaxed text-[#FAF5EF]/95 whitespace-pre-wrap">
              {`Summarize {{document}} for {{audience}}.\n\nFocus on:\n1. Key decisions made\n2. Open risks and owners\n3. Immediate next steps`}
            </pre>

            <div className="mt-4 flex items-center justify-between pt-3 border-t border-white/15 text-xs text-[#FAF5EF]/80">
              <span>Ready to share anytime</span>
              <span className="inline-flex items-center gap-1 text-[#FAF5EF]">
                <GlobeHemisphereWest className="h-3.5 w-3.5" weight="duotone" />
                Toggle public
              </span>
            </div>
          </div>

          <h2 className="mt-8 text-3xl font-semibold tracking-tight leading-tight text-[#FAF5EF]">
            Your prompts, organized in one calm workspace.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#FAF5EF]/80">
            Draft privately with reusable variables, publish the prompts you
            want to share, and gather likes and feedback from the community.
          </p>
        </div>

        <div className="relative z-10 text-xs text-[#FAF5EF]/65">
          Promptbook — Web prompt library
        </div>
      </div>

      {/* Right panel: form */}
      <div className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16">
        <div className="flex items-center justify-between lg:justify-end">
          <Link
            href="/"
            className="text-base font-semibold tracking-tight text-[#1F1815] lg:hidden"
          >
            Promptbook
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6E5F56] hover:text-[#1F1815] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" weight="duotone" />
            <span>Back to home</span>
          </Link>
        </div>

        <div className="mx-auto w-full max-w-md py-10">
          <h1 className="text-2xl font-semibold tracking-tight text-[#1F1815]">
            {heading}
          </h1>
          <p className="mt-1.5 text-sm text-[#6E5F56]">{subheading}</p>

          <div className="mt-7">{children}</div>
        </div>

        <div className="text-center text-xs text-[#6E5F56] lg:text-left">
          <Link href="/explore" className="hover:text-[#1F1815] underline">
            Browse public prompts without an account
          </Link>
        </div>
      </div>
    </div>
  );
}
