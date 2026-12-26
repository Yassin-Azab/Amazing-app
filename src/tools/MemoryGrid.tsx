import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { bytesForWord, wordFromBytes } from './logic';

const BASE_ADDRESS = 0x1000;
const INITIAL_WORD = 0x12345678;
const BYTE_COUNT = 4;

export function MemoryGrid() {
  const [littleEndian, setLittleEndian] = useState(true);
  const [bytes, setBytes] = useState(() => bytesForWord(INITIAL_WORD, BYTE_COUNT, true));
  const [pointer, setPointer] = useState(0);
  const [draft, setDraft] = useState('');
  const [notice, setNotice] = useState('');
  const word = useMemo(() => wordFromBytes(bytes, littleEndian), [bytes, littleEndian]);
  const address = BASE_ADDRESS + pointer;
  const changeEndian = (little: boolean) => {
    setLittleEndian(little);
    setBytes(bytesForWord(word, BYTE_COUNT, little));
    setNotice(`Same word, ${little ? 'little' : 'big'}-endian byte order.`);
  };
  const write = () => {
    const value = Number.parseInt(draft.trim().replace(/^0x/i, ''), 16);
    if (!Number.isInteger(value) || value < 0 || value > 255 || !/^(?:0x)?[\da-f]{1,2}$/i.test(draft.trim())) {
      setNotice('Enter one byte from 00 to FF, such as 7A.');
      return;
    }
    setBytes((current) => current.map((byte, index) => index === pointer ? value : byte));
    setDraft('');
    setNotice(`Wrote 0x${value.toString(16).padStart(2, '0').toUpperCase()} at 0x${address.toString(16).toUpperCase()}.`);
  };
  return <section className="tool-widget memory-widget" aria-label="MemoryGrid">
    <div className="tool-heading"><span className="tool-overline">BYTE ADDRESS SPACE · X86-64</span><span className="tool-tag">4 BYTES</span></div>
    <div className="memory-grid">{bytes.map((byte, index) => <button key={index} className={`memory-cell ${pointer === index ? 'pointed' : ''}`} aria-label={`Address 0x${(BASE_ADDRESS + index).toString(16)}, byte ${byte.toString(16).padStart(2, '0')}`} aria-pressed={pointer === index} onClick={() => { setPointer(index); setNotice(''); }}><span className="memory-address">0x{(BASE_ADDRESS + index).toString(16).toUpperCase()}</span><strong>{byte.toString(16).padStart(2, '0').toUpperCase()}</strong>{pointer === index && <i className="pointer-arrow">▼</i>}</button>)}</div>
    <div className="pointer-controls"><span>POINTER → <b>0x{address.toString(16).toUpperCase()}</b></span><div><button aria-label="Previous address" disabled={pointer === 0} onClick={() => setPointer((current) => Math.max(0, current - 1))}><ChevronLeft size={17} /></button><button aria-label="Next address" disabled={pointer === BYTE_COUNT - 1} onClick={() => setPointer((current) => Math.min(BYTE_COUNT - 1, current + 1))}><ChevronRight size={17} /></button></div></div>
    <div className="memory-io"><label htmlFor="memory-byte">BYTE AT POINTER</label><div><input id="memory-byte" value={draft} maxLength={4} inputMode="text" placeholder="00–FF" onChange={(event) => setDraft(event.target.value)} /><button className="small-primary" onClick={write}>Write</button></div></div>
    <div className="word-readout"><span>32-BIT WORD</span><strong>0x{word.toString(16).padStart(8, '0').toUpperCase()}</strong></div>
    <div className="endian-switch"><span>BYTE ORDER</span><div role="group" aria-label="Byte order"><button className={littleEndian ? 'selected' : ''} aria-pressed={littleEndian} onClick={() => changeEndian(true)}><ArrowLeft size={13} /> LITTLE</button><button className={!littleEndian ? 'selected' : ''} aria-pressed={!littleEndian} onClick={() => changeEndian(false)}>BIG <ArrowRight size={13} /></button></div></div>
    {notice && <p className="tool-notice" role="status">{notice}</p>}
  </section>;
}
