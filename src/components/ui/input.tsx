"use client";

import { forwardRef, useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, type, ...props }, ref) => {
    const inputId = id ?? props.name;
    const isPassword = type === "password";
    const [reveal, setReveal] = useState(false);

    return (
      <label className="flex w-full flex-col gap-2">
        {label ? (
          <span className="text-sm font-semibold text-text">{label}</span>
        ) : null}
        <span className="relative block">
          <input
            ref={ref}
            id={inputId}
            type={isPassword && reveal ? "text" : type}
            aria-invalid={error ? true : undefined}
            className={cn(
              "min-h-[48px] w-full rounded-card border border-card-border bg-surface px-4 text-sm text-text outline-none transition-shadow placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-accent-soft",
              isPassword && "pr-12",
              error && "border-text",
              className,
            )}
            {...props}
          />
          {isPassword ? (
            <button
              type="button"
              aria-label={reveal ? "Hide password" : "Show password"}
              aria-pressed={reveal}
              onClick={() => setReveal((v) => !v)}
              className="absolute right-0.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:text-primary"
            >
              {reveal ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          ) : null}
        </span>
        {error ? (
          <span className="text-xs font-semibold text-text">{error}</span>
        ) : null}
      </label>
    );
  },
);
Input.displayName = "Input";
