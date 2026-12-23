import { extendTailwindMerge } from 'tailwind-merge';

/** The radius and type names the essentials' Tailwind bridge adds, which tailwind-merge does not know by itself. */
const twMerge = extendTailwindMerge({
  extend: {
    theme: { radius: ['control', 'panel', 'panel-inner', 'surface', 'pill'], text: ['2xs'] },
  },
});

/** Joins class names, skips empty ones, and lets the last of two conflicting utilities win. */
export const cn = (...parts: Array<string | undefined | null | false>) => twMerge(...parts);
