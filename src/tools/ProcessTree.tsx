import { useState } from 'react';
import { ArrowRight, GitFork, RotateCcw } from 'lucide-react';
import { createProcessTree, execProcess, exitProcess, forkProcess, waitForZombie } from './processTreeModel';

export function ProcessTree() {
  const [tree, setTree] = useState(() => createProcessTree());
  const [selectedPid, setSelectedPid] = useState(100);
  const [program, setProgram] = useState('demo-app');
  const [message, setMessage] = useState('Select a process, then choose a lifecycle action.');
  const selected = tree.processes.find((process) => process.pid === selectedPid);
  const zombieChild = tree.processes.find((process) => process.ppid === selectedPid && process.state === 'zombie');
  const reset = () => {
    setTree(createProcessTree());
    setSelectedPid(100);
    setMessage('Fresh model: init (PID 1) has started shell (PID 100).');
  };
  const fork = () => {
    if (!selected) return;
    try {
      const childPid = tree.nextPid;
      setTree(forkProcess(tree, selected.pid));
      setSelectedPid(childPid);
      setMessage(`fork created child PID ${childPid} from PID ${selected.pid}.`);
    } catch (problem) { setMessage(problem instanceof Error ? problem.message : 'Could not fork this process.'); }
  };
  const exec = () => {
    if (!selected) return;
    try {
      setTree(execProcess(tree, selected.pid, program));
      setMessage(`exec replaced the program in PID ${selected.pid}; its PID and parent stayed the same.`);
    } catch (problem) { setMessage(problem instanceof Error ? problem.message : 'Could not replace this program.'); }
  };
  const exit = () => {
    if (!selected) return;
    try {
      const children = tree.processes.filter((process) => process.ppid === selected.pid && process.state === 'running');
      setTree(exitProcess(tree, selected.pid));
      setMessage(children.length ? `PID ${selected.pid} exited. Its running child was adopted by init (PID 1).` : `PID ${selected.pid} exited and is a zombie until its parent waits.`);
    } catch (problem) { setMessage(problem instanceof Error ? problem.message : 'Could not exit this process.'); }
  };
  const wait = () => {
    if (!selected || !zombieChild) return;
    try {
      setTree(waitForZombie(tree, selected.pid, zombieChild.pid));
      setMessage(`PID ${selected.pid} collected the exit status and reaped child PID ${zombieChild.pid}.`);
    } catch (problem) { setMessage(problem instanceof Error ? problem.message : 'Could not wait for that child.'); }
  };
  const depthOf = (pid: number): number => {
    let depth = 0;
    let current = tree.processes.find((process) => process.pid === pid);
    while (current?.ppid !== null && current?.ppid !== undefined && depth < 3) {
      depth += 1;
      current = tree.processes.find((process) => process.pid === current?.ppid);
    }
    return depth;
  };

  return <section className="process-tree-tool" aria-label="ProcessTree teaching model">
    <header className="machine-tool-heading"><div><span>PROCESSTREE Â· TEACHING MODEL</span><small>Linux and Unix-like process lifecycle, simplified.</small></div><b>{tree.processes.length} PROCESSES</b></header>
    <p>Choose a process. Fork creates a child; exec swaps its program; exit and wait show how a process ends.</p>
    <div className="process-tree-list" aria-label="Process tree">
      {tree.processes.map((process) => <button key={process.pid} className={`process-tree-node ${selectedPid === process.pid ? 'selected' : ''} ${process.state === 'zombie' ? 'zombie' : ''}`} style={{ paddingLeft: `${8 + depthOf(process.pid) * 10}px` }} onClick={() => { setSelectedPid(process.pid); setMessage(`Selected PID ${process.pid} (${process.command}).`); }} aria-pressed={selectedPid === process.pid}>
        <span className="process-tree-branch" aria-hidden="true">{process.ppid === null ? 'â—' : 'â†³'}</span><code>PID {process.pid}</code><b>{process.command}</b><span className={`process-tree-state ${process.state}`}>{process.state}</span>{process.orphaned && <span className="process-tree-orphan">ADOPTED BY INIT</span>}
        <small>{process.ppid === null ? 'root process' : `parent ${process.ppid}`}</small>
      </button>)}
    </div>
    <div className="process-tree-selected"><span>SELECTED PROCESS</span><strong>{selected ? `${selected.command} Â· PID ${selected.pid}` : 'none'}</strong><small>{selected?.state === 'zombie' ? 'Exited; waiting for its parent to collect status.' : selected?.orphaned ? 'Its original parent exited; init adopted it.' : 'Running in the teaching model.'}</small></div>
    <label className="process-program-select">EXEC DEMO PROGRAM<select aria-label="Demo program name" value={program} onChange={(event) => setProgram(event.target.value)}><option value="demo-app">demo-app</option><option value="text-viewer">text-viewer</option><option value="worker">worker</option></select></label>
    <div className="machine-tool-actions process-tree-actions">
      <button onClick={fork} disabled={!selected || selected.state !== 'running'}><GitFork size={15} /> Fork child</button>
      <button onClick={exec} disabled={!selected || selected.state !== 'running'}><ArrowRight size={15} /> Exec program</button>
      <button onClick={exit} disabled={!selected || selected.state !== 'running' || selected.pid === 1}>Exit selected</button>
      <button onClick={wait} disabled={!selected || selected.state !== 'running' || !zombieChild}>Wait for child</button>
      <button onClick={reset}><RotateCcw size={15} /> Reset</button>
    </div>
    <div className="process-tree-status" role="status">{message}</div>
    <small className="interpreter-help">A zombie has exited but still needs its parent to collect its status. This demo reparents orphans to init (PID 1); real Linux systems may use a configured subreaper.</small>
  </section>;
}

