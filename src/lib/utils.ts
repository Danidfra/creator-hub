import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Filter out empty field entries from a fields array
 * Removes any entry where both label and value are empty/whitespace
 * 
 * @param fields - Array of [label, value] tuples
 * @returns Filtered array with no empty entries
 */
export function filterEmptyFields(fields: [string, string][] | undefined): [string, string][] | undefined {
  if (!fields || !Array.isArray(fields)) {
    return undefined;
  }

  const filtered = fields.filter(([label, value]) => {
    // Keep the entry if either label or value has content
    const hasLabel = label?.trim() !== '';
    const hasValue = value?.trim() !== '';
    
    // Only remove if BOTH are empty
    return hasLabel || hasValue;
  });

  // Return undefined if no valid fields remain
  return filtered.length > 0 ? filtered : undefined;
}
