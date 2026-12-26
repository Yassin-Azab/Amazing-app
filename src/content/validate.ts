import type { LessonContent } from './schema';

export type ValidationIssue = { lessonId: string; cardId?: string; message: string };

function stringsDeep(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(stringsDeep);
  if (value && typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>)
      .filter(([key]) => !['id', 'kind', 'answer', 'correct', 'interactive', 'world', 'durationSeconds', 'track'].includes(key))
      .flatMap(([, child]) => stringsDeep(child));
  }
  return [];
}

export function countCardWords(card: LessonContent['cards'][number]): number {
  return stringsDeep(card).join(' ').trim().split(/\s+/).filter(Boolean).length;
}

export function validateLessons(lessons: LessonContent[]): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const lessonIds = new Set<string>();
  for (const lesson of lessons) {
    if (lessonIds.has(lesson.id)) issues.push({ lessonId: lesson.id, message: 'Lesson IDs must be unique.' });
    lessonIds.add(lesson.id);
    if (lesson.cards.length < 5 || lesson.cards.length > 8) issues.push({ lessonId: lesson.id, message: 'Lessons need 5 to 8 cards.' });
    if (lesson.reviewItems.length < 2 || lesson.reviewItems.length > 4) issues.push({ lessonId: lesson.id, message: 'Lessons need 2 to 4 review items.' });
    let textOnlyInARow = 0;
    const cardIds = new Set<string>();
    for (const card of lesson.cards) {
      if (cardIds.has(card.id)) issues.push({ lessonId: lesson.id, cardId: card.id, message: 'Card IDs must be unique within a lesson.' });
      cardIds.add(card.id);
      if (countCardWords(card) > 35) issues.push({ lessonId: lesson.id, cardId: card.id, message: `Card has ${countCardWords(card)} words; maximum is 35.` });
      textOnlyInARow = card.interactive ? 0 : textOnlyInARow + 1;
      if (textOnlyInARow >= 2) issues.push({ lessonId: lesson.id, cardId: card.id, message: 'Two text-only cards cannot be adjacent.' });
      if (card.kind === 'predict' || card.kind === 'multipleChoice') {
        const choices = card.choices;
        if (choices.filter((choice) => choice.correct).length !== 1) issues.push({ lessonId: lesson.id, cardId: card.id, message: 'Each choice card needs exactly one correct answer.' });
        if (choices.some((choice) => !choice.explanation.trim())) issues.push({ lessonId: lesson.id, cardId: card.id, message: 'Every choice needs a friendly explanation.' });
      }
      if (card.kind === 'order' && card.answer.length !== card.items.length) issues.push({ lessonId: lesson.id, cardId: card.id, message: 'Order answer must include each item.' });
      if (card.kind === 'order' && card.items.some((item) => !item.explanation.trim())) issues.push({ lessonId: lesson.id, cardId: card.id, message: 'Every order item needs an explanation.' });
      if (card.kind === 'match' && card.pairs.length < 2) issues.push({ lessonId: lesson.id, cardId: card.id, message: 'Match cards need at least two pairs.' });
      if (card.kind === 'match' && card.pairs.some((pair) => !pair.explanation.trim())) issues.push({ lessonId: lesson.id, cardId: card.id, message: 'Every match needs an explanation.' });
      if (card.kind === 'swipe' && (!card.trueExplanation.trim() || !card.falseExplanation.trim())) issues.push({ lessonId: lesson.id, cardId: card.id, message: 'Swipe answers need both explanations.' });
      if (card.kind === 'tapSpot' && !card.explanation.trim()) issues.push({ lessonId: lesson.id, cardId: card.id, message: 'Tap spot needs an explanation.' });
      if (card.kind === 'typeValue' && !card.explanation.trim()) issues.push({ lessonId: lesson.id, cardId: card.id, message: 'Typed answers need an explanation.' });
      if (card.kind === 'codeStep' && card.lines.some((line) => !line.note.trim())) issues.push({ lessonId: lesson.id, cardId: card.id, message: 'Every code step needs a note.' });
    }
    if (lesson.cards.filter((card) => card.interactive).length < Math.ceil(lesson.cards.length / 2)) issues.push({ lessonId: lesson.id, message: 'At least half the cards must be interactive.' });
  }
  return issues;
}
