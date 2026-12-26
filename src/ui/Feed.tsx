import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Bookmark, Check, LockKeyhole } from 'lucide-react';
import type { ChoiceCard, LessonContent } from '../content/schema';
import type { ReviewItem } from '../save/progress';
import { feedMixPlan } from '../game/scheduler';
import { generateQuestion, type GeneratedQuestion } from '../game/generators';

function dailyRandom(key: string, now: number): () => number {
  let state = [...`${key}:${Math.floor(now / 86_400_000)}`].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7);
  return () => { state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0; return state / 0x1_0000_0000; };
}

export type FeedEntry = { id: string; kind: 'question' | 'fact' | 'preview'; lessonId: string | null; promptId: string | null; title: string; body: string; choices?: ChoiceCard['choices']; correctExplanation?: string; item?: ReviewItem };

export function buildFeedEntries(lessons: LessonContent[], reviews: ReviewItem[], now: number, previews: string[], pinId: string | null = null, pinIndex = 0): FeedEntry[] {
  const completed = new Map(lessons.map((lesson) => [lesson.id, lesson]));
  const questionEntries: FeedEntry[] = [];
  for (const item of reviews) {
    const lesson = completed.get(item.lessonId);
    if (!lesson) continue;
    const questions = lesson.cards.filter((card): card is ChoiceCard => card.kind === 'predict' || card.kind === 'multipleChoice');
    const itemIndex = Math.max(0, lesson.reviewItems.indexOf(item.promptId));
    const card = questions[itemIndex % Math.max(questions.length, 1)];
    if (!card) continue;
    const promptKey = item.promptId.toLowerCase();
    const generatedKind: GeneratedQuestion['kind'] | null = promptKey.includes('binary-to-decimal') || promptKey.includes('decimal-to-binary') ? 'base' : promptKey.includes('twos-complement') || promptKey.includes('signed-interpretation') ? 'twos' : promptKey.includes('endian') ? 'endian' : promptKey.includes('array') || promptKey.includes('offset') ? 'array' : null;
    const generated = generatedKind ? generateQuestion(generatedKind, dailyRandom(item.id, now)) : null;
    const prompt = generated?.prompt ?? card.prompt;
    const choices = generated?.choices ?? card.choices;
    questionEntries.push({ id: item.id, kind: 'question', lessonId: lesson.id, promptId: item.promptId, title: lesson.title, body: item.lastCorrect === false ? `Quick retry: ${prompt}` : prompt, choices, correctExplanation: choices.find((choice) => choice.correct)?.explanation, item });
  }
  const registerQuestion = lessons.length ? generateQuestion('rax', dailyRandom('interpreter-rAX', now)) : null;
  const registerEntry: FeedEntry | null = registerQuestion ? { id: `generated:rax:${Math.floor(now / 86_400_000)}`, kind: 'question', lessonId: null, promptId: 'interpreter-rax', title: 'RegisterFile · RAX now', body: registerQuestion.prompt, choices: registerQuestion.choices, correctExplanation: registerQuestion.choices.find((choice) => choice.correct)?.explanation } : null;
  if (registerEntry) questionEntries.push(registerEntry);
  const stackQuestion = lessons.length ? generateQuestion('stack', dailyRandom('stack-machine', now)) : null;
  const stackEntry: FeedEntry | null = stackQuestion ? { id: `generated:stack:${Math.floor(now / 86_400_000)}`, kind: 'question', lessonId: null, promptId: 'stack-machine-state', title: 'StackMachine · stack state', body: stackQuestion.prompt, choices: stackQuestion.choices, correctExplanation: stackQuestion.choices.find((choice) => choice.correct)?.explanation } : null;
  if (stackEntry) questionEntries.push(stackEntry);
  const weak = questionEntries.filter((entry) => entry.item?.lastCorrect === false);
  const due = questionEntries.filter((entry) => entry.item?.lastCorrect !== false && (entry.item?.dueAt ?? Infinity) <= now);
  const facts: FeedEntry[] = lessons.flatMap((lesson) => lesson.cards.filter((card) => card.kind === 'explain').map((card) => ({ id: `fact:${lesson.id}:${card.id}`, kind: 'fact' as const, lessonId: lesson.id, promptId: null, title: lesson.title, body: card.text })));
  const locked: FeedEntry[] = previews.map((title, index) => ({ id: `preview:${index}:${title}`, kind: 'preview', lessonId: null, promptId: null, title: 'Mysterious preview', body: `Coming soon · ${title}` }));
  const buckets = { due, weak, fact: facts, preview: locked };
  const cursors = { due: 0, weak: 0, fact: 0, preview: 0 };
  const result = feedMixPlan(20).map((kind, index) => {
    const bucket = buckets[kind];
    if (bucket.length) {
      const value = bucket[cursors[kind] % bucket.length];
      cursors[kind] += 1;
      return value;
    }
    const fallback = facts[index % Math.max(facts.length, 1)];
    return fallback ?? locked[index % Math.max(locked.length, 1)] ?? { id: `empty:${index}`, kind: 'preview', lessonId: null, promptId: null, title: 'Your path is waiting', body: 'Finish a lesson to add its questions here.' };
  });
  if (registerEntry) result.push(registerEntry);
  if (stackEntry) result.push(stackEntry);
  const pinned = pinId ? [...questionEntries, ...facts, ...locked].find((entry) => entry.id === pinId) : undefined;
  if (pinned && result.length) result[((pinIndex % result.length) + result.length) % result.length] = pinned;
  return result;
}

