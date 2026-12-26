import { useState } from 'react';
import { asciiLabel, bitValue, signedValue } from './logic';

export function BitBoard() {
  const [bits, setBits] = useState<boolean[]>(Array.from({ length: 8 }, () => false));
  const value = bitValue(bits);
  return <section className="tool-widget" aria-label="BitBoard">
    <div className="tool-heading"><span className="tool-overline">8 BIT REGISTER</span><span className="tool-tag">TAP A BIT</span></div>
    <div className="bit-board">{bits.map((on, index) => <button key={index} className={`bit-cell ${on ? 'on' : ''}`} aria-label={`Bit ${7 - index}, ${on ? 'on' : 'off'}, value ${2 ** (7 - index)}`} aria-pressed={on} onClick={() => setBits((current) => current.map((bit, bitIndex) => bitIndex === index ? !bit : bit))}><span>{on ? '1' : '0'}</span><small>{2 ** (7 - index)}</small></button>)}</div>
    <div className="bit-readouts"><Readout label="DECIMAL" value={String(value)} /><Readout label="HEX" value={`0x${value.toString(16).padStart(2, '0').toUpperCase()}`} /><Readout label="SIGNED · 8-BIT" value={String(signedValue(value))} /><Readout label="ASCII" value={asciiLabel(value)} /></div>
    <button className="tool-reset" onClick={() => setBits(Array.from({ length: 8 }, () => false))}>Clear all bits</button>
  </section>;
}

function Readout({ label, value }: { label: string; value: string }) { return <div className="bit-readout"><span>{label}</span><strong>{value}</strong></div>; }
