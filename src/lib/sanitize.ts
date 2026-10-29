/**
 * Text sanitising for anything an admin types. React already escapes output,
 * so this is defence in depth: strip HTML tags, control characters and
 * zero-width characters, normalise whitespace.
 */

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u2028\u2029\u202A-\u202E\u2060-\u206F\uFEFF]/g;
const TAGS = /<\/?[a-z][^>]*>/gi;

/** Single-line text: one space between words. */
export function sanitizeLine(value: string): string {
  return value.replace(TAGS, "").replace(CONTROL_CHARS, "").replace(/[<>]/g, "").replace(/\s+/g, " ").trim();
}

/** Multi-line text: keep paragraph breaks, collapse runs of spaces. */
export function sanitizeMultiline(value: string): string {
  return value
    .replace(/\r\n?/g, "\n")
    .replace(TAGS, "")
    .replace(CONTROL_CHARS, "")
    .replace(/[<>]/g, "")
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
