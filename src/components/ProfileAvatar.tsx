"use client";

import { cn } from "@/lib/cn";
import type { Role } from "@/lib/types";

const ROLE_BG: Record<Role, string> = {
  patient: "#d2f3ec",
  doctor: "#e4eefc",
  family: "#ffe4dc",
};

const ROLE_ACCENT: Record<Role, string> = {
  patient: "#0b8f80",
  doctor: "#1d4ed8",
  family: "#ef6b4a",
};

const ROLE_HAIR: Record<Role, string> = {
  patient: "#1f2a44",
  doctor: "#243447",
  family: "#4a3728",
};

export function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "V";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function PortraitArt({ role }: { role: Role }) {
  const accent = ROLE_ACCENT[role];
  const hair = ROLE_HAIR[role];
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden>
      <circle cx="32" cy="32" r="32" fill={ROLE_BG[role]} />
      <ellipse cx="32" cy="54" rx="18" ry="14" fill={accent} />
      <circle cx="32" cy="26" r="12.5" fill="#f3c9ae" />
      <path
        d="M19.5 24c1.2-9 7-13.5 12.5-13.5S42.8 15 44.5 24c-2.2-3.2-5.4-4.8-12.5-4.8S21.7 20.8 19.5 24Z"
        fill={hair}
      />
      <path
        d="M21 28c.4-6.5 4.8-10 11-10s10.6 3.5 11 10"
        fill="none"
        stroke={hair}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="27.5" cy="26.5" r="1.35" fill="#2c3a4a" />
      <circle cx="36.5" cy="26.5" r="1.35" fill="#2c3a4a" />
      <path
        d="M29.5 31.5c1.1 1.3 3.9 1.3 5 0"
        fill="none"
        stroke="#c47d6a"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {role === "doctor" && (
        <path
          d="M24 20.5h16M32 16.5v8"
          stroke="#fff"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function ProfileAvatar({
  name,
  role = "patient",
  size = "md",
  className,
  onClick,
  interactive = false,
}: {
  name: string;
  role?: Role;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  onClick?: () => void;
  interactive?: boolean;
}) {
  const sizes = {
    sm: "h-9 w-9",
    md: "h-11 w-11",
    lg: "h-14 w-14",
    xl: "h-20 w-20",
  };

  const content = (
    <span
      className={cn(
        "relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full border-2 border-white bg-white shadow-[var(--veya-shadow)]",
        sizes[size],
        className,
      )}
      title={name}
      aria-hidden={!onClick}
    >
      <PortraitArt role={role} />
    </span>
  );

  if (onClick || interactive) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="shrink-0 rounded-full transition hover:brightness-[0.98] active:scale-[0.97]"
        aria-label="Open profile"
      >
        {content}
      </button>
    );
  }

  return content;
}
