import { useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, Check, GripVertical, RotateCcw } from 'lucide-react';
import type { Card, ChoiceCard, LessonContent, MatchCard, OrderCard } from '../content/schema';
import { BitBoard } from '../tools/BitBoard';
import { MemoryGrid } from '../tools/MemoryGrid';

type Props = { lesson: LessonContent; nextLesson?: { id: string; title: string }; onNext: () => void; initialIndex?: number; onExit: () => void; onComplete: (lessonId: string) => void; onProgress: (lessonId: string, cardIndex: number) => void; onInteraction: () => void; onAnswer: (correct: boolean, firstTry: boolean) => void; reducedMotion: boolean };
export function LessonPlayer({ lesson, nextLesson, onNext, initialIndex = 0, onExit, onComplete, onProgress, onInteraction, onAnswer, reducedMotion }: Props) {
  const [index, setIndex] = useState(Math.min(initialIndex, lesson.cards.length - 1));
  const [done, setDone] = useState(false);
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [order, setOrder] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [leftChoice, setLeftChoice] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [typed, setTyped] = useState('');
  const [attempted, setAttempted] = useState<Record<string, boolean>>({});
  const [solved, setSolved] = useState<Record<string, boolean>>({});
  const swipeStart = useRef<number | null>(null);
  const card = lesson.cards[index];

  const next = () => {
    if (index >= lesson.cards.length - 1) {
      setDone(true);
      onComplete(lesson.id);
      return;
    }
    const nextIndex = index + 1;
    setIndex(nextIndex);
    setStep(0); setSelected(null); setOrder([]); setMatched([]); setLeftChoice(null); setNotice(''); setTyped('');
    onProgress(lesson.id, nextIndex);
  };
  const markTap = () => onInteraction();
  const recordAnswer = (correct: boolean, answerKey = card.id) => {
    const key = `${card.id}:${answerKey}`;
    if (solved[key]) return;
    const firstTry = !attempted[key];
    setAttempted((current) => ({ ...current, [key]: true }));
    if (correct) setSolved((current) => ({ ...current, [key]: true }));
    onAnswer(correct, firstTry);
  };
  const choose = (choiceId: string) => {
    markTap(); setSelected(choiceId);
    if (card.kind === 'predict' || card.kind === 'multipleChoice') recordAnswer(card.choices.find((choice) => choice.id === choiceId)?.correct === true);
    else if (card.kind === 'tapSpot') recordAnswer(choiceId === card.answer);
    else if (card.kind === 'swipe') recordAnswer((choiceId === 'true') === card.answer);
  };

  if (done) return <section className="lesson-player completion" aria-live="polite">
    <div className="complete-orbit"><Check size={38} /></div><div className="eyebrow">BOOT CAMP · COMPLETE</div>
    <h1>That clicked.</h1><p>You finished <strong>{lesson.title}</strong>. The next lesson is ready whenever you are.</p>
    <div className="review-earned"><span>REVIEW QUEUE</span>{lesson.reviewItems.length} ideas saved for later</div>
    {lesson.challenge && <div className="flag-earned"><span>FLAG ADDED TO YOUR COLLECTION</span><code>{lesson.challenge.flag}</code><small>Difficulty: {lesson.challenge.difficulty}</small></div>}
    {lesson.resource && <a className="lesson-resource" href={lesson.resource.url} target="_blank" rel="noreferrer">{lesson.resource.label}<small>{lesson.resource.note}</small></a>}
    {nextLesson && <div className="next-preview"><span>NEXT UP</span><strong>{nextLesson.title}</strong></div>}
    {nextLesson && <button className="lesson-primary" onClick={onNext}>One more lesson <ArrowRight size={18} /></button>}
    <button className="lesson-secondary" onClick={onExit}>Back to your path</button>
  </section>;

  return <section className={`lesson-player ${reducedMotion ? 'reduced-motion' : ''}`}>
    <header className="lesson-top"><button className="icon-button" aria-label="Exit lesson" onClick={onExit}><ArrowLeft size={20} /></button><div className="lesson-progress"><div className="progress-copy"><span>BOOT CAMP · {lesson.id}</span><span>{index + 1} / {lesson.cards.length}</span></div><div className="meter"><i style={{ width: `${((index + 1) / lesson.cards.length) * 100}%` }} /></div></div></header>
    {lesson.challenge && <div className="challenge-banner"><span>FLAG CHALLENGE</span><strong>{lesson.challenge.difficulty}</strong><small>Quiz only · no real kernel code</small></div>}
    <div className="lesson-card" key={`${lesson.id}:${index}`}>
      <div className="card-kicker">{card.id === 'hook' ? '01 · HOOK' : card.id === 'teaser' ? 'LAST · TEASER' : card.kind.toUpperCase()}</div>
      <h1>{card.text.replace(/^(Hook|Show|Try|Check) · /, '')}</h1>
      {card.kind === 'explain' && <>
        <MachineVisual type={card.visual ?? 'reader'} />
        {card.analogy && <p className="lesson-body">{card.analogy}</p>}
        {card.breakPoint && <p className="analogy-break"><span>WHERE IT BREAKS</span>{card.breakPoint}</p>}
      </>}
      {(card.kind === 'predict' || card.kind === 'multipleChoice') && <ChoiceInteraction card={card} selected={selected} onSelect={choose} />}
      {card.kind === 'tapSpot' && <div className="tap-interaction"><p>{card.prompt}</p><div className="tap-spots">{card.spots.map((spot) => <button key={spot.id} className={`tap-spot ${selected === spot.id ? spot.id === card.answer ? 'right' : 'wrong' : ''}`} onClick={() => { choose(spot.id); setNotice(spot.id === card.answer ? card.explanation : `That is ${spot.label}. Look for the part that carries out instructions.`); }}>{spot.label}</button>)}</div>{notice && <Feedback good={selected === card.answer} text={notice} />}</div>}
      {card.kind === 'order' && <OrderInteraction card={card} order={order} setOrder={setOrder} markTap={markTap} onAnswer={recordAnswer} notice={notice} setNotice={setNotice} />}
      {card.kind === 'match' && <MatchInteraction card={card} matched={matched} setMatched={setMatched} leftChoice={leftChoice} setLeftChoice={setLeftChoice} markTap={markTap} onAnswer={(correct, answerKey) => recordAnswer(correct, answerKey)} notice={notice} setNotice={setNotice} />}
      {card.kind === 'swipe' && <div className="choice-stack"><p>{card.prompt}</p><div className="swipe-zone" onPointerDown={(event) => { swipeStart.current = event.clientX; }} onPointerUp={(event) => { if (swipeStart.current === null) return; const distance = event.clientX - swipeStart.current; swipeStart.current = null; if (Math.abs(distance) > 42) { const value = distance > 0 ? 'true' : 'false'; choose(value); setNotice(card.answer ? card.trueExplanation : card.falseExplanation); } }}><span>← FALSE</span><strong>SWIPE</strong><span>TRUE →</span></div><div className="swipe-buttons"><button className="choice-button" onClick={() => { choose('false'); setNotice(card.answer ? card.trueExplanation : card.falseExplanation); }}>FALSE</button><button className="choice-button" onClick={() => { choose('true'); setNotice(card.answer ? card.trueExplanation : card.falseExplanation); }}>TRUE</button></div>{notice && <Feedback good={(selected === 'true') === card.answer} text={notice} />}</div>}
      {card.kind === 'typeValue' && <div className="type-interaction"><p>{card.prompt}</p><form onSubmit={(event) => { event.preventDefault(); markTap(); const good = typed.trim().toLowerCase() === card.answer.toLowerCase(); recordAnswer(good); setSelected(good ? 'yes' : 'no'); setNotice(good ? card.explanation : `“${typed.trim()}” is not the expected value. ${card.explanation}`); }}><input aria-label="Your answer" value={typed} onChange={(event) => setTyped(event.target.value)} placeholder={card.placeholder} /><button className="small-primary" type="submit">Check</button></form>{notice && <Feedback good={selected === 'yes'} text={notice} />}</div>}
      {card.kind === 'codeStep' && <div className="code-interaction"><p>{card.prompt}</p><div className="code-window">{card.lines.map((line, lineIndex) => <div key={`${line.code}-${lineIndex}`} className={lineIndex === step ? 'code-line current' : lineIndex < step ? 'code-line passed' : 'code-line'}><span>{String(lineIndex + 1).padStart(2, '0')}</span><code>{line.code}</code>{lineIndex < step && <Check size={14} />}</div>)}</div><p className="step-note" aria-live="polite">{card.lines[Math.min(step, card.lines.length - 1)]?.note}</p><button className="small-primary" onClick={() => { markTap(); setStep((current) => Math.min(current + 1, card.lines.length - 1)); setSelected(step >= card.lines.length - 1 ? 'done' : 'step'); }}>{step >= card.lines.length - 1 ? 'Run that step again' : 'Next step'} <ArrowRight size={15} /></button></div>}
      {card.kind === 'tool' && <div className="tool-card-interaction"><p>{card.prompt}</p>{card.tool === 'BitBoard' ? <BitBoard /> : <MemoryGrid />}</div>}
    </div>
    <footer className="lesson-footer">
      <div className="card-dots" aria-label={`Card ${index + 1} of ${lesson.cards.length}`}>{lesson.cards.map((item, dot) => <i key={item.id} className={dot === index ? 'current' : dot < index ? 'past' : ''} />)}</div>
      <button className="lesson-primary" disabled={card.interactive && !canContinue(card, selected, step, order, matched)} onClick={next}>{index === lesson.cards.length - 1 ? 'Finish lesson' : 'Continue'} <ArrowRight size={18} /></button>
    </footer>
  </section>;
}

