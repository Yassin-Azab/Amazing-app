export const DATABASE_NAME = 'ring-zero-progress';
export const DATABASE_VERSION = 7;
export const SAVE_KEY = 'player';
import { defaultRewardSettings, initialRewards, type RewardSettings, type RewardState } from '../game/rewards';
import { initialEngagement, type EngagementState } from '../game/engagement';
import type { SchedulableReview } from '../game/scheduler';

export type SaveData = {
  schemaVersion: 7;
  completedLessonIds: string[];
  currentLessonId: string | null;
  currentCardIndex: number;
  firstTapDone: boolean;
  rewards: RewardState;
  settings: RewardSettings;
  engagement: EngagementState;
  vaultIds: string[];
  feedIndex: number;
  feedCurrentId: string | null;
  badges: string[];
  flags: string[];
  updatedAt: number;
};
export type ReviewItem = SchedulableReview & { lessonId: string; promptId: string };
type LegacySave = Partial<SaveData>;

export const freshSave = (): SaveData => ({ schemaVersion: 7, completedLessonIds: ['welcome'], currentLessonId: null, currentCardIndex: 0, firstTapDone: false, rewards: initialRewards(), settings: defaultRewardSettings(), engagement: initialEngagement(), vaultIds: [], feedIndex: 0, feedCurrentId: null, badges: [], flags: [], updatedAt: Date.now() });

export function migrateSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') return freshSave();
  const old = raw as LegacySave;
  const completedLessonIds = Array.isArray(old.completedLessonIds) ? old.completedLessonIds.filter((id): id is string => typeof id === 'string') : [];
  return {
    schemaVersion: 7,
    completedLessonIds: [...new Set(['welcome', ...completedLessonIds])],
    currentLessonId: typeof old.currentLessonId === 'string' ? old.currentLessonId : null,
    currentCardIndex: Number.isInteger(old.currentCardIndex) && (old.currentCardIndex ?? -1) >= 0 ? old.currentCardIndex! : 0,
    firstTapDone: old.firstTapDone === true,
    rewards: { ...initialRewards(), ...(old.rewards ?? {}) },
    settings: { ...defaultRewardSettings(), ...(old.settings ?? {}) },
    engagement: { ...initialEngagement(), ...(old.engagement ?? {}) },
    vaultIds: Array.isArray(old.vaultIds) ? old.vaultIds.filter((id): id is string => typeof id === 'string') : [],
    feedIndex: Number.isInteger(old.feedIndex) && (old.feedIndex ?? -1) >= 0 ? old.feedIndex! : 0,
    feedCurrentId: typeof old.feedCurrentId === 'string' ? old.feedCurrentId : null,
    badges: Array.isArray(old.badges) ? old.badges.filter((id): id is string => typeof id === 'string') : [],
    flags: Array.isArray(old.flags) ? [...new Set(old.flags.filter((flag): flag is string => typeof flag === 'string'))] : [],
    updatedAt: typeof old.updatedAt === 'number' ? old.updatedAt : Date.now()
  };
}

export function createReviewItems(lessonId: string, promptIds: string[], now = Date.now()): ReviewItem[] {
  return promptIds.map((promptId) => ({ id: `${lessonId}:${promptId}`, lessonId, promptId, dueAt: now, intervalIndex: 0, lastCorrect: null, attempts: 0, delayedCorrect: 0, lastSeenAt: null }));
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = (event) => {
      const db = request.result;
      if (event.oldVersion < 1) db.createObjectStore('saves', { keyPath: 'key' });
      if (event.oldVersion < 2) db.createObjectStore('review', { keyPath: 'id' });
      if (event.oldVersion < 3) db.createObjectStore('settings', { keyPath: 'key' });
      if (event.oldVersion < 4) db.createObjectStore('collections', { keyPath: 'key' });
      if (event.oldVersion < 5) db.createObjectStore('feed', { keyPath: 'key' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Could not open the progress database.'));
    request.onblocked = () => reject(new Error('Close another Ring Zero tab to update saved data.'));
  });
}

export async function requestPersistentStorage(): Promise<void> {
  try { await navigator.storage?.persist?.(); } catch { /* Storage persistence is a browser preference. */ }
}

export async function loadSave(): Promise<SaveData> {
  const db = await openDatabase();
  try {
    const result = await new Promise<unknown>((resolve, reject) => {
      const request = db.transaction('saves', 'readonly').objectStore('saves').get(SAVE_KEY);
      request.onsuccess = () => resolve(request.result?.value);
      request.onerror = () => reject(request.error);
    });
    const save = result ? migrateSave(result) : freshSave();
    if (!result || (result as LegacySave).schemaVersion !== DATABASE_VERSION) await saveData(save);
    return save;
  } finally { db.close(); }
}

export async function saveData(data: SaveData): Promise<void> {
  const db = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('saves', 'readwrite');
      tx.objectStore('saves').put({ key: SAVE_KEY, value: { ...data, schemaVersion: DATABASE_VERSION, updatedAt: Date.now() } });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Could not save progress.'));
      tx.onabort = () => reject(tx.error ?? new Error('Progress save was cancelled.'));
    });
  } finally { db.close(); }
}

