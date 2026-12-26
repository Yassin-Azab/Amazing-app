import { useState } from 'react';
import { RotateCcw, Zap } from 'lucide-react';
import { accessCache, accessPattern, emptyCache, type CacheState } from './cache';

const LINE_BYTES = 16;
const addressText = (value: number) => `0x${value.toString(16).toUpperCase().padStart(4, '0')}`;
function parseAddress(text: string) {
  const value = Number.parseInt(text.trim().replace(/^0x/i, ''), 16);
  return /^(?:0x)?[\da-f]+$/i.test(text.trim()) && Number.isSafeInteger(value) ? value : null;
}

export function CacheSim() {
  const [cache, setCache] = useState<CacheState>(() => emptyCache(4));
  const [address, setAddress] = useState('1000');
  const [notice, setNotice] = useState('');
  const access = (value: number) => {
    try { const next = accessCache(cache, value, LINE_BYTES); setCache(next); setNotice(`${addressText(value)} · ${next.accesses.at(-1)?.hit ? 'HIT' : 'MISS'}`); }
    catch (error) { setNotice(error instanceof Error ? error.message : 'Address could not be read.'); }
  };
  const pattern = (values: number[], label: string) => { setCache(accessPattern(emptyCache(4), values, LINE_BYTES)); setNotice(`${label} Pattern starts with an empty cache.`); };
  const reset = () => { setCache(emptyCache(4)); setNotice('Cache cleared.'); };
  const parsed = parseAddress(address);

  return <section className="cache-sim" aria-label="CacheSim">
    <div className="machine-tool-heading"><div><span>CACHESIM</span><small>toy direct-mapped cache · x86-64 addresses</small></div><b>4 LINES</b></div>
    <p>Each line holds a 16-byte block. A hit finds the block already cached; a miss loads it.</p>
    <div className="cache-stats"><div><span>HITS</span><b>{cache.hits}</b></div><div><span>MISSES</span><b>{cache.misses}</b></div><div><span>ACCESS</span><b>{cache.hits + cache.misses}</b></div></div>
    <div className="cache-lines">{cache.lines.map((line, index) => <div key={index} className={cache.accesses.at(-1)?.index === index ? cache.accesses.at(-1)?.hit ? 'selected hit' : 'selected miss' : ''}><span>LINE {index}</span>{line.block === null ? <b>EMPTY</b> : <><code>BLOCK {addressText(line.block * LINE_BYTES)}</code><small>TAG {line.tag}</small></>}</div>)}</div>
    <label className="interpreter-label" htmlFor="cache-address">READ ADDRESS · HEX</label>
    <div className="cache-address-entry"><input id="cache-address" value={address} onChange={(event) => setAddress(event.target.value)} placeholder="1000" inputMode="text" /><button onClick={() => parsed === null ? setNotice('Enter a hexadecimal address, like 1000.') : access(parsed)}><Zap size={15} /> Access</button></div>
    <div className="cache-patterns"><button onClick={() => pattern([0x1004, 0x1004, 0x1004], 'Repeated address · first miss, then hits.')}>Repeat one address</button><button onClick={() => pattern(Array.from({ length: 8 }, (_, i) => 0x1000 + i), 'Nearby bytes share one 16-byte block.')}>Walk nearby bytes</button><button onClick={() => pattern([0x1000, 0x1040, 0x1000], 'These blocks compete for line 0.')}>Show a conflict</button></div>
    {notice && <p className="cache-notice" role="status">{notice}</p>}
    <div className="cache-trace"><span>RECENT ACCESSES</span>{cache.accesses.length ? cache.accesses.slice(-8).map((item, index) => <i className={item.hit ? 'hit' : 'miss'} key={`${item.address}:${cache.accesses.length - index}`}><b>{addressText(item.address)}</b>{item.hit ? 'HIT' : 'MISS'} · line {item.index}</i>) : <small>Try a pattern or enter an address.</small>}</div>
    <div className="machine-tool-actions"><button onClick={reset}><RotateCcw size={15} /> Reset</button></div>
    <small className="interpreter-help">Teaching model only: real CPUs use larger cache lines and more complex set-associative designs.</small>
  </section>;
}
