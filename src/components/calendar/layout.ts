// Calendar month screen sizing. Everything is computed from the space actually available between the
// top nav and the bottom nav, so the screen never scrolls and no text is ever clipped.
// Rule: a Text's lineHeight is never smaller than its fontSize (on iOS that crops the top of the glyphs).

export const GRID_GAP = 6;
/** Pulls the month row up under the big number (its line box has room below the digits). Max −8. */
export const MONTH_PULL = -8;

const GAP_MAX = 24; // between sections when there's room
const GAP_MIN = 16;
const CIRCLE_MIN = 34; // circles shrink to this before the big number does
const NUMBER_MIN = 96;
const NUMBER_MAX = 148;
const SMALL_SCALE_MAX = 1.2; // small texts follow Dynamic Type up to this (maxFontSizeMultiplier)

const clamp = (min: number, value: number, max: number) => Math.min(max, Math.max(min, value));
export const lineFor = (fontSize: number) => Math.round(fontSize * 1.05);

export type CalendarLayout = {
  number: number; numberLine: number;
  text: number; textLine: number;
  gap: number;
  circle: number; dayFont: number; dayLine: number;
  /** Heights of the fixed rows, also used as their exact heights on screen. */
  statsHeight: number; lettersHeight: number; legendHeight: number;
};

/** Small-text rows, at the current text size. */
function rows(fontScale: number) {
  const s = Math.min(fontScale, SMALL_SCALE_MAX);
  return {
    stats: Math.ceil(16 + 18 * s), // pill: 8 + value line 18 + 8
    letters: Math.ceil(16 * s),
    legend: Math.ceil(18 * s),
  };
}

export function calendarLayout({ height, width, screenWidth, weeks, fontScale, extraHeight = 0 }: {
  /** Height between the top nav and the space reserved for the bottom nav. */
  height: number;
  /** Content width for the grid (screen − 32). */
  width: number;
  screenWidth: number;
  /** Weeks this month needs: 5 or 6 (sometimes 4). */
  weeks: number;
  fontScale: number;
  /** Anything else shown (e.g. an error line under the legend). */
  extraHeight?: number;
}): CalendarLayout {
  const text = Math.round(clamp(24, screenWidth * 0.08, 32));
  const textLine = lineFor(text);
  const r = rows(fontScale);
  const lettersBlock = r.letters + 8; // letters + 8 to the grid
  const fixed = r.stats + lettersBlock + r.legend + extraHeight;
  const dateHeight = (n: number) => lineFor(n) + MONTH_PULL + textLine * 2; // number · month over year
  const gridRoom = (n: number, gap: number) => height - dateHeight(n) - fixed - gap * 3 - GRID_GAP * (weeks - 1);

  const byWidth = Math.floor((width - GRID_GAP * 6) / 7);
  let number = Math.round(clamp(NUMBER_MIN, screenWidth * 0.34, NUMBER_MAX));

  // 1. Shrink the gaps between sections (down to 16) so full-width circles fit.
  const deficit = byWidth * weeks - gridRoom(number, GAP_MAX);
  const gap = deficit <= 0 ? GAP_MAX : Math.max(GAP_MIN, GAP_MAX - Math.ceil(deficit / 3));
  let circle = Math.min(byWidth, Math.floor(gridRoom(number, gap) / weeks));

  // 2. Circles shrink down to CIRCLE_MIN. 3. Then the big number, down to 96.
  if (circle < CIRCLE_MIN) {
    const numberRoom = height - fixed - gap * 3 - GRID_GAP * (weeks - 1) - CIRCLE_MIN * weeks - MONTH_PULL - textLine * 2;
    number = Math.round(clamp(NUMBER_MIN, Math.floor(numberRoom / 1.05), number));
    // Below that the circles take whatever is left (still never clipped, never scrolled).
    circle = Math.max(12, Math.min(byWidth, Math.floor(gridRoom(number, gap) / weeks)));
  }

  const dayFont = Math.round(clamp(11, circle * 0.28, 14));
  return {
    number, numberLine: lineFor(number), text, textLine, gap,
    circle, dayFont, dayLine: Math.round(dayFont * 1.25),
    statsHeight: r.stats, lettersHeight: r.letters, legendHeight: r.legend,
  };
}

/** Total height the layout uses, for checking it fits. */
export function usedHeight(l: CalendarLayout, weeks: number, extraHeight = 0) {
  return l.numberLine + MONTH_PULL + l.textLine * 2 + l.gap + l.statsHeight + l.gap + l.lettersHeight + 8 +
    l.circle * weeks + GRID_GAP * (weeks - 1) + l.gap + l.legendHeight + extraHeight;
}
