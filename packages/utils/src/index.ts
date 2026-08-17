/**
 * @jsonlens/utils — shared internal helpers.
 * Phase 0 stub. Real helpers land alongside core engines.
 */

/** Package name, used to sanity-check wiring during bootstrap. */
export const PKG = "@jsonlens/utils" as const;

/** Type guard: value is a plain object (not null, not array). */
export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