type Props = { entries: FeedEntry[]; index: number; currentId?: string | null; savedIds: string[]; nearFinishText: string; hasLessonToFinish: boolean; onContinueLesson: () => void; onIndex: (index: number, id: string) => void; onSave: (id: string) => void; onAnswer: (entry: FeedEntry, correct: boolean, firstTry: boolean) => void };
export function Feed({ entries, index, currentId, savedIds, nearFinishText, hasLessonToFinish, onContinueLesson, onIndex, onSave, onAnswer }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [firstTry, setFirstTry] = useState(true);
  const startY = useRef<number | null>(null);
  const currentPosition = currentId ? entries.findIndex((item) => item.id === currentId) : -1;
  const activeIndex = currentPosition >= 0 ? currentPosition : index;
  const entry = entries.length ? entries[activeIndex % entries.length] : undefined;
  useEffect(() => { setSelected(null); setAnswered(false); setFirstTry(true); }, [entry?.id]);
  const correct = entry?.choices?.find((choice) => choice.id === selected)?.correct ?? false;
  const next = (direction: 1 | -1) => {
    setSelected(null); setAnswered(false); setFirstTry(true);
    const nextIndex = Math.max(0, activeIndex + direction);
    onIndex(nextIndex, entries[nextIndex % Math.max(entries.length, 1)]?.id ?? '');
  };
  const saved = entry ? savedIds.includes(entry.id) : false;
  const info = entries.length;
  if (!entry) return <section className="feed-screen"><h1>Your Feed</h1><p>Finish a lesson to bring questions here.</p></section>;
  return <section className="feed-screen" onTouchStart={(event) => { startY.current = event.touches[0]?.clientY ?? null; }} onTouchEnd={(event) => { if (startY.current === null) return; const delta = startY.current - (event.changedTouches[0]?.clientY ?? startY.current); startY.current = null; if (Math.abs(delta) > 55) next(delta > 0 ? 1 : -1); }}>
    <header className="feed-header"><div><div className="eyebrow"><span className="live-dot" /> THE FEED</div><small>ONE SMALL IDEA AT A TIME</small></div><span>{(activeIndex % info) + 1} / {info}</span>{hasLessonToFinish && <button className="finish-lesson-link" onClick={onContinueLesson}>Finish this lesson →</button>}</header>
    <article className="feed-card" key={entry.id}>
      <div className="feed-card-kind">{entry.kind === 'question' ? 'QUICK CHECK' : entry.kind === 'fact' ? 'A THING TO KNOW' : 'ON YOUR HORIZON'}</div>
      <div className="feed-orbit">{entry.kind === 'preview' ? <LockKeyhole size={26} /> : entry.kind === 'fact' ? '✦' : '01'}</div>
      <h1>{entry.kind === 'question' ? entry.body : entry.title}</h1>
      {entry.kind !== 'question' && <p>{entry.body}</p>}
      {entry.kind === 'question' && entry.choices && <div className="feed-choices">{entry.choices.map((choice) => <button key={choice.id} disabled={answered && correct} className={selected === choice.id ? choice.correct ? 'correct' : 'incorrect' : ''} onClick={() => { const isCorrect = choice.correct; setSelected(choice.id); if (isCorrect) { onAnswer(entry, true, firstTry); setAnswered(true); } else { onAnswer(entry, false, firstTry); setFirstTry(false); } }}>{choice.label}{selected === choice.id && (choice.correct ? <Check size={16} /> : '↻')}</button>)}</div>}
      {entry.kind === 'question' && selected && <div className={`feed-feedback ${correct ? 'good' : 'retry'}`}>{correct ? entry.choices?.find((choice) => choice.id === selected)?.explanation : entry.choices?.find((choice) => choice.id === selected)?.explanation}</div>}
      <div className="feed-near-finish">{answered ? 'Nice work · one more idea is ready' : nearFinishText}</div>
      <button className={`feed-save ${saved ? 'saved' : ''}`} aria-label={saved ? 'Remove from Vault' : 'Save to Vault'} onClick={() => onSave(entry.id)}><Bookmark size={17} fill={saved ? 'currentColor' : 'none'} />{saved ? 'Saved to Vault' : 'Save to Vault'}</button>
    </article>
    <div className="feed-controls"><button onClick={() => next(-1)} disabled={index <= 0}><ArrowUp size={17} />Previous</button><button onClick={() => next(1)}>Next card<ArrowDown size={17} /></button></div>
    <div className="feed-swipe-hint">SWIPE UP FOR NEXT · DOWN FOR PREVIOUS</div>
  </section>;
}
