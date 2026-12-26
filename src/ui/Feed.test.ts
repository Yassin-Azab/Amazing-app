import { describe, expect, it } from 'vitest';
import { bootCampLessons } from '../content/lessons';
import { bitsLessons } from '../content/bitsLessons';
import { createReviewItems } from '../save/progress';
import { buildFeedEntries } from './Feed';

describe('Feed entry builder', () => {
  it('uses only completed lesson questions and marks failed reviews for retry', () => {
    const lesson = bootCampLessons[0]!;
    const items = createReviewItems(lesson.id, lesson.reviewItems, 1000);
    items[0]!.lastCorrect = false;
    const entries = buildFeedEntries([lesson], [...items, ...createReviewItems('locked', ['unknown'], 1000)], 1000, []);
    const retry = entries.find((entry) => entry.id === items[0]!.id);
    expect(retry?.kind).toBe('question');
    expect(retry?.body).toMatch(/^Quick retry:/);
    expect(entries.some((entry) => entry.id === 'locked:unknown')).toBe(false);
  });

  it('can restore a saved locked preview to a selected Feed position', () => {
    const [entry] = buildFeedEntries([], [], 1000, ['The CPU'], 'preview:0:The CPU', 4);
    expect(entry?.id).toBe('preview:0:The CPU');
    expect(entry?.kind).toBe('preview');
  });

  it('uses calculated fresh-number questions for completed conversion reviews', () => {
    const lesson = bitsLessons.find((item) => item.id === '1.3')!;
    const items = createReviewItems(lesson.id, lesson.reviewItems, 1000);
    const entries = buildFeedEntries([lesson], items, 1_800_000_000_000, []);
    const entry = entries.find((item) => item.id === `${lesson.id}:binary-to-decimal`);
    expect(entry?.body).toMatch(/In binary, what is decimal \d+\?/);
    expect(entry?.choices?.filter((choice) => choice.correct)).toHaveLength(1);
  });

  it('adds a daily RAX question calculated by the teaching interpreter', () => {
    const entries = buildFeedEntries([bootCampLessons[0]!], [], 1_800_000_000_000, []);
    const entry = entries.find((item) => item.id.startsWith('generated:rax:'));
    expect(entry?.title).toBe('RegisterFile · RAX now');
    expect(entry?.body).toMatch(/After mov rax, \d+ → add rax, \d+ → sub rax, \d+, what decimal value is in RAX\?/);
    expect(entry?.choices?.filter((choice) => choice.correct)).toHaveLength(1);
    expect(entry?.correctExplanation).toMatch(/Running the instructions leaves RAX at/);
  });

  it('adds a daily stack-state question calculated by the teaching interpreter', () => {
    const entries = buildFeedEntries([bootCampLessons[0]!], [], 1_800_000_000_000, []);
    const entry = entries.find((item) => item.id.startsWith('generated:stack:'));
    expect(entry?.title).toBe('StackMachine · stack state');
    expect(entry?.body).toMatch(/On x86-64, after push rax, push rbx, pop rcx,/);
    expect(entry?.choices?.filter((choice) => choice.correct)).toHaveLength(1);
    expect(entry?.correctExplanation).toMatch(/interpreter leaves/);
  });
});