function canContinue(card: Card, selected: string | null, step: number, order: string[], matched: string[]) {
  if (card.kind === 'tool') return true;
  if (card.kind === 'codeStep') return step >= card.lines.length - 1 || selected === 'done';
  if (card.kind === 'order') return order.length === card.items.length && order.every((id, i) => id === card.answer[i]);
  if (card.kind === 'match') return matched.length === card.pairs.length;
  return selected !== null && (card.kind === 'tapSpot' ? selected === card.answer : card.kind === 'typeValue' ? selected === 'yes' : card.kind === 'predict' || card.kind === 'multipleChoice' ? card.choices.find((choice) => choice.id === selected)?.correct === true : true);
}

function ChoiceInteraction({ card, selected, onSelect }: { card: ChoiceCard; selected: string | null; onSelect: (id: string) => void }) {
  const choice = card.choices.find((item) => item.id === selected);
  return <div className="choice-stack"><p>{card.prompt}</p>{card.choices.map((item, index) => <button key={item.id} disabled={choice?.correct === true} className={`choice-button ${selected === item.id ? item.correct ? 'right' : 'wrong' : ''}`} onClick={() => onSelect(item.id)}><span className="choice-key">{String.fromCharCode(65 + index)}</span>{item.label}{selected === item.id && (item.correct ? <Check size={16} /> : <RotateCcw size={15} />)}</button>)}{choice && <Feedback good={choice.correct} text={choice.explanation} />}</div>;
}

