export const REVIEW_INTERVAL_DAYS = [1, 3, 7, 16, 35] as const;
export type SchedulableReview = { id: string; dueAt: number; intervalIndex: number; lastCorrect: boolean | null; attempts: number; delayedCorrect: number; lastSeenAt: number | null };

export function scheduleAnswer(item: SchedulableReview, correct: boolean, now: number): SchedulableReview {
  if (!correct) return { ...item, dueAt: now, intervalIndex: 0, lastCorrect: false, attempts: item.attempts + 1, lastSeenAt: now };
  const index = Math.min(Math.max(0, item.intervalIndex), REVIEW_INTERVAL_DAYS.length - 1);
  const wasDelayed = index > 0 && item.dueAt <= now;
  return { ...item, dueAt: now + REVIEW_INTERVAL_DAYS[index] * 86_400_000, intervalIndex: Math.min(index + 1, REVIEW_INTERVAL_DAYS.length - 1), lastCorrect: true, attempts: item.attempts + 1, delayedCorrect: item.delayedCorrect + Number(wasDelayed), lastSeenAt: now };
}

export function masteryPercent(items: SchedulableReview[]): number {
  if (items.length === 0) return 0;
  return Math.round((items.reduce((sum, item) => sum + Math.min(item.delayedCorrect, 3) / 3, 0) / items.length) * 100);
}

export function feedMixPlan(length = 20): Array<'due' | 'weak' | 'fact' | 'preview'> {
  const due = Math.round(length * 0.6);
  const weak = Math.round(length * 0.25);
  const fact = Math.round(length * 0.1);
  const counts = { due, weak, fact, preview: Math.max(0, length - due - weak - fact) };
  const plan: Array<'due' | 'weak' | 'fact' | 'preview'> = [];
  const order = ['due', 'weak', 'due', 'fact', 'due', 'weak', 'preview'] as const;
  while (plan.length < length) {
    let added = false;
    for (const type of order) if (counts[type] > 0 && plan.length < length) { plan.push(type); counts[type] -= 1; added = true; }
    if (!added) break;
  }
  return plan;
}
