/** Used when a product gives no colour, or one that is not `#rrggbb`. */
const DEFAULT_COLOR = '#18181b';

/** Mail apps read only plain hex colours. */
export const safeColor = (color: string | undefined): string =>
  color && /^#[0-9a-f]{6}$/i.test(color) ? color : DEFAULT_COLOR;

/** The share of light a colour gives, from 0 to 1 (WCAG relative luminance). */
function luminance(hex: string): number {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** White or near-black, whichever reads better on the colour. */
export const textOn = (hex: string): string => {
  const light = luminance(hex);
  return 1.05 / (light + 0.05) >= (light + 0.05) / 0.059 ? '#ffffff' : '#18181b';
};
