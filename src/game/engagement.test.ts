import { describe, expect, it } from 'vitest';
import { addXpToLeague, chipdex, claimQuestBonus, initialEngagement, markCorrectAnswer, openLessonChest, petStage, rankForXp, weekKey } from './engagement';

const time = (date: string) => new Date(`${date}T12:00:00`).getTime();

describe('Chipdex, pet and ranks', () => {
  it('starts with forty established cards and hides facts until collected in the UI', () => {
    expect(chipdex).toHaveLength(40);
    expect(new Set(chipdex.map((card) => card.id)).size).toBe(40);
    expect(chipdex.every((card) => card.name && card.fact && card.world)).toBe(true);
  });

  it('grows the pet with completed worlds and advances XP ranks', () => {
    expect(petStage(0).name).toBe('Bit');
    expect(petStage(4).name).toBe('Qword');
    expect(rankForXp(0)).toBe('Bit Flipper');
    expect(rankForXp(4000)).toBe('Ring Zero');
  });
});

describe('chest drop rules', () => {
  it('drops with a one-in-three roll and guarantees a chest on the fourth lesson', () => {
    const now = time('2026-12-25');
    let state = initialEngagement(now);
    for (let count = 0; count < 3; count += 1) state = openLessonChest(state, now, () => 0.9).state;
    const fourth = openLessonChest(state, now, () => 0.99);
    expect(fourth.guaranteed).toBe(true);
    expect(fourth.reward).not.toBeNull();
    expect(fourth.state.chestsToday).toBe(1);
  });

  it('limits chest rewards to five per learning day', () => {
    const now = time('2026-12-25');
    const state = { ...initialEngagement(now), chestDay: '2026-12-25', chestsToday: 5 };
    const result = openLessonChest(state, now, () => 0);
    expect(result.reward?.kind).toBe('none');
    expect(result.state.chestsToday).toBe(5);
  });
});

describe('daily quests and self-only league', () => {
  it('claims a bonus chest only after all three daily quests', () => {
    const now = time('2026-12-25');
    let state = initialEngagement(now);
    expect(claimQuestBonus(state, now).claimed).toBe(false);
    state = openLessonChest(state, now, () => 0).state;
    for (let count = 0; count < 3; count += 1) state = markCorrectAnswer(state, now);
    state = addXpToLeague(state, 50, now);
    const claimed = claimQuestBonus(state, now);
    expect(claimed.claimed).toBe(true);
    expect(claimQuestBonus(claimed.state, now).claimed).toBe(false);
  });

  it('compares this week, last week and personal best without other players', () => {
    const previous = time('2026-12-20');
    const next = time('2026-12-21');
    const state = addXpToLeague({ ...initialEngagement(previous), weeklyXp: 120 }, 10, next);
    expect(weekKey(previous)).not.toBe(weekKey(next));
    expect(state.lastWeekXp).toBe(120);
    expect(state.weeklyXp).toBe(10);
    expect(state.bestWeekXp).toBe(120);
  });
});
