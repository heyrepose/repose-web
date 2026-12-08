/**
 * JSON for a <script type="application/ld+json"> tag. Escaping "<" stops user
 * text such as "</script>" from closing the tag and running as HTML.
 */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, String.raw`\u003c`);
}