function OrderInteraction({ card, order, setOrder, markTap, onAnswer, notice, setNotice }: { card: OrderCard; order: string[]; setOrder: (value: string[]) => void; markTap: () => void; onAnswer: (correct: boolean) => void; notice: string; setNotice: (value: string) => void }) {
  const ids = order.length ? order : card.items.map((item) => item.id);
  const arranged = ids.map((id) => card.items.find((item) => item.id === id)!).filter(Boolean);
  const move = (position: number, amount: number) => { markTap(); const target = position + amount; if (target < 0 || target >= ids.length) return; const copy = [...ids]; [copy[position], copy[target]] = [copy[target], copy[position]]; setOrder(copy); setNotice(''); };
  const check = () => { markTap(); const good = ids.every((id, i) => id === card.answer[i]); onAnswer(good); if (good) setOrder(ids); setNotice(good ? 'That order is right.' : 'Not quite. Think about what must happen before the CPU can run app instructions.'); };
  return <div className="order-interaction"><p>{card.prompt}</p><ol>{arranged.map((item, index) => <li key={item.id} draggable onDragStart={(event) => event.dataTransfer.setData('text/plain', String(index))} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { const from = Number(event.dataTransfer.getData('text/plain')); const copy = [...ids]; const [taken] = copy.splice(from, 1); copy.splice(index, 0, taken); setOrder(copy); markTap(); }}><GripVertical size={16} /><span>{item.label}</span><button aria-label={`Move ${item.label} up`} onClick={() => move(index, -1)}><ArrowDown size={14} className="up-arrow" /></button><button aria-label={`Move ${item.label} down`} onClick={() => move(index, 1)}><ArrowDown size={14} /></button></li>)}</ol><button className="small-primary" onClick={check}>Check order</button>{notice && <Feedback good={notice === 'That order is right.'} text={notice} />}</div>;
}

