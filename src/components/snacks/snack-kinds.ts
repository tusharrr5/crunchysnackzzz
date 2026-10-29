export const SNACK_KINDS = ["nacho", "chakli", "mathri", "laddu", "cashew", "peanut"] as const;
export type SnackKind = (typeof SNACK_KINDS)[number];

export function isSnackKind(value: string | undefined): value is SnackKind {
  return !!value && (SNACK_KINDS as readonly string[]).includes(value);
}
