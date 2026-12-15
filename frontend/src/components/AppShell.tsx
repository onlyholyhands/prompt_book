"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookmarksSimple,
  Compass,
  GearSix,
  List,
  NotePencil,
  SignIn,
  SignOut,
  UserCircle,
  UserPlus,
  X,
} from "@phosphor-icons/react";
import { useAuth } from "@/context/AuthContext";
import { Avatar } from "@/components/Avatar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const showAuthLoading = !mounted || loading;
  const activeUser = mounted ? user : null;

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    router.push("/");
  };

  const isStandalone =
    pathname === "/" || pathname === "/login" || pathname === "/register";

  if (isStandalone) {
    return <>{children}</>;
  }

  const navItems = [
    {
      href: "/explore",
      label: "Explore",
      icon: Compass,
      active: pathname === "/explore",
      show: true,
    },
    {
      href: "/my-prompts",
      label: "My prompts",
      icon: BookmarksSimple,
      active: pathname === "/my-prompts",
      show: Boolean(activeUser),
    },
    {
      href: activeUser ? `/u/${activeUser.username}` : "/login",
      label: "Profile",
      icon: UserCircle,
      active: Boolean(activeUser && pathname === `/u/${activeUser.username}`),
      show: Boolean(activeUser),
    },
    {
      href: "/settings/profile",
      label: "Settings",
      icon: GearSix,
      active: pathname === "/settings/profile",
      show: Boolean(activeUser),
    },
  ].filter((item) => item.show);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#F3EAE0] border-r border-[#E5D9CC] px-4 py-5">
      <div>
        <div className="flex items-center justify-between px-2">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="text-lg font-semibold tracking-tight text-[#1F1815]"
          >
            Promptbook
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden inline-flex h-8 w-8 items-center justify-center rounded-md text-[#6E5F56] hover:bg-[#EAE0D3]"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" weight="duotone" />
          </button>
        </div>

        <div className="mt-5">
          <Link
            href={activeUser ? "/prompts/new" : "/login"}
            onClick={() => setMobileOpen(false)}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#C83E26] px-4 text-sm font-medium text-white hover:bg-[#AC311B] transition-colors"
          >
            <NotePencil className="h-4 w-4" weight="duotone" />
            <span>New prompt</span>
          </Link>
        </div>

        <nav className="mt-6 space-y-1" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
                  item.active
                    ? "bg-[#FFFDF9] text-[#C83E26] border border-[#E5D9CC]"
                    : "text-[#6E5F56] hover:bg-[#EAE0D3]/60 hover:text-[#1F1815]"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" weight="duotone" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-[#E5D9CC]">
        {showAuthLoading ? (
          <div className="h-12 rounded-lg bg-[#EAE0D3]" />
        ) : activeUser ? (
          <div className="flex items-center justify-between gap-2 rounded-lg bg-[#FFFDF9] border border-[#E5D9CC] p-2.5">
            <Link
              href={`/u/${activeUser.username}`}
              onClick={() => setMobileOpen(false)}
              className="flex min-w-0 items-center gap-2.5"
            >
              <Avatar
                name={activeUser.name}
                avatarUrl={activeUser.avatar_url}
                size="sm"
              />
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-[#1F1815]">
                  {activeUser.name}
                </div>
                <div className="truncate text-xs text-[#6E5F56]">
                  @{activeUser.username}
                </div>
              </div>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#6E5F56] hover:bg-[#F3EAE0] hover:text-[#C83E26] transition-colors"
              title="Sign out"
              aria-label="Sign out"
            >
              <SignOut className="h-4 w-4" weight="duotone" />
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-[#E5D9CC] bg-[#FFFDF9] text-sm font-medium text-[#1F1815] hover:bg-[#FAF5EF] transition-colors"
            >
              <SignIn className="h-4 w-4 text-[#6E5F56]" weight="duotone" />
              <span>Sign in</span>
            </Link>
            <Link
              href="/register"
              onClick={() => setMobileOpen(false)}
              className="flex h-9 w-full items-center justify-center gap-2 rounded-lg text-sm font-medium text-[#6E5F56] hover:bg-[#EAE0D3]/60 hover:text-[#1F1815] transition-colors"
            >
              <UserPlus className="h-4 w-4" weight="duotone" />
              <span>Create account</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FAF5EF] text-[#1F1815]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#1F1815]/30"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[80vw] h-full">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main content column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E5D9CC] bg-[#FAF5EF]/95 px-4 backdrop-blur-sm lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#1F1815] hover:bg-[#F3EAE0]"
            aria-label="Open navigation"
          >
            <List className="h-5 w-5" weight="duotone" />
          </button>
          <Link
            href="/"
            className="text-base font-semibold tracking-tight text-[#1F1815]"
          >
            Promptbook
          </Link>
          <Link
            href={activeUser ? "/prompts/new" : "/login"}
            className="inline-flex h-8 items-center gap-1 rounded-md bg-[#C83E26] px-2.5 text-xs font-medium text-white"
          >
            <NotePencil className="h-3.5 w-3.5" weight="duotone" />
            <span>New</span>
          </Link>
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
