"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type KeyboardEvent } from "react";
import { useAuthModal } from "@/lib/auth-modal";
import { Dialog } from "@/components/ui/dialog";
import { ForgotPasswordView } from "./forgot-password-view";
import { LoginView } from "./login-view";
import { OtpView } from "./otp-view";
import { ResetPasswordView } from "./reset-password-view";
import { SignupView } from "./signup-view";

const FOCUSABLE = "button:not([disabled]), input, a[href], iframe";

/** Sign-in, sign-up and account recovery, shown over whatever page the visitor is on. */
export function AuthModal() {
  const view = useAuthModal((s) => s.view);
  const phone = useAuthModal((s) => s.phone);
  const token = useAuthModal((s) => s.token);
  const purpose = useAuthModal((s) => s.purpose);
  const close = useAuthModal((s) => s.close);
  const bodyRef = useRef<HTMLDivElement>(null);

  // Browser back/forward leaves the page the modal was opened on.
  useEffect(() => {
    window.addEventListener("popstate", close);
    return () => window.removeEventListener("popstate", close);
  }, [close]);

  useEffect(() => {
    // On touch screens, focusing a field would open the keyboard over the form
    // before it has been read. The code screen has nothing else to read.
    if (view === "otp" || window.matchMedia("(pointer: fine)").matches) {
      bodyRef.current?.querySelector("input")?.focus();
    }
  }, [view]);

  function trapFocus(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "Tab") return;
    const items = e.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE);
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first?.focus();
    }
  }

  return (
    <Dialog
      open={view !== null}
      onClose={close}
      labelledBy="auth-title"
      hideHeader
      sheet
      className="flex max-h-[92dvh] min-w-0 max-w-md flex-col overflow-hidden p-0 sm:max-h-[calc(100dvh-2rem)]"
    >
      <div
        ref={bodyRef}
        onKeyDown={trapFocus}
        className="overflow-y-auto overflow-x-hidden px-5 pb-8 pt-6 sm:px-10"
      >
        <button
          type="button"
          aria-label="Close"
          onClick={close}
          className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full text-text hover:bg-tint"
        >
          <X className="h-5 w-5" />
        </button>
        <p className="mb-4 text-center font-brand text-3xl text-primary">
          Repose
        </p>
        {view === "login" ? <LoginView /> : null}
        {view === "signup" ? <SignupView /> : null}
        {view === "otp" && phone ? <OtpView phone={phone} purpose={purpose} /> : null}
        {view === "forgot" ? <ForgotPasswordView /> : null}
        {view === "reset" ? (
          <ResetPasswordView token={token} phone={phone} />
        ) : null}
      </div>
    </Dialog>
  );
}
