import { useState } from 'react';
import { Check, RotateCw, Shield } from 'lucide-react';
import { assemblyLessonsPart1 } from '../content/assemblyLessonsPart1';
import { assemblyLessonsPart2 } from '../content/assemblyLessonsPart2';
import type { LessonContent } from '../content/schema';
import type { ChoiceCard } from '../content/schema';

export function AssemblyBoss({ earned, onWin, lessons = [...assemblyLessonsPart1, ...assemblyLessonsPart2], worldNumber = 6, title = 'Branch Breaker' }: { earned: boolean; onWin: () => void; lessons?: LessonContent[]; worldNumber?: number; title?: string }) {
  const questions = lessons.flatMap((lesson) => {
    const card = lesson.cards.find((item): item is ChoiceCard => (item.kind === 'multipleChoice' || item.kind === 'predict') && item.id === 'check-one');
    return card ? [{ title: lesson.title, prompt: card.prompt, choices: card.choices }] : [];
  });
  const [started, setStarted] = useState(false);
  const [round, setRound] = useState(0);
  const [lives, setLives] = useState(3);
  const [selected, setSelected] = useState<string | null>(null);
  const [won, setWon] = useState(false);
  const [lost, setLost] = useState(false);
  const question = questions[round];
  const answer = question?.choices.find((choice) => choice.id === selected);
  const choose = (id: string) => {
    if (selected) return;
    setSelected(id);
    if (!question?.choices.find((choice) => choice.id === id)?.correct) {
      const remaining = lives - 1;
      setLives(remaining);
      if (remaining === 0) setLost(true);
    }
  };
  const advance = () => {
    if (!answer) return;
    if (round + 1 >= questions.length) { setWon(true); onWin(); return; }
    setRound((value) => value + 1);
    setSelected(null);
  };
  const retry = () => { setStarted(true); setRound(0); setLives(3); setSelected(null); setWon(false); setLost(false); };

  return <section className="bits-boss assembly-boss">
    <div className="boss-heading"><span className="boss-icon"><Shield size={18} /></span><div><div className="eyebrow">WORLD {worldNumber} · BOSS BATTLE</div><h3>{title}</h3></div>{earned && <span className="boss-earned">BADGE EARNED</span>}</div>
    {!started && !won && <><p>{questions.length} mixed puzzles. You have three lives. A retry costs nothing.</p><button className="boss-button" onClick={() => setStarted(true)}>{earned ? 'Play again' : 'Start the boss battle'} <span>→</span></button></>}
    {started && !won && !lost && question && <div className="boss-round"><div className="boss-status"><span>PUZZLE {round + 1} / {questions.length}</span><span>{Array.from({ length: lives }, (_, i) => <i key={i}>♥</i>)}{Array.from({ length: 3 - lives }, (_, i) => <i className="empty-life" key={`empty-${i}`}>♥</i>)}</span></div><small>{question.title}</small><h4>{question.prompt}</h4><div className="boss-choices">{question.choices.map((choice) => <button key={choice.id} disabled={Boolean(selected)} className={selected === choice.id ? choice.correct ? 'correct' : 'incorrect' : ''} onClick={() => choose(choice.id)}>{choice.label}</button>)}</div>{answer && <div className={`feed-feedback ${answer.correct ? 'good' : 'retry'}`}>{answer.explanation}</div>}{selected && lives > 0 && <button className="boss-button" onClick={advance}>Next puzzle <span>→</span></button>}</div>}
    {lost && <div className="boss-result"><span>THAT ROUND IS OVER</span><h4>Want to try again?</h4><p>Nothing is lost. Your lessons are still here to help.</p><button className="boss-button" onClick={retry}><RotateCw size={16} /> Retry with 3 lives</button></div>}
    {won && <div className="boss-result boss-victory"><span><Check size={15} /> BOSS CLEARED</span><h4>{title} cleared.</h4><p>You earned the {title} badge.</p><button className="boss-button" onClick={retry}><RotateCw size={16} /> Play again</button></div>}
  </section>;
}
