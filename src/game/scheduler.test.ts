import { describe, expect, it } from 'vitest';
import { feedMixPlan, masteryPercent, REVIEW_INTERVAL_DAYS, scheduleAnswer, type SchedulableReview } from './scheduler';

const review = (patch: Partial<SchedulableReview> = {}): SchedulableReview => ({ id: 'r', dueAt: 1000, intervalIndex: 0, lastCorrect: null, attempts: 0, delayedCorrect: 0, lastSeenAt: null, ...patch });

describe('spaced review scheduler', () => {
  it('schedules successful due reviews at 1, 3, 7, 16 and 35 days', () => {
    let item = review();
    for (const days of REVIEW_INTERVAL_DAYS) {
      item = scheduleAnswer(item, true, 1000,);
      expect(item.dueAt).toBe(1000 + days * 86_400_000);
    }
  });

  it('brings a wrong answer back immediately and drops the interval', () => {
    const item = scheduleAnswer(review({ intervalIndex: 3, lastSeenAt: 0 }), false, 50_000);
    expect(item.dueAt).toBe(50_000);
    expect(item.intervalIndex).toBe(0);
    expect(item.lastCorrect).toBe(false);
  });

  it('counts mastery only from delayed successful reviews', () => {
    const sameSession = scheduleAnswer(review({ lastCorrect: false, dueAt: 50 }), true, 50);
    const delayed = scheduleAnswer(review({ intervalIndex: 1, dueAt: 50 }), true, 50);
    expect(sameSession.delayedCorrect).toBe(0);
    expect(delayed.delayedCorrect).toBe(1);
    expect(masteryPercent([delayed])).toBe(33);
  });

  it('mixes the requested Feed proportions', () => {
    const plan = feedMixPlan(20);
    expect(plan.filter((kind) => kind === 'due')).toHaveLength(12);
    expect(plan.filter((kind) => kind === 'weak')).toHaveLength(5);
    expect(plan.filter((kind) => kind === 'fact')).toHaveLength(2);
    expect(plan.filter((kind) => kind === 'preview')).toHaveLength(1);
  });
});
