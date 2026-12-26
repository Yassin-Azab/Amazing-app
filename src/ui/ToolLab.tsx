import { useState } from 'react';
import { Binary, Code2, Cpu, Database, GitFork, Grid3X3, Layers, ListOrdered, LockKeyhole, MemoryStick, Sparkles, Timer } from 'lucide-react';
import { BitBoard } from '../tools/BitBoard';
import { MemoryGrid } from '../tools/MemoryGrid';
import { GeneratorBench } from '../tools/GeneratorBench';
import { InterpreterBench } from '../tools/InterpreterBench';
import { RegisterFile } from '../tools/RegisterFile';
import { CycleTrack } from '../tools/CycleTrack';
import { CacheSim } from '../tools/CacheSim';
import { StackMachine } from '../tools/StackMachine';
import { PageMapper } from '../tools/PageMapper';
import { SchedulerTimeline } from '../tools/SchedulerTimeline';
import { ProcessTree } from '../tools/ProcessTree';
import { PermissionBits } from '../tools/PermissionBits';
import { BuildPipeline } from '../tools/BuildPipeline';
import { LinkerBoard } from '../tools/LinkerBoard';
import { DisasmLab } from '../tools/DisasmLab';

export function ToolLab() {
  const [tool, setTool] = useState<'bits' | 'memory' | 'generators' | 'interpreter' | 'registers' | 'cycle' | 'cache' | 'stack' | 'pages' | 'scheduler' | 'processes' | 'permissions' | 'build' | 'linker' | 'disasm'>('bits');
  const content = tool === 'bits' ? <><BitBoard /><div className="lab-hint"><span>TRY THIS</span>Set the leftmost bit. What decimal value appears?</div></> : tool === 'memory' ? <><MemoryGrid /><div className="lab-hint"><span>TRY THIS</span>Switch byte order. The word stays the same while bytes move.</div></> : tool === 'generators' ? <GeneratorBench /> : tool === 'interpreter' ? <InterpreterBench /> : tool === 'registers' ? <RegisterFile /> : tool === 'cycle' ? <CycleTrack /> : tool === 'cache' ? <CacheSim /> : tool === 'stack' ? <StackMachine /> : tool === 'pages' ? <PageMapper /> : tool === 'scheduler' ? <SchedulerTimeline /> : tool === 'processes' ? <ProcessTree /> : tool === 'permissions' ? <PermissionBits /> : tool === 'build' ? <BuildPipeline /> : tool === 'linker' ? <LinkerBoard /> : <DisasmLab />;
  return <section className="tool-lab">
    <div className="eyebrow"><span className="live-dot" /> OPEN WORKBENCH</div>
    <h1>Touch the machine.</h1>
    <p className="tool-lab-intro">Change a value. Watch the machine’s view update.</p>
    <div className="tool-picker" role="tablist" aria-label="Choose a lab tool">
      <button role="tab" aria-selected={tool === 'bits'} className={tool === 'bits' ? 'active' : ''} onClick={() => setTool('bits')}><Binary size={18} /><span>BitBoard<small>bits → numbers</small></span></button>
      <button role="tab" aria-selected={tool === 'memory'} className={tool === 'memory' ? 'active' : ''} onClick={() => setTool('memory')}><MemoryStick size={18} /><span>MemoryGrid<small>addresses → bytes</small></span></button>
      <button role="tab" aria-selected={tool === 'generators'} className={tool === 'generators' ? 'active' : ''} onClick={() => setTool('generators')}><Sparkles size={18} /><span>Question Lab<small>new numbers each turn</small></span></button>
      <button role="tab" aria-selected={tool === 'interpreter'} className={tool === 'interpreter' ? 'active' : ''} onClick={() => setTool('interpreter')}><Code2 size={18} /><span>Interpreter<small>x86-64 · step code</small></span></button>
      <button role="tab" aria-selected={tool === 'registers'} className={tool === 'registers' ? 'active' : ''} onClick={() => setTool('registers')}><Cpu size={18} /><span>RegisterFile<small>watch values change</small></span></button>
      <button role="tab" aria-selected={tool === 'cycle'} className={tool === 'cycle' ? 'active' : ''} onClick={() => setTool('cycle')}><Timer size={18} /><span>CycleTrack<small>four teaching stages</small></span></button>
      <button role="tab" aria-selected={tool === 'cache'} className={tool === 'cache' ? 'active' : ''} onClick={() => setTool('cache')}><Database size={18} /><span>CacheSim<small>hits, misses, blocks</small></span></button>
      <button role="tab" aria-selected={tool === 'stack'} className={tool === 'stack' ? 'active' : ''} onClick={() => setTool('stack')}><Layers size={18} /><span>StackMachine<small>push, call, return</small></span></button>
      <button role="tab" aria-selected={tool === 'pages'} className={tool === 'pages' ? 'active' : ''} onClick={() => setTool('pages')}><Grid3X3 size={18} /><span>PageMapper<small>pages → frames</small></span></button>
      <button role="tab" aria-selected={tool === 'scheduler'} className={tool === 'scheduler' ? 'active' : ''} onClick={() => setTool('scheduler')}><ListOrdered size={18} /><span>SchedulerTimeline<small>threads take turns</small></span></button>
      <button role="tab" aria-selected={tool === 'processes'} className={tool === 'processes' ? 'active' : ''} onClick={() => setTool('processes')}><GitFork size={18} /><span>ProcessTree<small>fork, exec, wait</small></span></button>
      <button role="tab" aria-selected={tool === 'permissions'} className={tool === 'permissions' ? 'active' : ''} onClick={() => setTool('permissions')}><LockKeyhole size={18} /><span>PermissionBits<small>rwx → octal</small></span></button>
      <button role="tab" aria-selected={tool === 'build'} className={tool === 'build' ? 'active' : ''} onClick={() => setTool('build')}><Code2 size={18} /><span>BuildPipeline<small>source → executable</small></span></button>
      <button role="tab" aria-selected={tool === 'linker'} className={tool === 'linker' ? 'active' : ''} onClick={() => setTool('linker')}><GitFork size={18} /><span>LinkerBoard<small>resolve and patch</small></span></button>
      <button role="tab" aria-selected={tool === 'disasm'} className={tool === 'disasm' ? 'active' : ''} onClick={() => setTool('disasm')}><Code2 size={18} /><span>DisasmLab<small>map and step code</small></span></button>
    </div>
    {content}
  </section>;
}
