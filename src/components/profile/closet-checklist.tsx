"use client";

import Link from "next/link";
import { Check, Circle } from "lucide-react";
import { ProgressRing } from "@/components/ui/progress-ring";
import { cn } from "@/lib/utils";

export type ChecklistStep = {
  key: string;
  label: string;
  done: boolean;
  href: string;
};

/** "Complete your closet": a friendly list of first steps with a progress ring. */
export function ClosetChecklist({ steps }: { steps: ChecklistStep[] }) {
  const done = steps.filter((s) => s.done).length;
  if (done === steps.length) return null;
  const percent = (done / steps.length) * 100;
  const nextStep = steps.find((s) => !s.done);

  return (
    <section
      aria-labelledby="closet-checklist"
      className="animate-fade-up rounded-[22px] bg-bg p-5"
    >
      <div className="flex items-center gap-4">
        <ProgressRing percent={percent} />
        <div className="min-w-0">
          <h2 id="closet-checklist" className="text-base font-semibold">
            Complete your closet
          </h2>
          <p className="text-sm text-muted">
            {done} of {steps.length} done
            {nextStep ? `. Next: ${nextStep.label.toLowerCase()}.` : ""}
          </p>
        </div>
      </div>
      <ul className="stagger mt-4 flex flex-col gap-1">
        {steps.map((s) => (
          <li key={s.key}>
            <Link
              href={s.href}
              className={cn(
                "flex min-h-[44px] items-center gap-3 rounded-[12px] px-2 text-sm transition-colors hover:bg-surface",
                s.done && "text-muted",
              )}
            >
              <span
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                  s.done
                    ? "animate-pop-in bg-primary text-surface"
                    : "border border-card-border text-muted",
                )}
              >
                {s.done ? (
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                ) : (
                  <Circle className="h-2 w-2" />
                )}
              </span>
              <span className={cn(s.done && "line-through")}>{s.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