export async function enqueueReviewItems(lessonId: string, promptIds: string[]): Promise<void> {
  const db = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('review', 'readwrite');
      const store = tx.objectStore('review');
      for (const item of createReviewItems(lessonId, promptIds)) {
        const existing = store.get(item.id);
        existing.onsuccess = () => { if (existing.result === undefined) store.put(item); };
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Could not add review items.'));
      tx.onabort = () => reject(tx.error ?? new Error('Review queue update was cancelled.'));
    });
  } finally { db.close(); }
}

export async function listReviewItems(): Promise<ReviewItem[]> {
  const db = await openDatabase();
  try { return await new Promise((resolve, reject) => {
    const request = db.transaction('review', 'readonly').objectStore('review').getAll();
    request.onsuccess = () => resolve(request.result as ReviewItem[]);
    request.onerror = () => reject(request.error);
  }); } finally { db.close(); }
}

export async function saveReviewItem(item: ReviewItem): Promise<void> {
  const db = await openDatabase();
  try { await new Promise<void>((resolve, reject) => {
    const tx = db.transaction('review', 'readwrite');
    tx.objectStore('review').put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Could not save the review result.'));
    tx.onabort = () => reject(tx.error ?? new Error('Review update was cancelled.'));
  }); } finally { db.close(); }
}

export type ParsedProgressBackup = { save: SaveData; reviews: ReviewItem[] };
const BACKUP_FORMAT = 'ring-zero-progress-backup';
const BACKUP_VERSION = 1;

export async function createProgressBackupJson(): Promise<string> {
  const [save, reviews] = await Promise.all([loadSave(), listReviewItems()]);
  return JSON.stringify({ format: BACKUP_FORMAT, version: BACKUP_VERSION, exportedAt: new Date().toISOString(), save, reviews }, null, 2);
}

export function parseProgressBackupJson(json: string): ParsedProgressBackup {
  let raw: unknown;
  try { raw = JSON.parse(json); } catch { throw new Error('This file is not valid JSON.'); }
  if (!raw || typeof raw !== 'object') throw new Error('This file is not a Ring Zero progress backup.');
  const backup = raw as Record<string, unknown>;
  if (backup.format !== BACKUP_FORMAT || backup.version !== BACKUP_VERSION) throw new Error('This backup format is not supported.');
  if (!backup.save || typeof backup.save !== 'object' || Array.isArray(backup.save)
    || !Array.isArray((backup.save as Record<string, unknown>).completedLessonIds)) {
    throw new Error('This backup is missing saved progress.');
  }
  if (!Array.isArray(backup.reviews)) throw new Error('This backup is missing its review queue.');
  const reviews: ReviewItem[] = [];
  const seen = new Set<string>();
  for (const item of backup.reviews) {
    if (!item || typeof item !== 'object') throw new Error('A review item in this backup is invalid.');
    const review = item as Record<string, unknown>;
    const valid = typeof review.id === 'string' && review.id.length > 0 && typeof review.lessonId === 'string' && review.lessonId.length > 0
      && typeof review.promptId === 'string' && review.promptId.length > 0 && Number.isFinite(review.dueAt)
      && Number.isInteger(review.intervalIndex) && (review.intervalIndex as number) >= 0
      && Number.isInteger(review.attempts) && (review.attempts as number) >= 0
      && Number.isInteger(review.delayedCorrect) && (review.delayedCorrect as number) >= 0
      && (review.lastCorrect === null || typeof review.lastCorrect === 'boolean')
      && (review.lastSeenAt === null || (typeof review.lastSeenAt === 'number' && Number.isFinite(review.lastSeenAt)));
    if (!valid) throw new Error('A review item in this backup is invalid.');
    const parsed = review as unknown as ReviewItem;
    if (!seen.has(parsed.id)) { reviews.push(parsed); seen.add(parsed.id); }
  }
  return { save: migrateSave(backup.save), reviews };
}

export async function restoreProgressBackupJson(json: string): Promise<SaveData> {
  const { save, reviews } = parseProgressBackupJson(json);
  const updatedAt = Date.now();
  const restored = { ...save, schemaVersion: DATABASE_VERSION as 7, updatedAt };
  const db = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(['saves', 'review'], 'readwrite');
      tx.objectStore('saves').put({ key: SAVE_KEY, value: restored });
      const reviewStore = tx.objectStore('review');
      reviewStore.clear();
      for (const item of reviews) reviewStore.put(item);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Could not restore this backup.'));
      tx.onabort = () => reject(tx.error ?? new Error('Backup restore was cancelled.'));
    });
  } finally { db.close(); }
  return restored;
}
