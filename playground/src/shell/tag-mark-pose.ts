/** Where the two tags of the mark are, in the units of its 64 by 64 drawing. */
export type TagPose = {
  /** Both tags, sideways and down. */
  x: number;
  y: number;
  /** Each tag away from the middle. */
  spread: number;
  /** The left tag up and the right one down. */
  tilt: number;
  /** The height of the tags, from 0 (shut) to 1. */
  open: number;
};

export const restingTags: TagPose = { x: 0, y: 0, spread: 0, tilt: 0, open: 1 };

/** What the mark does, in order: looks left, looks right, opens wide, squeezes, is puzzled, nods. */
const moods: Partial<TagPose>[] = [
  {},
  { x: -3.5 },
  { x: 3.5, y: -1 },
  { spread: 2.5, open: 1.15 },
  { spread: -2, open: 0.7 },
  { tilt: 3 },
  { y: 3 },
];

const MOOD_SECONDS = 1.8;
const MOVE_SECONDS = 0.35;
const BLINK_EVERY = 3.1;
const BLINK_SECONDS = 0.18;

const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;

/** The tags after so many seconds. It starts at rest and repeats. */
export function tagsAt(seconds: number): TagPose {
  const step = Math.floor(seconds / MOOD_SECONDS);
  const to = { ...restingTags, ...moods[step % moods.length] };
  const from = step === 0 ? restingTags : { ...restingTags, ...moods[(step - 1) % moods.length] };
  // Not `%`: at the end of a mood its rounding can disagree with `step`, and the tags would jump.
  const moved = Math.min(1, Math.max(0, seconds - step * MOOD_SECONDS) / MOVE_SECONDS);
  const eased = 1 - (1 - moved) ** 3;

  const blinking = (seconds % BLINK_EVERY) - (BLINK_EVERY - BLINK_SECONDS);
  const lid = blinking > 0 ? 1 - 0.9 * Math.sin((Math.PI * blinking) / BLINK_SECONDS) : 1;

  return {
    x: mix(from.x, to.x, eased),
    y: mix(from.y, to.y, eased),
    spread: mix(from.spread, to.spread, eased),
    tilt: mix(from.tilt, to.tilt, eased),
    open: mix(from.open, to.open, eased) * lid,
  };
}

/** The SVG path of one tag. The points move, not the drawing, so the line keeps its weight when the tag shuts. */
export function tagPath(pose: TagPose, side: 'left' | 'right'): string {
  const sign = side === 'left' ? -1 : 1;
  const inner = (32 + sign * (6 + pose.spread) + pose.x).toFixed(2);
  const outer = (32 + sign * (16.5 + pose.spread) + pose.x).toFixed(2);
  const middle = 32 + pose.y + sign * pose.tilt;
  const half = 7.5 * pose.open;
  return `M${inner} ${(middle - half).toFixed(2)} L${outer} ${middle.toFixed(2)} L${inner} ${(middle + half).toFixed(2)}`;
}
