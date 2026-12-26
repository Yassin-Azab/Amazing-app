import { useState } from 'react';
import { Dices, RotateCw } from 'lucide-react';
import { generateQuestion, type GeneratedQuestion } from '../game/generators';

const kinds: { id: GeneratedQuestion['kind']; name: string }[] = [
  { id: 'base', name: 'Base conversion' }, { id: 'twos', name: 'Two’s complement' },
  { id: 'endian', name: 'Endianness' }, { id: 'array', name: 'Array offsets' }, { id: 'rax', name: 'RAX now' }
];

export function GeneratorBench() {
  const [kind, setKind] = useState<GeneratedQuestion['kind']>('base');
  const [question, setQuestion] = useState(() => generateQuestion('base'));
  const [selected, setSelected] = useState<string | null>(null);
  const [round, setRound] = useState(1);
  const start = (next: GeneratedQuestion['kind']) => { setKind(next); setQuestion(generateQuestion(next)); setSelected(null); setRound((value) => value + 1); };
  const choice = question.choices.find((item) => item.id === selected);
  return <section className="generator-bench" aria-label="Fresh number generator practice">
    <div className="eyebrow"><span className="live-dot" /> FRESH NUMBER PRACTICE</div>
    <h2>Same idea. New values.</h2>
    <div className="generator-kinds">{kinds.map((item) => <button className={kind === item.id ? 'active' : ''} key={item.id} onClick={() => start(item.id)}>{item.name}</button>)}</div>
    <article className="generator-question"><small>ROUND {round} · {kinds.find((item) => item.id === kind)?.name.toUpperCase()}</small><h3>{question.prompt}</h3>
      <div className="feed-choices">{question.choices.map((item) => <button key={item.id} disabled={Boolean(choice)} className={selected === item.id ? item.correct ? 'correct' : 'incorrect' : ''} onClick={() => setSelected(item.id)}>{item.label}</button>)}</div>
      {choice && <p className={`feed-feedback ${choice.correct ? 'good' : 'retry'}`}>{choice.explanation}</p>}
      <button className="generator-next" onClick={() => start(kind)}><RotateCw size={16} /> New numbers</button>
    </article>
    <p className="lab-hint"><Dices size={15} /> Answers are calculated from each new example, not stored as a fixed quiz.</p>
  </section>;
}
