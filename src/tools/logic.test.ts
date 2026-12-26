import { describe, expect, it } from 'vitest';
import { asciiLabel, bitValue, bytesForWord, signedValue, wordFromBytes } from './logic';

describe('BitBoard representations', () => {
  it('converts tapped bit positions into an unsigned byte', () => {
    expect(bitValue([true, false, false, false, false, false, false, true])).toBe(129);
  });

  it('reads an 8-bit signed value using two’s complement', () => {
    expect(signedValue(127)).toBe(127);
    expect(signedValue(128)).toBe(-128);
    expect(signedValue(255)).toBe(-1);
  });

  it('shows printable ASCII and a dot for non-printable bytes', () => {
    expect(asciiLabel(65)).toBe('A');
    expect(asciiLabel(10)).toBe('·');
  });
});

describe('MemoryGrid byte order', () => {
  it('shows the same word in little-endian and big-endian byte order', () => {
    const littleBytes = bytesForWord(0x12345678, 4, true);
    const bigBytes = bytesForWord(0x12345678, 4, false);
    expect(littleBytes).toEqual([0x78, 0x56, 0x34, 0x12]);
    expect(bigBytes).toEqual([0x12, 0x34, 0x56, 0x78]);
    expect(wordFromBytes(littleBytes, true)).toBe(0x12345678);
    expect(wordFromBytes(bigBytes, false)).toBe(0x12345678);
  });

  it('preserves byte values and allows a single addressed byte to change', () => {
    const bytes = bytesForWord(0x12345678, 4, true);
    bytes[1] = 0xaa;
    expect(wordFromBytes(bytes, true)).toBe(0x1234aa78);
  });
});
