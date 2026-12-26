export type RewardState = {
  xp: number;
  combo: number;
  currentStreak: number;
  lastStreakDay: string | null;
  streakFreezeCount: number;
  streakFreezeProgress: number;
  lessonAwardDay: string | null;
  feedCorrectDay: string | null;
  feedCorrectCount: number;
  comebackQuest: boolean;
};

export type RewardSettings = { soundEnabled: boolean; reducedMotion: boolean; hideStreaks: boolean };
export const initialRewards = (): RewardState => ({ xp: 0, combo: 0, currentStreak: 0, lastStreakDay: null, streakFreezeCount: 0, streakFreezeProgress: 0, lessonAwardDay: null, feedCorrectDay: null, feedCorrectCount: 0, comebackQuest: false });
export const defaultRewardSettings = (): RewardSettings => ({ soundEnabled: true, reducedMotion: false, hideStreaks: false });
export const STREAK_MILESTONES = [3, 7, 14, 30, 50, 100];

export function learningDayKey(timestamp: number): string {
  const day = new Date(timestamp);
  day.setHours(day.getHours() - 3);
  return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
}

export function comboMultiplier(combo: number): 1 | 2 | 3 {
  return combo >= 10 ? 3 : combo >= 5 ? 2 : 1;
}

export function scoreAnswer(state: RewardState, correct: boolean, firstTry: boolean, replay = false): { state: RewardState; earnedXp: number; multiplier: 1 | 2 | 3 } {
  if (!correct) return { state: { ...state, combo: 0 }, earnedXp: 0, multiplier: 1 };
  const combo = state.combo + 1;
  const multiplier = comboMultiplier(combo);
  const earnedXp = (replay ? 1 : firstTry ? 10 : 5) * multiplier;
  return { state: { ...state, combo, xp: state.xp + earnedXp }, earnedXp, multiplier };
}

function dayDistance(previous: string, current: string): number {
  const [py, pm, pd] = previous.split('-').map(Number);
  const [cy, cm, cd] = current.split('-').map(Number);
  return Math.round((Date.UTC(cy, cm - 1, cd) - Date.UTC(py, pm - 1, pd)) / 86_400_000);
}

export function awardLesson(state: RewardState, _lessonId: string, now: number, replay = false): { state: RewardState; earnedXp: number; milestone: number | null } {
  const day = learningDayKey(now);
  const base = replay ? 5 : 20;
  const double = !replay && state.lessonAwardDay !== day;
  const earnedXp = base * (double ? 2 : 1);
  const active = recordLessonActivity(state, now);
  const next = { ...active.state, xp: active.state.xp + earnedXp, lessonAwardDay: double ? day : state.lessonAwardDay };
  const milestone = !replay && STREAK_MILESTONES.includes(next.currentStreak) && next.lastStreakDay === day ? next.currentStreak : null;
  return { state: next, earnedXp, milestone };
}

export function recordLessonActivity(state: RewardState, now: number): { state: RewardState; streakChanged: boolean; comebackQuest: boolean } {
  const day = learningDayKey(now);
  if (state.lastStreakDay === day) return { state: state.comebackQuest ? { ...state, comebackQuest: false } : state, streakChanged: false, comebackQuest: false };
  if (!state.lastStreakDay) return { state: { ...state, currentStreak: 1, lastStreakDay: day, streakFreezeProgress: Math.min(6, state.streakFreezeProgress + 1) }, streakChanged: true, comebackQuest: false };
  const distance = dayDistance(state.lastStreakDay, day);
  if (distance <= 0) return { state, streakChanged: false, comebackQuest: false };
  const missed = distance - 1;
  const coveredDays = Math.min(missed, state.streakFreezeCount);
  const canFreeze = missed > 0 && coveredDays === missed;
  const lost = missed > 0 && !canFreeze && state.currentStreak > 0;
  const currentStreak = lost ? 1 : state.currentStreak + 1;
  const earned = !lost && currentStreak > 0 && currentStreak % 7 === 0 && state.streakFreezeCount - coveredDays < 2;
  const streakFreezeCount = Math.min(2, state.streakFreezeCount - coveredDays + (earned ? 1 : 0));
  const comebackQuest = lost;
  return { state: { ...state, currentStreak, lastStreakDay: day, streakFreezeCount, streakFreezeProgress: currentStreak % 7, comebackQuest }, streakChanged: true, comebackQuest };
}

export function recordFeedCorrect(state: RewardState, now: number): { state: RewardState; keepsStreak: boolean } {
  const day = learningDayKey(now);
  const feedCorrectCount = state.feedCorrectDay === day ? state.feedCorrectCount + 1 : 1;
  const next = { ...state, feedCorrectDay: day, feedCorrectCount };
  if (feedCorrectCount < 10) return { state: next, keepsStreak: false };
  const activity = recordLessonActivity(next, now);
  return { state: activity.state, keepsStreak: true };
}
