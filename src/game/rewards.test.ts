import { describe, expect, it } from 'vitest';
import { awardLesson, comboMultiplier, initialRewards, learningDayKey, recordFeedCorrect, recordLessonActivity, scoreAnswer } from './rewards';

const timestamp = (date: string, hour = 12) => new Date(`${date}T${String(hour).padStart(2, '0')}:00:00`).getTime();

describe('XP and combo rules', () => {
  it('gives first-try and retry points, and resets combo after a miss', () => {
    const first = scoreAnswer(initialRewards(), true, true);
    expect(first.earnedXp).toBe(10);
    const retry = scoreAnswer(first.state, true, false);
    expect(retry.earnedXp).toBe(5);
    expect(scoreAnswer(retry.state, false, false).state.combo).toBe(0);
  });

  it('raises combo multipliers at five and ten correct answers', () => {
    expect(comboMultiplier(4)).toBe(1);
    expect(comboMultiplier(5)).toBe(2);
    expect(comboMultiplier(10)).toBe(3);
  });

  it('doubles the first lesson each day and gives replays little XP', () => {
    const now = timestamp('2026-12-25');
    const first = awardLesson(initialRewards(), '0.1', now);
    expect(first.earnedXp).toBe(40);
    expect(awardLesson(first.state, '0.1', now).earnedXp).toBe(20);
    expect(awardLesson(first.state, '0.1', now, true).earnedXp).toBe(5);
    expect(scoreAnswer(initialRewards(), true, true, true).earnedXp).toBe(1);
  });

  it('awards one streak freeze at seven active days and never holds over two', () => {
    let state = initialRewards();
    for (let day = 1; day <= 7; day += 1) state = recordLessonActivity(state, timestamp(`2026-12-${String(day).padStart(2, '0')}`)).state;
    expect(state.currentStreak).toBe(7);
    expect(state.streakFreezeCount).toBe(1);
    state = { ...state, streakFreezeCount: 2, currentStreak: 13 };
    state = recordLessonActivity(state, timestamp('2026-12-08')).state;
    expect(state.streakFreezeCount).toBe(2);
  });
});

describe('streak rules', () => {
  it('rolls the local learning day at 3 a.m.', () => {
    expect(learningDayKey(timestamp('2026-12-25', 2))).toBe('2026-12-24');
    expect(learningDayKey(timestamp('2026-12-25', 3))).toBe('2026-12-25');
  });

  it('keeps a streak with lesson activity and automatically spends a freeze for one missed day', () => {
    const first = recordLessonActivity(initialRewards(), timestamp('2026-12-20')).state;
    const frozen = recordLessonActivity({ ...first, streakFreezeCount: 1 }, timestamp('2026-12-22')).state;
    expect(frozen.currentStreak).toBe(2);
    expect(frozen.streakFreezeCount).toBe(0);
  });

  it('resets a lost streak and offers a comeback quest without guilt', () => {
    const first = recordLessonActivity(initialRewards(), timestamp('2026-12-20')).state;
    const missed = recordLessonActivity(first, timestamp('2026-12-23'));
    expect(missed.state.currentStreak).toBe(1);
    expect(missed.comebackQuest).toBe(true);
    expect(recordLessonActivity(missed.state, timestamp('2026-12-23')).state.comebackQuest).toBe(false);
  });

  it('uses ten correct feed answers to keep a streak', () => {
    let state = initialRewards();
    for (let index = 0; index < 9; index += 1) state = recordFeedCorrect(state, timestamp('2026-12-25')).state;
    const tenth = recordFeedCorrect(state, timestamp('2026-12-25'));
    expect(tenth.keepsStreak).toBe(true);
    expect(tenth.state.currentStreak).toBe(1);
  });
});
