/** Join class names, dropping falsy values. */
export function cn(
  ...parts: Array<string | false | null | undefined>
): string {
  return parts.filter(Boolean).join(" ");
}

/** Copy text to the clipboard; resolves false when unavailable. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Locale-aware number with tabular figures (Latin digits in both locales
 *  so prices, counts and codes stay unambiguous). */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}
