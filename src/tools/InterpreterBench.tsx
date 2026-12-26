import { useRef, useState } from 'react';
import { ArrowRight, Play, RotateCcw, StepBack } from 'lucide-react';
import { TeachingInterpreter, type MachineState } from './interpreter';

const SAMPLE = `mov eax, 7
mov ebx, 5
add eax, ebx
cmp eax, 12
jne wrong
mov ecx, 1
jmp done
wrong:
mov ecx, 0
done:
mov edx, eax`;
const answerRun = new TeachingInterpreter(SAMPLE).run();
const quizAnswer = Number(answerRun.registers.rax & 0xffffffffn);
const quizOptions = [...new Set([quizAnswer, quizAnswer + 1, quizAnswer - 1, Number(answerRun.registers.rbx)])].map((value) => ({ value, correct: value === quizAnswer }));
const shownRegisters = ['rax', 'rbx', 'rcx', 'rdx', 'rsi', 'rdi', 'rbp', 'rsp', 'r8', 'r9', 'r10', 'r11', 'r12', 'r13', 'r14', 'r15'];
const hex = (value: bigint) => `0x${value.toString(16).toUpperCase().padStart(16, '0')}`;

export function InterpreterBench() {
  const [source, setSource] = useState(SAMPLE);
  const [loadedSource, setLoadedSource] = useState(SAMPLE);
  const [engine, setEngine] = useState(() => new TeachingInterpreter(SAMPLE));
  const [machine, setMachine] = useState<MachineState>(engine.state);
  const [lastLine, setLastLine] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [quiz, setQuiz] = useState<number | null>(null);
  const [quizNotice, setQuizNotice] = useState('');
  const engineRef = useRef(engine);
  const rebuild = (nextSource = source) => {
    try {
      const next = new TeachingInterpreter(nextSource);
      engineRef.current = next; setEngine(next); setMachine(next.state); setLoadedSource(nextSource); setLastLine(null); setError('');
    } catch (problem) { setError(problem instanceof Error ? problem.message : 'Could not read this program.'); }
  };
  const step = () => {
    try {
      const current = engineRef.current;
      if (current.state.halted) return;
      const instruction = current.program.instructions[current.state.ip];
      current.step(); setMachine({ ...current.state, registers: { ...current.state.registers }, flags: { ...current.state.flags }, memory: { ...current.state.memory } });
      setLastLine(instruction?.line ?? null); setError('');
    } catch (problem) { setError(problem instanceof Error ? problem.message : 'Instruction could not run.'); }
  };
  const stepBack = () => {
    if (!engineRef.current.back()) return;
    setMachine({ ...engineRef.current.state, registers: { ...engineRef.current.state.registers }, flags: { ...engineRef.current.state.flags }, memory: { ...engineRef.current.state.memory } });
    const current = engineRef.current.program.instructions[engineRef.current.state.ip]; setLastLine(current?.line ?? null); setError('');
  };
  const run = () => {
    try {
      const current = engineRef.current;
      const finalState = current.run();
      setMachine({ ...finalState, registers: { ...finalState.registers }, flags: { ...finalState.flags }, memory: { ...finalState.memory } });
      setLastLine(current.program.instructions.at(-1)?.line ?? null); setError('');
    } catch (problem) { setError(problem instanceof Error ? problem.message : 'Program could not finish.'); }
  };
  const reset = () => rebuild(source);
  const memoryRows = Object.entries(machine.memory).sort(([a], [b]) => BigInt(a) < BigInt(b) ? -1 : 1).slice(0, 16);

  return <section className="interpreter-bench" aria-label="Teaching interpreter">
    <div className="eyebrow"><span className="live-dot" /> TEACHING INTERPRETER · X86-64</div>
    <h2>Write a few instructions.</h2>
    <p>Step forward or back. Watch registers, flags, and memory change.</p>
    <label className="interpreter-label" htmlFor="assembly-source">INTEL SYNTAX</label>
    <textarea id="assembly-source" spellCheck={false} className="assembly-editor" value={source} onChange={(event) => setSource(event.target.value)} aria-describedby="assembly-help" />
    <small id="assembly-help" className="interpreter-help">Labels end with a colon. Memory supports [rbx + rcx*4 - 8]. After editing, tap Reset to load it.</small>
    <div className="interpreter-controls">
      <button onClick={stepBack} disabled={engine.historyLength === 0 || source !== loadedSource}><StepBack size={16} /> Back</button>
      <button onClick={step} disabled={machine.halted || source !== loadedSource}><ArrowRight size={16} /> Step</button>
      <button onClick={run} disabled={machine.halted || source !== loadedSource}><Play size={15} /> Run</button>
      <button onClick={reset}><RotateCcw size={15} /> Reset</button>
    </div>
    {error && <p className="interpreter-error" role="alert">{error}</p>}
    <div className="interpreter-status" role="status">{machine.halted ? 'PROGRAM FINISHED' : `NEXT INSTRUCTION · ${machine.ip + 1}`}{lastLine !== null && ` · LAST SOURCE LINE ${lastLine}`}</div>
    <div className="interpreter-panels">
      <section className="interpreter-panel"><h3>REGISTERS</h3><div className="register-grid">{shownRegisters.map((name) => <div key={name}><span>{name.toUpperCase()}</span><code>{hex(machine.registers[name])}</code></div>)}</div></section>
      <section className="interpreter-panel"><h3>FLAGS</h3><div className="flag-grid">{Object.entries(machine.flags).map(([name, value]) => <span className={value ? 'on' : ''} key={name}>{name}<b>{Number(value)}</b></span>)}</div></section>
      <section className="interpreter-panel"><h3>MEMORY · BYTE ADDRESS ORDER</h3>{memoryRows.length ? <div className="interpreter-memory">{memoryRows.map(([address, value]) => <span key={address}><i>{hex(BigInt(address))}</i><b>{value.toString(16).padStart(2, '0').toUpperCase()}</b></span>)}</div> : <p className="interpreter-empty">No memory bytes written yet.</p>}</section>
    </div>
    <section className="interpreter-quiz"><div className="eyebrow">COMPUTED CHECK</div><h3>After the sample runs, what is EAX?</h3><p>The interpreter runs this program to calculate the answer.</p><div className="interpreter-answers">{quizOptions.map((option) => <button key={option.value} disabled={quiz !== null} className={quiz === option.value ? option.correct ? 'correct' : 'incorrect' : ''} onClick={() => { setQuiz(option.value); setQuizNotice(option.correct ? `Correct. The interpreter finished with EAX = ${quizAnswer}.` : `Not quite. The interpreter calculated EAX = ${quizAnswer}.`); }}>{option.value}</button>)}</div>{quizNotice && <p className={`feed-feedback ${quizOptions.find((option) => option.value === quiz)?.correct ? 'good' : 'retry'}`}>{quizNotice}</p>}<button className="generator-next" onClick={() => { setQuiz(null); setQuizNotice(''); }}>Try the computed check again</button></section>
    <div className="lab-hint"><span>SUPPORTED</span>mov, extensions, arithmetic, logic, shifts, lea, comparisons, jumps, cmov, stack, call, and ret. Shows CF, PF, AF, ZF, SF, and OF. This teaching model is not a full CPU emulator.</div>
    <small className="interpreter-help">Some x86 flags are undefined for certain instructions. This deterministic model preserves those displayed values; real hardware gives no guarantee there.</small>
  </section>;
}
