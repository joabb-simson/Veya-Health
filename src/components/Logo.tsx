"use client";

import Image from "next/image";
import { cn } from "@/lib/cn";

type LogoProps = {
  /** full = mark + wordmark (mark left, text right). mark = symbol only */
  variant?: "full" | "mark";
  className?: string;
  priority?: boolean;
};

/**
 * Official Veya brand assets (user-supplied logo files).
 * Mark left + "veya" wordmark right for the full lockup.
 */
export function Logo({ variant = "full", className, priority }: LogoProps) {
  if (variant === "mark") {
    return (
      <Image
        src="/veya-mark.png"
        alt="Veya"
        width={662}
        height={597}
        priority={priority}
        className={cn("h-10 w-auto object-contain object-center", className)}
      />
    );
  }

  return (
    <Image
      src="/veya-logo.png"
      alt="veya"
      width={867}
      height={254}
      priority={priority}
      className={cn(
        "h-10 w-auto object-contain object-center",
        className,
      )}
    />
  );
}
