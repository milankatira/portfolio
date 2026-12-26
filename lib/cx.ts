/**
 * Joins class names without tailwind-merge. Use it in
 * code that reaches the browser, where the classes never conflict; use `cn`
 * when a caller must be able to override a conflicting class.
 */
export { clsx as cx } from 'clsx';
