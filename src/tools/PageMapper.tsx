import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { assignPageToFrame, createPageMap, isPageResident, pageInFrame, type PageMap } from './virtualMemory';

const FRAME_COUNT = 4;

export function PageMapper() {
  const [map, setMap] = useState<PageMap>(() => createPageMap());
  const [selected, setSelected] = useState<string | null>(null);
  const [faults, setFaults] = useState(0);
  const [message, setMessage] = useState('Select a virtual page, then tap a physical frame.');
  const assign = (page: string, frame: number) => {
    try {
      setMap((current) => assignPageToFrame(current, page, frame));
      setSelected(null);
      setMessage(`${page} is now mapped to physical frame F${frame}.`);
    } catch (problem) { setMessage(problem instanceof Error ? problem.message : 'Could not map that page.'); }
  };
  const access = (page: string) => {
    if (isPageResident(map, page)) setMessage(`Page hit: ${page} is resident in frame F${map[page]}.`);
    else { setFaults((count) => count + 1); setMessage(`Page fault: ${page} has no physical frame mapping yet.`); }
  };
  const reset = () => { setMap(createPageMap()); setSelected(null); setFaults(0); setMessage('Select a virtual page, then tap a physical frame.'); };

  return <section className="page-mapper" aria-label="PageMapper">
    <header className="machine-tool-heading"><div><span>PAGEMAPPER · TEACHING MODEL</span><small>Virtual pages point to physical RAM frames.</small></div><b>{faults} FAULTS</b></header>
    <p>Tap a page, then a frame. On desktop, you can drag a page onto a frame too.</p>
    <div className="page-map-columns">
      <section className="page-map-pages"><h3>VIRTUAL PAGES</h3><div className="page-map-page-list">{Object.keys(map).map((page) => <article key={page} draggable onDragStart={(event) => { event.dataTransfer.setData('text/plain', page); event.dataTransfer.effectAllowed = 'move'; setSelected(page); }} className={`virtual-page ${selected === page ? 'selected' : ''} ${isPageResident(map, page) ? 'resident' : 'missing'}`}><button onClick={() => { setSelected(selected === page ? null : page); setMessage(isPageResident(map, page) ? `${page} is mapped; choose another frame to move it.` : `${page} is not resident. Choose a frame to map it.`); }}>{page}<small>{isPageResident(map, page) ? `→ F${map[page]}` : 'not resident'}</small></button><button className="page-access" onClick={() => access(page)}>Access</button></article>)}</div></section>
      <section className="page-map-frames"><h3>PHYSICAL FRAMES</h3>{Array.from({ length: FRAME_COUNT }, (_, frame) => { const page = pageInFrame(map, frame); return <button key={frame} className={`physical-frame ${selected ? 'drop-ready' : ''} ${page ? 'occupied' : ''}`} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const dropped = event.dataTransfer.getData('text/plain'); if (dropped in map) assign(dropped, frame); }} onClick={() => { if (selected) assign(selected, frame); }} aria-label={`Physical frame ${frame}${page ? `, mapped from ${page}` : ', empty'}`}><span>FRAME F{frame}</span><b>{page ?? 'empty'}</b><small>{page ? 'mapped page' : 'tap to place selected page'}</small></button>; })}</section>
    </div>
    <div className="page-map-status" role="status">{message}</div>
    <button className="generator-next" onClick={reset}><RotateCcw size={15} /> Reset page map</button>
    <small className="interpreter-help">Toy model: accessing a missing page reports a fault; you choose its frame manually. Real operating systems handle faults and choose mappings.</small>
  </section>;
}
