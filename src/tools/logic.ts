export function bitValue(bits: boolean[]): number {
  return bits.reduce((value, on, index) => on ? value + 2 ** (bits.length - 1 - index) : value, 0);
}

export function signedValue(value: number, width = 8): number {
  const sign = 2 ** (width - 1);
  return value >= sign ? value - 2 ** width : value;
}

export function asciiLabel(value: number): string {
  return value >= 32 && value <= 126 ? String.fromCharCode(value) : '·';
}

export function wordFromBytes(bytes: number[], littleEndian: boolean): number {
  return bytes.reduce((value, byte, index) => value | ((byte & 0xff) << (8 * (littleEndian ? index : bytes.length - 1 - index))), 0) >>> 0;
}

export function bytesForWord(value: number, count: number, littleEndian: boolean): number[] {
  return Array.from({ length: count }, (_, index) => (value >>> (8 * (littleEndian ? index : count - 1 - index))) & 0xff);
}
