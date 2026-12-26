import { useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { createSchedulerState, runSchedulerTurn, setThreadPriority, type ThreadSpec } from './virtualMemory';

const START_THREADS: ThreadSpec[] = [
  { id: 'A', name: 'Thread A', priority: 2, work: 7 },
  { id: 'B', name: 'Thread B', priority: 2, work: 5 },
  { id: 'C', name: 'Thread C', priority: 1, work: 6 },
];

export function SchedulerTimeline() {
  const [quantum, setQuantum] = useState(2);
  const [scheduler, setScheduler] = useState(() => createSchedulerState(START_THREADS));
  const done = scheduler.readyOrder.length === 0;
  const reset = () => setScheduler(createSchedulerState(scheduler.threads.map((thread) => ({ ...thread, work: START_THREADS.find((item) => item.id === thread.id)?.work ?? thread.work }))));
  const updatePriority = (threadId: string, change: number) => setScheduler((state) => setThreadPriority(state, threadId, (state.threads.find((thread) => thread.id === threadId)?.priority ?? 1) + change));

  return <section className="scheduler-timeline" aria-label="SchedulerTimeline">
    <header className="machine-tool-heading"><div><span>SCHEDULERTIMELINE · TEACHING MODEL</span><small>Ready threads take turns using the CPU.</small></div><b>{done ? 'ALL DONE' : `${scheduler.readyOrder.length} READY`}</b></header>
    <p>Higher priority runs first. Equal priorities rotate. Change the time slice to change how long a turn can run.</p>
    <label className="scheduler-quantum">TIME SLICE <strong>{quantum} ticks</strong><input aria-label="Time slice in ticks" type="range" min="1" max="4" value={quantum} onChange={(event) => setQuantum(Number(event.target.value))} /></label>
    <div className="scheduler-threads">{scheduler.threads.map((thread) => { const remaining = scheduler.remaining[thread.id] ?? 0; return <article key={thread.id} className={`scheduler-thread ${remaining === 0 ? 'finished' : ''}`}><div><strong>{thread.name}</strong><small>{remaining ? `${remaining} work ticks left` : 'finished'}</small></div><div className="scheduler-priority"><span>PRIORITY {thread.priority}</span><button aria-label={`Lower ${thread.name} priority`} disabled={thread.priority <= 1} onClick={() => updatePriority(thread.id, -1)}>−</button><button aria-label={`Raise ${thread.name} priority`} disabled={thread.priority >= 3} onClick={() => updatePriority(thread.id, 1)}>+</button></div></article>; })}</div>
    <div className="machine-tool-actions"><button onClick={() => setScheduler((state) => runSchedulerTurn(state, quantum))} disabled={done}><ArrowRight size={16} /> Next time slice</button><button onClick={reset}><RotateCcw size={15} /> Reset</button></div>
    <section className="scheduler-history"><h3>CPU TIMELINE</h3>{scheduler.events.length ? <div className="scheduler-ruler">{scheduler.events.map((event, index) => { const thread = scheduler.threads.find((item) => item.id === event.threadId)!; return <div key={`${event.threadId}-${index}`} className={`scheduler-event scheduler-event-${event.threadId.toLowerCase()}`} style={{ flexGrow: event.used }} title={`${thread.name}, ${event.used} ticks`}><b>{thread.id}</b><small>{event.used}t</small></div>; })}</div> : <p>No turns yet. Tap “Next time slice” to schedule a thread.</p>}<small className="scheduler-axis">0 ticks{scheduler.events.length ? ` → ${scheduler.events.reduce((sum, event) => sum + event.used, 0)} elapsed` : ''}</small></section>
    <small className="interpreter-help">Teaching model: a higher numbered priority wins; ties rotate in ready order. Real OS schedulers use more detailed policies.</small>
  </section>;
}
