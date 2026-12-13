/**
 * Name: utils.ts
 * Author: Owen Sharpe
 * Description: The cn helper that merges Tailwind class names.
 */

import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
