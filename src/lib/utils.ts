/** Joins class names, skipping empty values. Registry components import this as `cn`. */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}