function MatchInteraction({ card, matched, setMatched, leftChoice, setLeftChoice, markTap, onAnswer, notice, setNotice }: { card: MatchCard; matched: string[]; setMatched: (value: string[]) => void; leftChoice: string | null; setLeftChoice: (value: string | null) => void; markTap: () => void; onAnswer: (correct: boolean, answerKey: string) => void; notice: string; setNotice: (value: string) => void }) {
  const selectedPair = card.pairs.find((pair) => pair.id === leftChoice);
  const rightOptions = [...card.pairs].reverse();
  const matchRight = (id: string) => {
    if (!selectedPair) return;
    markTap();
    if (selectedPair.id === id) { onAnswer(true, selectedPair.id); setMatched([...matched, id]); setNotice(selectedPair.explanation); }
    else { onAnswer(false, selectedPair.id); setNotice(`Not that one. ${selectedPair.explanation}`); }
    setLeftChoice(null);
  };
  return <div className="match-interaction"><p>{card.prompt}</p><div className="match-columns"><div>{card.pairs.filter((pair) => !matched.includes(pair.id)).map((pair) => <button key={pair.id} className={leftChoice === pair.id ? 'selected' : ''} onClick={() => { markTap(); setLeftChoice(pair.id); setNotice(''); }}>{pair.left}</button>)}</div><div>{rightOptions.filter((pair) => !matched.includes(pair.id)).map((pair) => <button key={pair.id} disabled={!leftChoice} onClick={() => matchRight(pair.id)}>{pair.right}</button>)}</div></div>{matched.length === card.pairs.length && <Feedback good text="Every teammate has the right job." />}{notice && matched.length !== card.pairs.length && <Feedback good={card.pairs.some((pair) => matched.includes(pair.id) && pair.explanation === notice)} text={notice} />}</div>;
}

function Feedback({ good, text }: { good: boolean; text: string }) { return <div className={`feedback ${good ? 'good' : 'try-again'}`} role="status"><span>{good ? '✓' : '↻'}</span>{text}</div>; }

