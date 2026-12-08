export const REPORT_REASONS = [
  { value: "COUNTERFEIT_SUSPECTED", label: "Suspected counterfeit" },
  { value: "INAPPROPRIATE", label: "Inappropriate content" },
  { value: "MISLEADING", label: "Misleading description" },
  { value: "SPAM", label: "Spam" },
  { value: "OTHER", label: "Other" },
];

/** A stored reason ("CODE" or "CODE: details") in words. */
export function reportReasonText(reason: string): string {
  const match = REPORT_REASONS.find(
    (r) => reason === r.value || reason.startsWith(`${r.value}:`),
  );
  return match ? match.label + reason.slice(match.value.length) : reason;
}
