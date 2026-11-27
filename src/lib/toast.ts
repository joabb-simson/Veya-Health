"use client";

import { create } from "zustand";

export type ToastTone = "ok" | "info" | "warn" | "danger";

export type ToastItem = {
  id: string;
  title: string;
  detail?: string;
  tone: ToastTone;
  duration: number;
};

type ToastState = {
  items: ToastItem[];
  push: (input: {
    title: string;
    detail?: string;
    tone?: ToastTone;
    duration?: number;
  }) => string;
  dismiss: (id: string) => void;
  clear: () => void;
};

let seq = 0;

export const useToastStore = create<ToastState>((set) => ({
  items: [],
  push: ({ title, detail, tone = "info", duration = 3200 }) => {
    const id = `toast_${++seq}_${Date.now()}`;
    set((s) => ({
      items: [...s.items.slice(-4), { id, title, detail, tone, duration }],
    }));
    if (duration > 0) {
      setTimeout(() => {
        set((s) => ({ items: s.items.filter((t) => t.id !== id) }));
      }, duration);
    }
    return id;
  },
  dismiss: (id) =>
    set((s) => ({ items: s.items.filter((t) => t.id !== id) })),
  clear: () => set({ items: [] }),
}));

/** Fire-and-forget toast helper (works outside React too). */
export function toast(
  title: string,
  opts?: { detail?: string; tone?: ToastTone; duration?: number },
) {
  return useToastStore.getState().push({ title, ...opts });
}