function MachineVisual({ type }: { type: 'reader' | 'team' | 'launch' | 'memory' | 'address' | 'pointer' | 'pointer-chain' | 'array' | 'string' | 'struct' | 'alignment' | 'c-source' | 'c-variable' | 'c-function' | 'c-flow' | 'c-pointer' | 'c-heap' | 'c-undefined' | 'cpu-work' | 'logic-gate' | 'alu' | 'register-pockets' | 'register-map' | 'subregisters' | 'rip' | 'cpu-cycle' | 'cpu-clock' | 'cpu-flags' | 'cpu-isa' | 'cpu-cisc-risc' | 'cpu-pipeline' | 'cpu-predictor' | 'cpu-cores' | 'cpu-ladder' | 'cache-line' | 'cache-hit' | 'cache-levels' | 'adder-circuit' | 'bit-memory' | 'von-neumann' | 'system-bus' | 'memory-mapped-io' | 'dma' | 'float-layout' | 'float-approx' | 'simd-lanes' | 'ooo-flow' | 'asm-bytes' | 'asm-anatomy' | 'asm-register-mov' | 'asm-memory-mov' | 'asm-arithmetic' | 'asm-div-shift' | 'asm-lea' | 'asm-zero' | 'asm-compare' | 'asm-jump' | 'asm-equal' | 'asm-signed-unsigned' | 'asm-if-else' | 'asm-loop' | 'arm64-postcard' | `asm-depth-${string}` | `stack-${string}` | `os-${string}` | `vm-${string}` | `design-${string}` | `linux-${string}` | `reverse-${string}` | `windows-${string}` | `kernel-${string}` | `finale-${string}` }) {
  if (type === 'memory') return <div className="machine-visual memory-visual"><span>MEMORY STREET</span><div><i>0x1000</i><b>2A</b></div><div><i>0x1001</i><b>7F</b></div><div><i>0x1002</i><b>00</b></div></div>;
  if (type === 'address') return <div className="machine-visual address-visual"><div><i>0x1000</i><b>2A</b></div><ArrowRight size={19} /><strong>one numbered byte location</strong></div>;
  if (type === 'pointer') return <div className="machine-visual pointer-visual"><div><i>pointer box</i><b>0x1002</b></div><ArrowRight size={19} /><div><i>target at 0x1002</i><b>7F</b></div></div>;
  if (type === 'pointer-chain') return <div className="machine-visual pointer-visual"><div><i>first box</i><b>0x1008</b></div><ArrowRight size={16} /><div><i>second box</i><b>0x1002</b></div><ArrowRight size={16} /><div><i>target</i><b>7F</b></div></div>;
  if (type === 'array') return <div className="machine-visual array-visual"><span>INT ARRAY · 4 BYTES EACH</span>{[12, 34, 56, 78].map((value, i) => <div key={value}><i>index {i}</i><b>{value}</b></div>)}</div>;
  if (type === 'string') return <div className="machine-visual array-visual"><span>C STRING · BYTE VALUES</span>{['C', 'A', 'T', '\\0'].map((value, i) => <div key={i}><i>byte {i}</i><b>{value}</b></div>)}</div>;
  if (type === 'struct') return <div className="machine-visual struct-visual"><span>STRUCT · MEMBER OFFSETS</span><div><i>+0</i><b>age</b></div><div><i>+4</i><b>score</b></div><small>compiler may add padding</small></div>;
  if (type === 'alignment') return <div className="machine-visual struct-visual"><span>ALIGNED MEMBERS</span><div><i>+0</i><b>byte</b></div><div className="padding-cell"><i>+1..3</i><b>padding</b></div><div><i>+4</i><b>32-bit</b></div></div>;
  if (type === 'c-source') return <div className="machine-visual c-visual"><span>YOUR C SOURCE</span><code>int total = 2 + 3;</code><ArrowRight size={18} /><strong>machine steps</strong></div>;
  if (type === 'c-variable') return <div className="machine-visual c-visual"><span>TYPE · NAME · VALUE</span><code>int <b>score</b> = <em>7</em>;</code></div>;
  if (type === 'c-function') return <div className="machine-visual c-visual"><span>INPUTS → RESULT</span><code>add(2, 3)</code><ArrowRight size={18} /><strong>5</strong></div>;
  if (type === 'c-flow') return <div className="machine-visual c-visual"><span>CONTROL FLOW</span><code>if (ready) → act</code><ArrowRight size={18} /><code>while (work) ↻</code></div>;
  if (type === 'c-pointer') return <div className="machine-visual c-visual"><span>C · ADDRESS AND VALUE</span><code>&amp;score → 0x1000</code><ArrowRight size={18} /><code>*ptr → 7</code></div>;
  if (type === 'c-heap') return <div className="machine-visual c-visual"><span>DYNAMIC STORAGE LIFETIME</span><code>malloc → use → free</code><ArrowRight size={18} /><strong>request · check · release</strong></div>;
  if (type === 'c-undefined') return <div className="machine-visual c-visual"><span>C LANGUAGE GUARANTEE</span><code>signed overflow</code><ArrowRight size={18} /><strong>no required result</strong></div>;
  if (type === 'cpu-work') return <div className="machine-visual cpu-visual"><span>INSTRUCTION → CPU → UPDATED STATE</span><code>add eax, 3</code><ArrowRight size={17} /><b>ALU</b><ArrowRight size={17} /><code>EAX = 5</code></div>;
  if (type === 'logic-gate') return <div className="machine-visual cpu-visual"><span>AND GATE · BOTH INPUTS ON</span><code>1</code><strong>AND</strong><code>1</code><ArrowRight size={17} /><b>1</b></div>;
  if (type === 'alu') return <div className="machine-visual cpu-visual"><span>ARITHMETIC LOGIC UNIT</span><code>2 + 3</code><ArrowRight size={17} /><b>ALU</b><ArrowRight size={17} /><code>5 + flags</code></div>;
  if (type === 'register-pockets') return <div className="machine-visual register-visual"><span>CPU · NAMED VALUE SLOTS</span>{['RAX · 5', 'RBX · 9', 'RCX · 0'].map((item) => <code key={item}>{item}</code>)}</div>;
  if (type === 'register-map') return <div className="machine-visual register-visual register-map-visual"><span>X86-64 · INTEGER REGISTERS</span>{['RAX RBX RCX RDX', 'RSI RDI RBP RSP', 'R8 R9 R10 R11', 'R12 R13 R14 R15'].map((item) => <code key={item}>{item}</code>)}</div>;
  if (type === 'subregisters') return <div className="machine-visual subregister-visual"><span>ONE REGISTER · LOW BITS</span><div><i>RAX · 64</i><b>64 bits</b></div><div><i>EAX · 32</i><b>low 32</b></div><div><i>AX · 16</i><b>low 16</b></div><div><i>AL · 8</i><b>low 8</b></div></div>;
  if (type === 'rip') return <div className="machine-visual cpu-visual"><span>X86-64 · INSTRUCTION FLOW</span><code>RIP → 0x401000</code><ArrowRight size={17} /><b>fetch next</b></div>;
  if (type === 'cpu-cycle') return <div className="machine-visual cpu-visual"><span>SIMPLIFIED INSTRUCTION FLOW</span><code>FETCH</code><ArrowRight size={15} /><code>DECODE</code><ArrowRight size={15} /><code>EXECUTE</code><ArrowRight size={15} /><code>WRITE BACK</code></div>;
  if (type === 'cpu-clock') return <div className="machine-visual cpu-visual"><span>CLOCK RATE ≠ INSTRUCTION RATE</span><code>3 GHz</code><ArrowRight size={17} /><b>~3 billion cycles / second</b></div>;
  if (type === 'cpu-flags') return <div className="machine-visual cpu-visual"><span>X86-64 · STATUS FLAGS</span><code>ZF · zero</code><code>CF · carry</code><code>OF · signed overflow</code></div>;
  if (type === 'cpu-isa') return <div className="machine-visual cpu-visual"><span>DIFFERENT MACHINE INSTRUCTION SETS</span><code>x86-64</code><span>≠</span><code>ARM64</code></div>;
  if (type === 'cpu-cisc-risc') return <div className="machine-visual cpu-visual"><span>BROAD DESIGN TRADITIONS</span><code>x86-64 · often CISC</code><code>ARM64 · often RISC</code><b>not a speed ranking</b></div>;
  if (type === 'cpu-pipeline') return <div className="machine-visual cpu-visual"><span>SIMPLIFIED PIPELINE · DIFFERENT WORK AT ONCE</span><code>A · execute</code><code>B · decode</code><code>C · fetch</code></div>;
  if (type === 'cpu-predictor') return <div className="machine-visual cpu-visual"><span>BRANCH PREDICTION</span><code>guess path</code><ArrowRight size={16} /><b>right: continue</b><b>wrong: recover</b></div>;
  if (type === 'cpu-cores') return <div className="machine-visual cpu-visual"><span>SIMPLIFIED PROCESSOR</span><code>CORE 0 · T0 / T1</code><code>CORE 1 · T0</code></div>;
  if (type === 'cpu-ladder') return <div className="machine-visual cpu-visual"><span>NEARER TO FARTHER · TYPICAL</span><code>registers</code><ArrowRight size={15} /><code>caches</code><ArrowRight size={15} /><code>RAM</code><ArrowRight size={15} /><code>SSD</code></div>;
  if (type === 'cache-line') return <div className="machine-visual cpu-visual"><span>COMMON X86-64 EXAMPLE · 64-BYTE LINE</span>{['00', '01', '02', '03', '…', '63'].map((byte, index) => <code key={`${byte}-${index}`}>{byte}</code>)}</div>;
  if (type === 'cache-hit') return <div className="machine-visual cpu-visual"><span>LOOK FOR THE REQUESTED LINE</span><code>near cache</code><ArrowRight size={16} /><b>hit · found</b><b>miss · check farther</b></div>;
  if (type === 'cache-levels') return <div className="machine-visual cpu-visual"><span>TYPICAL IDEA · CPU DETAILS VARY</span><code>L1 · closest</code><ArrowRight size={15} /><code>L2</code><ArrowRight size={15} /><code>L3 · may be shared</code></div>;
  if (type === 'adder-circuit') return <div className="machine-visual cpu-visual"><span>FULL ADDER · INPUT BITS</span><code>A</code><code>B</code><code>carry-in</code><ArrowRight size={15} /><b>gate logic</b><ArrowRight size={15} /><code>sum + carry</code></div>;
  if (type === 'bit-memory') return <div className="machine-visual cpu-visual"><span>ONE-BIT CIRCUIT STATE</span><code>write 1</code><ArrowRight size={15} /><b>feedback holds</b><ArrowRight size={15} /><code>read 1</code></div>;
  if (type === 'von-neumann') return <div className="machine-visual cpu-visual"><span>CLASSIC VON NEUMANN MODEL</span><code>CPU</code><ArrowRight size={15} /><code>shared memory</code><ArrowRight size={15} /><code>I/O</code><small>instructions + data</small></div>;
  if (type === 'system-bus') return <div className="machine-visual cpu-visual"><span>SIMPLIFIED INTERCONNECT ROLES</span><code>address</code><code>control</code><code>data</code><ArrowRight size={15} /><b>other component</b></div>;
  if (type === 'memory-mapped-io') return <div className="machine-visual cpu-visual"><span>SOME SYSTEMS · DEVICE ADDRESS MAP</span><code>CPU access</code><ArrowRight size={15} /><code>mapped register</code><ArrowRight size={15} /><b>device action</b></div>;
  if (type === 'dma') return <div className="machine-visual cpu-visual"><span>DMA · CPU SETS UP, DEVICE TRANSFERS</span><code>memory</code><ArrowRight size={15} /><b>device</b><span>completion signal</span></div>;
  if (type === 'float-layout') return <div className="machine-visual cpu-visual"><span>IEEE 754 FLOATING POINT</span><code>sign</code><code>exponent</code><code>fraction</code></div>;
  if (type === 'float-approx') return <div className="machine-visual cpu-visual"><span>IEEE 754 BINARY64 · COMMON EXAMPLE</span><code>0.1 approx</code><code>+ 0.2 approx</code><ArrowRight size={15} /><b>0.30000000000000004</b></div>;
  if (type === 'simd-lanes') return <div className="machine-visual cpu-visual"><span>SIMD · SAME OPERATION ACROSS LANES</span>{['A0 + B0', 'A1 + B1', 'A2 + B2', 'A3 + B3'].map((lane) => <code key={lane}>{lane}</code>)}</div>;
  if (type === 'ooo-flow') return <div className="machine-visual cpu-visual"><span>INTERNAL WORK MAY REORDER</span><code>ready B runs</code><ArrowRight size={15} /><code>retire A, then B</code></div>;
  if (type === 'asm-bytes') return <div className="machine-visual cpu-visual"><span>ASSEMBLY → X86-64 MACHINE CODE</span><code>add eax, 1</code><ArrowRight size={16} /><b>assembler</b><ArrowRight size={16} /><code>encoded bytes</code></div>;
  if (type === 'asm-anatomy') return <div className="machine-visual cpu-visual"><span>INTEL SYNTAX · DESTINATION FIRST</span><code>add</code><code>rax, rbx</code><small>mnemonic · operands</small></div>;
  if (type === 'asm-register-mov') return <div className="machine-visual cpu-visual"><span>X86-64 · REGISTER COPY</span><code>RBX = 12</code><ArrowRight size={16} /><code>mov rax, rbx</code><ArrowRight size={16} /><b>RAX = 12</b></div>;
  if (type === 'asm-memory-mov') return <div className="machine-visual cpu-visual"><span>INTEL SYNTAX · BRACKETS ACCESS MEMORY</span><code>RBX = address</code><ArrowRight size={16} /><code>[RBX] → EAX</code></div>;
  if (type === 'asm-arithmetic') return <div className="machine-visual cpu-visual"><span>X86-64 · CHANGE A VALUE</span><code>add rax, 3</code><code>sub rax, 1</code><code>inc / dec · one</code></div>;
  if (type === 'asm-div-shift') return <div className="machine-visual cpu-visual"><span>X86-64 · UNSIGNED DIVISION</span><code>RDX:RAX ÷ divisor</code><ArrowRight size={16} /><code>RAX quotient</code><code>RDX remainder</code></div>;
  if (type === 'asm-lea') return <div className="machine-visual cpu-visual"><span>LEA · CALCULATE, DO NOT LOAD</span><code>[base + index*scale + offset]</code><ArrowRight size={16} /><b>address value</b></div>;
  if (type === 'asm-zero') return <div className="machine-visual cpu-visual"><span>X86-64 · COMMON CLEARING IDIOM</span><code>xor eax, eax</code><ArrowRight size={16} /><b>RAX = 0</b></div>;
  if (type === 'asm-compare') return <div className="machine-visual cpu-visual"><span>X86-64 · FLAGS, NO SAVED RESULT</span><code>cmp a, b</code><ArrowRight size={16} /><b>flags</b><span>test checks bits</span></div>;
  if (type === 'asm-jump') return <div className="machine-visual cpu-visual"><span>X86-64 · UNCONDITIONAL BRANCH</span><code>jmp done</code><ArrowRight size={16} /><b>done:</b></div>;
  if (type === 'asm-equal') return <div className="machine-visual cpu-visual"><span>X86-64 · FLAGS FROM EARLIER CMP</span><code>ZF = 1</code><ArrowRight size={16} /><b>je target</b></div>;
  if (type === 'asm-signed-unsigned') return <div className="machine-visual cpu-visual"><span>X86-64 · SAME BITS, DIFFERENT MEANING</span><code>jl · signed less</code><code>jb · unsigned below</code></div>;
  if (type === 'asm-if-else') return <div className="machine-visual cpu-visual"><span>IF / ELSE FLOW</span><code>test</code><ArrowRight size={15} /><code>conditional jump</code><ArrowRight size={15} /><code>two paths rejoin</code></div>;
  if (type === 'asm-loop') return <div className="machine-visual cpu-visual"><span>COUNTDOWN LOOP</span><code>body</code><ArrowRight size={15} /><code>dec rcx</code><ArrowRight size={15} /><code>jnz body ↺</code></div>;
  if (type === 'arm64-postcard') return <div className="machine-visual cpu-visual"><span>ARM64 · QUICK POSTCARD</span><code>ldr · load</code><code>str · store</code><code>add · add</code><code>b · branch</code></div>;
  if (type.startsWith('asm-depth-')) return <div className="machine-visual cpu-visual"><span>X86-64 · INSTRUCTION MAP</span><code>{type.replace('asm-depth-', '').replaceAll('-', ' ')}</code><ArrowRight size={16} /><b>read · calculate · choose</b></div>;
  if (type.startsWith('stack-')) return <div className="machine-visual cpu-visual stack-lesson-visual"><span>X86-64 · CALL FRAME</span><code>caller</code><ArrowRight size={15} /><b>{type.replace('stack-', '').replaceAll('-', ' ')}</b><ArrowRight size={15} /><code>return</code></div>;
  if (type.startsWith('os-')) return <div className="machine-visual cpu-visual os-lesson-visual"><span>OPERATING SYSTEM · CONTROLLED FLOW</span><code>program</code><ArrowRight size={15} /><b>{type.replace('os-', '').replaceAll('-', ' ')}</b><ArrowRight size={15} /><code>OS</code></div>;
  if (type.startsWith('vm-')) return <div className="machine-visual cpu-visual vm-lesson-visual"><span>VIRTUAL → PHYSICAL MAP</span><code>page</code><ArrowRight size={15} /><b>{type.replace('vm-', '').replaceAll('-', ' ')}</b><ArrowRight size={15} /><code>frame</code></div>;
  if (type.startsWith('design-')) return <div className="machine-visual cpu-visual design-lesson-visual"><span>FILES · SERVICES · DESIGN</span><code>program</code><ArrowRight size={15} /><b>{type.replace('design-', '').replaceAll('-', ' ')}</b><ArrowRight size={15} /><code>OS</code></div>;
  if (type.startsWith('linux-')) return <div className="machine-visual cpu-visual linux-lesson-visual"><span>LINUX · INSIDE THE SYSTEM</span><code>{type.replace('linux-', '').replaceAll('-', ' ')}</code><ArrowRight size={15} /><b>kernel</b><ArrowRight size={15} /><code>process</code></div>;
  if (type.startsWith('reverse-')) return <div className="machine-visual cpu-visual"><span>OWN OR AUTHORIZED PRACTICE · REVERSE ENGINEERING</span><code>toy program</code><ArrowRight size={15} /><b>{type.replace('reverse-', '').replaceAll('-', ' ')}</b><ArrowRight size={15} /><code>evidence</code></div>;
  if (type.startsWith('windows-')) return <div className="machine-visual cpu-visual"><span>WINDOWS INTERNALS · TEACHING MAP</span><code>user mode</code><ArrowRight size={15} /><b>{type.replace('windows-', '').replaceAll('-', ' ')}</b><ArrowRight size={15} /><code>kernel</code></div>;
  if (type.startsWith('kernel-')) return <div className="machine-visual cpu-visual kernel-lesson-visual"><span>KERNEL SECURITY · DEFENCE MAP</span><code>input</code><ArrowRight size={15} /><b>{type.replace('kernel-', '').replaceAll('-', ' ')}</b><ArrowRight size={15} /><code>checked boundary</code></div>;
  if (type.startsWith('finale-')) return <div className='machine-visual cpu-visual finale-lesson-visual'><span>FINAL SYSTEM WALK</span><code>disk</code><ArrowRight size={15} /><b>{type.replace('finale-', '').replaceAll('-', ' ')}</b><ArrowRight size={15} /><code>process</code></div>;
  if (type === 'team') return <div className="machine-visual team-visual"><div>CPU<span>follows steps</span></div><div>RAM<span>active work</span></div><div>SSD<span>keeps files</span></div><div>OS<span>coordinates</span></div></div>;
  if (type === 'launch') return <div className="machine-visual launch-visual"><div>tap icon</div><ArrowRight size={16} /><div>OS responds</div><ArrowRight size={16} /><div>app runs</div></div>;
  return <div className="machine-visual reader-visual"><div className="reader-chip">CPU</div><div className="reader-lines"><i /><i /><i /></div><div className="reader-led" /></div>;
}
