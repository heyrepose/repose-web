"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tab = { id: string; label: string; count?: number; content: ReactNode };

/** Underlined tab bar; every panel stays mounted so switching is instant. */
export function ProfileTabs({ tabs }: { tabs: Tab[] }) {
  const [active, setActive] = useState(tabs[0]?.id);

  return (
    <div>
      <div
        role="tablist"
        className="flex border-b border-card-border"
      >
        {tabs.map((tab) => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`panel-${tab.id}`}
              onClick={() => setActive(tab.id)}
              className={cn(
                "-mb-px min-h-[48px] flex-1 border-b-2 px-3 text-[15px] transition-colors",
                selected
                  ? "border-primary font-semibold text-primary"
                  : "border-transparent font-medium text-muted hover:text-primary",
              )}
            >
              {tab.label}
              {tab.count != null ? ` (${tab.count})` : ""}
            </button>
          );
        })}
      </div>

      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`panel-${tab.id}`}
          aria-labelledby={`tab-${tab.id}`}
          hidden={tab.id !== active}
          className="pt-5"
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
