"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  BracketsCurly,
  ChatCircle,
  Check,
  Compass,
  Copy,
  GlobeHemisphereWest,
  Heart,
  LockSimple,
  NotePencil,
  UserCircle,
} from "@phosphor-icons/react";
import { apiFetch } from "@/lib/api";
import type { PaginatedPrompts, Prompt } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { Avatar } from "@/components/Avatar";

gsap.registerPlugin(ScrollTrigger);

const SCRUB_STATEMENT =
  "Great prompts deserve a real home—structured with variables, private while you iterate, and ready to share when they click.";

export default function LandingPage() {
  const { user } = useAuth();
  const rootRef = useRef<HTMLDivElement | null>(null);

  const [mounted, setMounted] = useState(false);
  const [heroVisibility, setHeroVisibility] = useState<"personal" | "public">(
    "personal"
  );
  const [heroTopic, setHeroTopic] = useState("Q3 API migration");
  const [heroCopied, setHeroCopied] = useState(false);
  const [featuredPrompts, setFeaturedPrompts] = useState<Prompt[]>([]);

  useEffect(() => {
    setMounted(true);
    apiFetch<PaginatedPrompts>("/prompts?sort=popular&page=1")
      .then((res) => setFeaturedPrompts(res.data.slice(0, 3)))
      .catch(() => {
        // Gracefully show empty state if API is offline
      });
  }, []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      // Hero entrance stagger
      gsap.from(".hero-stagger", {
        y: 28,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
      });

      // Hero interactive bezel card entrance
      gsap.from(".hero-card-bezel", {
        y: 36,
        scale: 0.97,
        opacity: 0,
        duration: 1,
        delay: 0.2,
        ease: "power3.out",
        clearProps: "transform",
      });

      // Scrubbing editorial statement words
      gsap.fromTo(
        ".scrub-word",
        { opacity: 0.18 },
        {
          opacity: 1,
          stagger: 0.06,
          ease: "none",
          scrollTrigger: {
            trigger: ".scrub-section",
            start: "top 78%",
            end: "bottom 55%",
            scrub: true,
          },
        }
      );

      // Bento cards reveal
      gsap.from(".bento-card", {
        y: 32,
        opacity: 0,
        duration: 0.75,
        stagger: 0.12,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".bento-grid",
          start: "top 80%",
          once: true,
        },
      });

      // Pinned workflow cards on desktop
      ScrollTrigger.matchMedia({
        "(min-width: 1024px)": function () {
          ScrollTrigger.create({
            trigger: ".workflow-section",
            start: "top 110px",
            end: "bottom 70%",
            pin: ".workflow-pinned",
            pinSpacing: false,
          });
        },
      });

      gsap.from(".workflow-step", {
        y: 28,
        opacity: 0,
        duration: 0.7,
        stagger: 0.14,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".workflow-steps",
          start: "top 80%",
          once: true,
        },
      });

      // Live community cards reveal
      gsap.from(".community-card", {
        y: 24,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".community-grid",
          start: "top 82%",
          once: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const resolvedHeroPrompt = `Act as a senior systems engineer reviewing the technical spec for ${
    heroTopic.trim() || "{{topic}}"
  }.\n\nList:\n1. Unstated assumptions\n2. Failure modes and rollback risks\n3. Missing observability checks`;

  const handleHeroCopy = async () => {
    await navigator.clipboard.writeText(resolvedHeroPrompt);
    setHeroCopied(true);
    setTimeout(() => setHeroCopied(false), 1800);
  };

  const activeUser = mounted ? user : null;

  return (
    <div
      ref={rootRef}
      className="min-h-screen overflow-x-hidden bg-[#FAF5EF] text-[#1F1815]"
    >
      {/* Floating warm navigation bar */}
      <header className="sticky top-0 z-40 px-4 pt-4 sm:px-6">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between rounded-2xl border border-[#E5D9CC] bg-[#FFFDF9]/90 px-4 sm:px-6 backdrop-blur-md">
          <div className="flex items-center gap-6">
            <Link
              href="/"
              className="text-base font-semibold tracking-tight text-[#1F1815]"
            >
              Promptbook
            </Link>
            <nav className="hidden sm:flex items-center gap-5 text-sm font-medium text-[#6E5F56]">
              <Link
                href="/explore"
                className="inline-flex items-center gap-1.5 hover:text-[#1F1815] transition-colors"
              >
                <Compass className="h-4 w-4" weight="duotone" />
                <span>Explore</span>
              </Link>
              <a
                href="#features"
                className="hover:text-[#1F1815] transition-colors"
              >
                Features
              </a>
              <a
                href="#workflow"
                className="hover:text-[#1F1815] transition-colors"
              >
                Workflow
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            {activeUser ? (
              <>
                <Link
                  href="/my-prompts"
                  className="inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium text-[#1F1815] hover:bg-[#F3EAE0] transition-colors"
                >
                  My prompts
                </Link>
                <Link
                  href="/prompts/new"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#C83E26] px-3.5 text-sm font-medium text-white hover:bg-[#AC311B] transition-colors"
                >
                  <NotePencil className="h-4 w-4" weight="duotone" />
                  <span>New prompt</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium text-[#1F1815] hover:bg-[#F3EAE0] transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="inline-flex h-9 items-center rounded-lg bg-[#C83E26] px-3.5 text-sm font-medium text-white hover:bg-[#AC311B] transition-colors"
                >
                  Create account
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pt-16 pb-20 sm:px-6 md:pt-24 md:pb-28">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h1 className="hero-stagger max-w-2xl text-4xl font-semibold tracking-tight text-[#1F1815] sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
              Write prompts worth keeping. Share the ones that work.
            </h1>
            <p className="hero-stagger mt-5 max-w-xl text-base text-[#6E5F56] leading-relaxed sm:text-lg">
              Promptbook is a focused web library for drafting structured prompts
              with reusable variables, keeping drafts personal by default, and
              publishing your best work for others to like and discuss.
            </p>

            <div className="hero-stagger mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={activeUser ? "/prompts/new" : "/register"}
                className="group inline-flex h-11 items-center gap-2.5 rounded-xl bg-[#C83E26] pl-5 pr-2.5 text-sm font-medium text-white hover:bg-[#AC311B] transition-colors active:scale-[0.98]"
              >
                <span>
                  {activeUser ? "Open prompt editor" : "Start writing free"}
                </span>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/15 transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="h-4 w-4" weight="bold" />
                </span>
              </Link>

              <Link
                href="/explore"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#E5D9CC] bg-[#FFFDF9] px-5 text-sm font-medium text-[#1F1815] hover:bg-[#F3EAE0] transition-colors"
              >
                <Compass className="h-4 w-4 text-[#6E5F56]" weight="duotone" />
                <span>Explore public prompts</span>
              </Link>
            </div>
          </div>

          {/* Interactive Double-Bezel Hero Card */}
          <div className="hero-card-bezel lg:col-span-6">
            <div className="rounded-[1.75rem] border border-[#E5D9CC] bg-[#F3EAE0] p-2">
              <div className="rounded-[1.25rem] border border-[#E5D9CC] bg-[#FFFDF9] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5D9CC]">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#EFE4D6] border border-[#E5D9CC] text-xs font-medium text-[#1F1815]">
                      ML
                    </span>
                    <div>
                      <div className="text-sm font-medium text-[#1F1815]">
                        Maya Lin
                      </div>
                      <div className="text-xs text-[#6E5F56]">@mayalin</div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setHeroVisibility((v) =>
                        v === "personal" ? "public" : "personal"
                      )
                    }
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E5D9CC] bg-[#FAF5EF] px-3 text-xs font-medium text-[#1F1815] hover:bg-[#F3EAE0] transition-colors"
                  >
                    {heroVisibility === "public" ? (
                      <>
                        <GlobeHemisphereWest
                          className="h-4 w-4 text-[#2A7247]"
                          weight="duotone"
                        />
                        <span className="text-[#2A7247]">Public</span>
                      </>
                    ) : (
                      <>
                        <LockSimple
                          className="h-4 w-4 text-[#6E5F56]"
                          weight="duotone"
                        />
                        <span>Personal</span>
                      </>
                    )}
                    <span className="text-[#6E5F56]">· toggle</span>
                  </button>
                </div>

                <div className="mt-4">
                  <div className="text-xs font-medium text-[#6E5F56]">
                    Engineering
                  </div>
                  <h2 className="mt-0.5 text-lg font-semibold text-[#1F1815]">
                    Structured Technical Spec Reviewer
                  </h2>

                  <div className="mt-3">
                    <label
                      htmlFor="hero-var-topic"
                      className="block font-mono text-xs text-[#6E5F56] mb-1"
                    >
                      {"Try filling {{topic}}"}
                    </label>
                    <input
                      id="hero-var-topic"
                      type="text"
                      value={heroTopic}
                      onChange={(e) => setHeroTopic(e.target.value)}
                      className="h-8 w-full rounded-lg border border-[#E5D9CC] bg-[#FAF5EF] px-3 font-mono text-xs text-[#1F1815] focus:border-[#C83E26] focus:outline-none"
                    />
                  </div>

                  <pre className="mt-3 rounded-xl border border-[#E5D9CC] bg-[#F7F0E7] p-3.5 font-mono text-xs text-[#1F1815] leading-relaxed whitespace-pre-wrap">
                    {resolvedHeroPrompt}
                  </pre>
                </div>

                <div className="mt-4 flex items-center justify-between pt-3 border-t border-[#E5D9CC]">
                  <div className="flex items-center gap-4 text-sm text-[#6E5F56]">
                    <span className="inline-flex items-center gap-1.5 text-[#C83E26] font-medium">
                      <Heart className="h-4 w-4" weight="fill" />
                      <span>24</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <ChatCircle className="h-4 w-4" weight="duotone" />
                      <span>6</span>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleHeroCopy}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-3 text-xs font-medium text-[#1F1815] hover:bg-[#F7F0E7] transition-colors"
                  >
                    {heroCopied ? (
                      <>
                        <Check
                          className="h-3.5 w-3.5 text-[#2A7247]"
                          weight="bold"
                        />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy
                          className="h-3.5 w-3.5 text-[#6E5F56]"
                          weight="duotone"
                        />
                        <span>Copy prompt</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Scrubbing Editorial Statement */}
      <section className="scrub-section border-y border-[#E5D9CC] bg-[#F3EAE0]/60 py-20 md:py-28">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <p className="text-2xl font-medium leading-snug tracking-tight text-[#1F1815] sm:text-4xl lg:text-[2.6rem] lg:leading-[1.2]">
            {SCRUB_STATEMENT.split(" ").map((word, idx) => (
              <span key={`${word}-${idx}`} className="scrub-word inline-block mr-[0.28em]">
                {word}
              </span>
            ))}
          </p>
        </div>
      </section>

      {/* Gapless Bento Feature Grid */}
      <section
        id="features"
        className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28"
      >
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight text-[#1F1815] sm:text-3xl">
            Everything built for authoring and sharing
          </h2>
          <p className="mt-2 text-base text-[#6E5F56]">
            No AI execution clutter. Just a clean, fast web studio for prompts,
            visibility control, and community feedback.
          </p>
        </div>

        <div className="bento-grid mt-10 grid grid-flow-dense grid-cols-12 gap-5">
          {/* Card 1: Rich Prompt Editor (7 cols) */}
          <div className="bento-card col-span-12 lg:col-span-7 rounded-[1.5rem] border border-[#E5D9CC] bg-[#F3EAE0] p-2">
            <div className="flex h-full flex-col justify-between rounded-[1.1rem] border border-[#E5D9CC] bg-[#FFFDF9] p-6">
              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-[#C83E26]">
                  <NotePencil className="h-5 w-5" weight="duotone" />
                  <span>Structured Prompt Editor</span>
                </div>
                <h3 className="mt-3 text-xl font-semibold text-[#1F1815]">
                  Write with variables, headings, and instant preview
                </h3>
                <p className="mt-2 text-sm text-[#6E5F56] leading-relaxed">
                  Insert {"{{variable}}"} placeholders in one click, switch
                  between Write and Preview modes, and let readers fill in
                  variables before copying.
                </p>
              </div>

              <div className="mt-5 rounded-xl border border-[#E5D9CC] bg-[#F7F0E7] p-3.5">
                <div className="flex items-center gap-3 pb-2.5 mb-2.5 border-b border-[#E5D9CC] text-xs font-medium text-[#6E5F56]">
                  <span className="inline-flex items-center gap-1 text-[#1F1815]">
                    <BracketsCurly className="h-3.5 w-3.5" weight="duotone" />
                    {"{{audience}}"}
                  </span>
                  <span>## Structure</span>
                  <span>1. Steps</span>
                </div>
                <div className="font-mono text-xs text-[#1F1815] leading-relaxed">
                  Rewrite the release notes for {"{{audience}}"} in 3 crisp
                  bullets.
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Personal by Default (5 cols) */}
          <div className="bento-card col-span-12 lg:col-span-5 rounded-[1.5rem] border border-[#E5D9CC] bg-[#F3EAE0] p-2">
            <div className="flex h-full flex-col justify-between rounded-[1.1rem] border border-[#E5D9CC] bg-[#FFFDF9] p-6">
              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-[#C83E26]">
                  <LockSimple className="h-5 w-5" weight="duotone" />
                  <span>Personal by Default</span>
                </div>
                <h3 className="mt-3 text-xl font-semibold text-[#1F1815]">
                  Private until you publish
                </h3>
                <p className="mt-2 text-sm text-[#6E5F56] leading-relaxed">
                  Every new prompt starts personal—visible only to you. Choose
                  public during creation or flip it anytime from your workspace.
                </p>
              </div>

              <div className="mt-5 space-y-2.5">
                <div className="flex items-center justify-between rounded-lg border border-[#E5D9CC] bg-[#FAF5EF] px-3.5 py-2.5 text-sm">
                  <span className="inline-flex items-center gap-2 font-medium text-[#1F1815]">
                    <LockSimple className="h-4 w-4 text-[#6E5F56]" weight="duotone" />
                    Personal
                  </span>
                  <span className="text-xs text-[#6E5F56]">Default</span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] px-3.5 py-2.5 text-sm">
                  <span className="inline-flex items-center gap-2 font-medium text-[#2A7247]">
                    <GlobeHemisphereWest className="h-4 w-4" weight="duotone" />
                    Public
                  </span>
                  <span className="text-xs text-[#6E5F56]">One-click toggle</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Profiles & Attribution (5 cols) */}
          <div className="bento-card col-span-12 lg:col-span-5 rounded-[1.5rem] border border-[#E5D9CC] bg-[#F3EAE0] p-2">
            <div className="flex h-full flex-col justify-between rounded-[1.1rem] border border-[#E5D9CC] bg-[#FFFDF9] p-6">
              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-[#C83E26]">
                  <UserCircle className="h-5 w-5" weight="duotone" />
                  <span>Author Profiles</span>
                </div>
                <h3 className="mt-3 text-xl font-semibold text-[#1F1815]">
                  Every prompt carries its owner
                </h3>
                <p className="mt-2 text-sm text-[#6E5F56] leading-relaxed">
                  Customize your display name, handle, bio, and optional profile
                  picture so your published prompts are unmistakably yours.
                </p>
              </div>

              <div className="mt-5 flex items-center gap-3 rounded-xl border border-[#E5D9CC] bg-[#FAF5EF] p-3.5">
                <Avatar name="Devon Brooks" avatarUrl={null} size="md" />
                <div>
                  <div className="text-sm font-semibold text-[#1F1815]">
                    Devon Brooks
                  </div>
                  <div className="text-xs text-[#6E5F56]">
                    @devon · Staff engineer
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 4: Likes & Comments (7 cols) */}
          <div className="bento-card col-span-12 lg:col-span-7 rounded-[1.5rem] border border-[#E5D9CC] bg-[#F3EAE0] p-2">
            <div className="flex h-full flex-col justify-between rounded-[1.1rem] border border-[#E5D9CC] bg-[#FFFDF9] p-6">
              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-[#C83E26]">
                  <ChatCircle className="h-5 w-5" weight="duotone" />
                  <span>Likes & Discussion</span>
                </div>
                <h3 className="mt-3 text-xl font-semibold text-[#1F1815]">
                  Feedback right under every public prompt
                </h3>
                <p className="mt-2 text-sm text-[#6E5F56] leading-relaxed">
                  Surface the strongest prompts with likes and trade practical
                  variations in comments directly beneath each post.
                </p>
              </div>

              <div className="mt-5 rounded-xl border border-[#E5D9CC] bg-[#FAF5EF] p-3.5">
                <div className="flex items-center justify-between text-xs text-[#6E5F56]">
                  <span className="font-medium text-[#1F1815]">
                    Devon Brooks · @devon
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#C83E26] font-medium">
                    <Heart className="h-3.5 w-3.5" weight="fill" />
                    18
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-[#1F1815]">
                  “Separating blocking questions from minor notes keeps spec
                  reviews focused.”
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pinned Scroll Workflow */}
      <section
        id="workflow"
        className="workflow-section border-t border-[#E5D9CC] bg-[#F3EAE0]/45 py-20 md:py-28"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="workflow-pinned">
                <h2 className="text-2xl font-semibold tracking-tight text-[#1F1815] sm:text-3xl">
                  From rough draft to shared playbook
                </h2>
                <p className="mt-3 text-base text-[#6E5F56] leading-relaxed">
                  A simple, predictable lifecycle for every prompt you write—all
                  in the browser, with nothing to install.
                </p>
                <div className="mt-6">
                  <Link
                    href={activeUser ? "/my-prompts" : "/register"}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#1F1815] px-4 text-sm font-medium text-[#FAF5EF] hover:bg-[#352A25] transition-colors"
                  >
                    <span>
                      {activeUser ? "Go to My prompts" : "Create your profile"}
                    </span>
                    <ArrowRight className="h-4 w-4" weight="bold" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="workflow-steps lg:col-span-7 space-y-5">
              {[
                {
                  title: "Draft privately in your workspace",
                  body: "Open the editor, structure your prompt with headings and {{variables}}, and save it as Personal by default.",
                },
                {
                  title: "Toggle public when it is ready",
                  body: "Switch visibility to Public either while creating or later with a single click—your profile and attribution travel with it.",
                },
                {
                  title: "Collect likes, comments, and adaptations",
                  body: "Others can browse Explore, fill in your template variables, copy the prompt cleanly, and leave feedback underneath.",
                },
              ].map((step) => (
                <div
                  key={step.title}
                  className="workflow-step rounded-2xl border border-[#E5D9CC] bg-[#FFFDF9] p-6"
                >
                  <h3 className="text-lg font-semibold text-[#1F1815]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#6E5F56] leading-relaxed">
                    {step.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Live Community Prompts Preview */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-24">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-[#1F1815] sm:text-3xl">
              Popular in Explore
            </h2>
            <p className="mt-1 text-sm text-[#6E5F56]">
              Live public prompts from the community library.
            </p>
          </div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C83E26] hover:underline"
          >
            <span>Browse all prompts</span>
            <ArrowRight className="h-4 w-4" weight="bold" />
          </Link>
        </div>

        <div className="community-grid mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {featuredPrompts.length > 0 ? (
            featuredPrompts.map((prompt) => (
              <Link
                key={prompt.id}
                href={`/prompts/${prompt.id}`}
                className="community-card group flex flex-col justify-between rounded-xl border border-[#E5D9CC] bg-[#FFFDF9] p-5 transition-colors hover:border-[#C83E26]/60"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#6E5F56]">
                    <span className="font-medium text-[#1F1815]">
                      {prompt.owner.name}
                    </span>
                    {prompt.category && <span>{prompt.category}</span>}
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-[#1F1815] group-hover:text-[#C83E26] transition-colors">
                    {prompt.title}
                  </h3>
                  {prompt.description && (
                    <p className="mt-1.5 text-sm text-[#6E5F56] line-clamp-2">
                      {prompt.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center gap-4 pt-3 border-t border-[#E5D9CC] text-xs text-[#6E5F56]">
                  <span className="inline-flex items-center gap-1">
                    <Heart className="h-3.5 w-3.5 text-[#C83E26]" weight="duotone" />
                    {prompt.likes_count}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <ChatCircle className="h-3.5 w-3.5" weight="duotone" />
                    {prompt.comments_count}
                  </span>
                </div>
              </Link>
            ))
          ) : (
            <div className="md:col-span-3 rounded-xl border border-[#E5D9CC] bg-[#FFFDF9] p-6 text-sm text-[#6E5F56]">
              Open{" "}
              <Link href="/explore" className="font-medium text-[#C83E26] hover:underline">
                Explore
              </Link>{" "}
              to browse public prompts.
            </div>
          )}
        </div>
      </section>

      {/* High-Contrast Action Footer */}
      <footer className="bg-[#1F1815] text-[#FAF5EF]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Ready to organize your prompts?
              </h2>
              <p className="mt-2 text-sm text-[#D6C8BA]">
                Create a profile in seconds or jump straight into the public
                feed.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={activeUser ? "/prompts/new" : "/register"}
                className="inline-flex h-10 items-center rounded-lg bg-[#C83E26] px-5 text-sm font-medium text-white hover:bg-[#AC311B] transition-colors"
              >
                {activeUser ? "Create a prompt" : "Create account"}
              </Link>
              <Link
                href="/explore"
                className="inline-flex h-10 items-center rounded-lg border border-[#FAF5EF]/20 px-5 text-sm font-medium text-[#FAF5EF] hover:bg-white/10 transition-colors"
              >
                Explore prompts
              </Link>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#FAF5EF]/15 pt-6 text-xs text-[#D6C8BA]">
            <span>Promptbook — Web prompt library</span>
            <div className="flex items-center gap-5">
              <Link href="/explore" className="hover:text-white">
                Explore
              </Link>
              <Link href="/login" className="hover:text-white">
                Sign in
              </Link>
              <Link href="/register" className="hover:text-white">
                Create account
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
