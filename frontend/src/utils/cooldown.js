const CLOSE_COOLDOWN_MS = 15000;

export function getCooldown(room, now) {
  const start = room.latestSuspensionAt ? new Date(room.latestSuspensionAt).getTime() : NaN;

  if (!Number.isFinite(start)) {
    return { hasSuspension: false, remainingSec: null, progress: 0, unlocked: false };
  }

  const elapsed = Math.max(0, now - start);
  const remaining = Math.max(0, CLOSE_COOLDOWN_MS - elapsed);

  return {
    hasSuspension: true,
    remainingSec: Math.ceil(remaining / 1000),
    progress: Math.min(100, (elapsed / CLOSE_COOLDOWN_MS) * 100),
    unlocked: remaining <= 0,
  };
}