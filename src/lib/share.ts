import { copyText } from "./copy-text";

/**
 * Opens the device share sheet, or copies the link where there is none
 * (most desktop browsers, and any plain-HTTP host).
 */
export async function shareLink(
  url: string,
  title: string,
): Promise<"shared" | "cancelled" | "copied" | "failed"> {
  if (navigator.share) {
    try {
      await navigator.share({ title, url });
      return "shared";
    } catch (e) {
      if ((e as Error).name === "AbortError") return "cancelled";
    }
  }
  return (await copyText(url)) ? "copied" : "failed";
}
