import { describe, expect, it } from 'vitest';
import { createReviewItems, freshSave, migrateSave, parseProgressBackupJson } from './progress';

describe('versioned progress saves', () => {
  it('starts with the welcome path node checked without marking a lesson done', () => {
    const save = freshSave();
    expect(save.schemaVersion).toBe(7);
    expect(save.completedLessonIds).toEqual(['welcome']);
    expect(save.firstTapDone).toBe(false);
    expect(save.flags).toEqual([]);
  });

  it('migrates an older save while preserving completed lessons', () => {
    const save = migrateSave({ schemaVersion: 1, completedLessonIds: ['0.1'], currentLessonId: '0.2', firstTapDone: true });
    expect(save.schemaVersion).toBe(7);
    expect(save.completedLessonIds).toEqual(['welcome', '0.1']);
    expect(save.currentLessonId).toBe('0.2');
    expect(save.currentCardIndex).toBe(0);
    expect(save.firstTapDone).toBe(true);
    expect(save.badges).toEqual([]);
    expect(save.flags).toEqual([]);
  });

  it('preserves earned badges when migrating a phase 8 save', () => {
    const save = migrateSave({ schemaVersion: 5, completedLessonIds: ['1.18'], badges: ['world-1-bits-boss'] });
    expect(save.completedLessonIds).toContain('1.18');
    expect(save.badges).toEqual(['world-1-bits-boss']);
  });

  it('preserves unique earned flags when migrating a save', () => {
    const save = migrateSave({ schemaVersion: 6, flags: ['flag{bounds_checked}', 'flag{bounds_checked}'] });
    expect(save.schemaVersion).toBe(7);
    expect(save.flags).toEqual(['flag{bounds_checked}']);
  });

  it('parses a complete progress backup with its review schedule', () => {
    const review = { id: '19.1:core', lessonId: '19.1', promptId: 'core', dueAt: 1000, intervalIndex: 1, lastCorrect: true, attempts: 2, delayedCorrect: 1, lastSeenAt: 900 };
    const backup = parseProgressBackupJson(JSON.stringify({ format: 'ring-zero-progress-backup', version: 1, save: freshSave(), reviews: [review] }));
    expect(backup.save.completedLessonIds).toEqual(['welcome']);
    expect(backup.reviews).toEqual([review]);
  });

  it('rejects malformed or unsupported progress backups', () => {
    expect(() => parseProgressBackupJson('{')).toThrow('not valid JSON');
    expect(() => parseProgressBackupJson(JSON.stringify({ format: 'other', version: 1 }))).toThrow('not supported');
    expect(() => parseProgressBackupJson(JSON.stringify({ format: 'ring-zero-progress-backup', version: 1, save: null, reviews: [] }))).toThrow('missing saved progress');
    expect(() => parseProgressBackupJson(JSON.stringify({ format: 'ring-zero-progress-backup', version: 1, save: freshSave(), reviews: [{}] }))).toThrow('review item');
  });

  it('returns a fresh safe save for malformed input', () => {
    expect(migrateSave(null).completedLessonIds).toEqual(['welcome']);
  });

  it('creates a review queue item for every lesson review prompt', () => {
    const items = createReviewItems('0.1', ['literal', 'steps'], 1000);
    expect(items.map((item) => item.id)).toEqual(['0.1:literal', '0.1:steps']);
    expect(items.every((item) => item.dueAt === 1000 && item.intervalIndex === 0 && item.attempts === 0)).toBe(true);
  });
});
