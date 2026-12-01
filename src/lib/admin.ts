"use client";

import { useStaffSession } from "./staff-session";

/**
 * The signed-in employee. `can` only decides what to show: the API checks
 * every request itself.
 */
export function useAdmin() {
  const staff = useStaffSession((s) => s.staff);
  if (!staff) throw new Error("useAdmin must be used inside the admin panel");
  return {
    ...staff,
    can: (permission: string) => staff.permissions.includes(permission),
  };
}

/** `PAID_HELD` → `Paid held` */
export function readable(value: string): string {
  const words = value.replace(/_/g, " ").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function dateTime(value: string): string {
  return new Date(value).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function shortDate(value: string): string {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** A UAE calendar date (YYYY-MM-DD), matching how the API counts days. */
export function uaeDate(date: Date): string {
  return new Date(date.getTime() + 4 * 3_600_000).toISOString().slice(0, 10);
}

/** One plain sentence for an entry in the activity record. */
export function describeActivity(entry: {
  action: string;
  details: Record<string, unknown> | null;
}): string {
  const d = entry.details ?? {};
  const text = (key: string) =>
    typeof d[key] === "string" ? (d[key] as string) : "";
  const name = text("name") || text("title");
  switch (entry.action) {
    case "user.status":
      return `Changed customer ${name} to ${readable(text("to"))}`;
    case "listing.moderate":
      return `Set listing “${name || "untitled"}” to ${readable(text("to"))}`;
    case "category.update":
      return `Updated the ${name} category${
        typeof d.isActive === "boolean"
          ? d.isActive
            ? " (now visible)"
            : " (now hidden)"
          : ""
      }`;
    case "dispute.resolve":
      return `Resolved a dispute: ${readable(text("resolution"))}`;
    case "report.export":
      return `Exported sales from ${text("from")} to ${text("to")}`;
    case "staff.create":
      return `Added ${name} as ${text("role")}`;
    case "staff.update":
      return text("role")
        ? `Moved ${name} from ${text("previousRole")} to ${text("role")}`
        : `Edited ${name}'s details`;
    case "staff.status":
      return `${text("to") === "ACTIVE" ? "Reactivated" : "Deactivated"} ${name}`;
    case "staff.password_reset":
      return `Reset ${name}'s password`;
    case "staff.logout":
      return `Signed ${name} out everywhere`;
    case "role.create":
      return `Created the ${name} role`;
    case "role.update":
      return `Changed the ${name} role`;
    case "role.delete":
      return `Deleted the ${name} role`;
    default:
      return entry.action;
  }
}
