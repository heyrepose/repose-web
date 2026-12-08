"use client";

import { create } from "zustand";

export type AuthView = "login" | "signup" | "otp" | "forgot" | "reset";

/** Why a phone code was sent; the API checks the code against it. */
export type OtpPurpose = "SIGNUP" | "LOGIN";

type AuthParams = {
  /** Where to go after signing in. Without it the visitor stays on the current page. */
  redirect?: string | null;
  /** Phone being verified (`otp`) or reset by SMS code (`reset`). */
  phone?: string | null;
  purpose?: OtpPurpose;
  /** Token from an emailed password-reset link. */
  token?: string | null;
};

type AuthModalState = {
  view: AuthView | null;
  redirect: string | null;
  phone: string | null;
  token: string | null;
  purpose: OtpPurpose;
  /** Set during sign-out so gated pages don't pop the login box while the page reloads. */
  signingOut: boolean;
  open: (view: AuthView, params?: AuthParams) => void;
  /** Switches view inside an already open modal, keeping the return path. */
  show: (view: AuthView, params?: Omit<AuthParams, "redirect">) => void;
  close: () => void;
};

/** Only same-site paths may be used after sign-in (no open redirects). */
export function safeRedirect(value?: string | null): string | null {
  if (!value?.startsWith("/") || typeof window === "undefined") return null;
  const url = new URL(value, window.location.origin);
  if (url.origin !== window.location.origin) return null;
  if (url.pathname.startsWith("//")) return null;
  return `${url.pathname}${url.search}${url.hash}`;
}

export const useAuthModal = create<AuthModalState>()((set) => ({
  view: null,
  redirect: null,
  phone: null,
  token: null,
  purpose: "SIGNUP",
  signingOut: false,
  open: (view, params) =>
    set({
      view,
      redirect: safeRedirect(params?.redirect),
      phone: params?.phone ?? null,
      token: params?.token ?? null,
      purpose: params?.purpose ?? "SIGNUP",
      signingOut: false,
    }),
  show: (view, params) =>
    set({
      view,
      phone: params?.phone ?? null,
      token: params?.token ?? null,
      purpose: params?.purpose ?? "SIGNUP",
    }),
  close: () => set({ view: null, redirect: null, phone: null, token: null }),
}));
