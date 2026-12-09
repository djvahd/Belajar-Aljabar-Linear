export const XP_PER_LEVEL = 100;

/** Level pemain dihitung dari total XP: tiap 100 XP naik satu level. */
export function levelOf(xp: number) {
  const safe = Math.max(0, Math.floor(xp));
  return { level: Math.floor(safe / XP_PER_LEVEL) + 1, into: safe % XP_PER_LEVEL, per: XP_PER_LEVEL };
}
