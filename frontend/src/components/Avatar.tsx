import React from "react";

interface AvatarProps {
  name: string;
  avatarUrl: string | null;
  size?: "sm" | "md" | "lg";
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps["size"]>, string> = {
  sm: "h-7 w-7 text-xs",
  md: "h-9 w-9 text-sm",
  lg: "h-16 w-16 text-lg",
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

export function Avatar({ name, avatarUrl, size = "md" }: AvatarProps) {
  const dims = SIZE_CLASSES[size];

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        className={`${dims} rounded-full object-cover border border-[#E5D9CC] shrink-0 bg-[#F3EAE0]`}
      />
    );
  }

  return (
    <span
      aria-label={name}
      className={`${dims} rounded-full bg-[#EFE4D6] text-[#1F1815] font-medium inline-flex items-center justify-center shrink-0 border border-[#E5D9CC] select-none`}
    >
      {getInitials(name)}
    </span>
  );
}
