export const USER_REPORT_REASONS = [
  { value: "HARASSMENT", label: "Harassment or abuse" },
  { value: "SCAM", label: "Scam or fraud" },
  { value: "FAKE_PROFILE", label: "Fake profile" },
  { value: "INAPPROPRIATE", label: "Inappropriate content" },
  { value: "OTHER", label: "Other" },
];

/** A stored reason ("CODE" or "CODE: details") in words. */
export function userReportReasonText(reason: string): string {
  const match = USER_REPORT_REASONS.find(
    (r) => reason === r.value || reason.startsWith(`${r.value}:`),
  );
  return match ? match.label + reason.slice(match.value.length) : reason;
}
