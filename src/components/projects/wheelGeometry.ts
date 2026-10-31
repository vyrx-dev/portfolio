// Arc constants shared by the spring loop that positions the cards and the card itself.
export const CARD_W = 460;
export const CARD_H = 259;
export const ARC_RADIUS = 1000;
export const ARC_STEP = 0.3;
export const ARC_TILT = 0.5;
export const ARC_SMALL = 0.64;
export const ARC_REACH = 1.0;
export const SPRING_RESPONSE = 0.34;
export const DRAG_STEP = 240;

// shortest signed offset, so the arc wraps cleanly at the ends
export const offOf = (k: number, p: number, count: number) => {
  let off = (k - p) % count;
  if (off > count / 2) off -= count;
  if (off < -count / 2) off += count;
  return off;
};

export const wrap = (value: number, count: number) => ((Math.round(value) % count) + count) % count;
