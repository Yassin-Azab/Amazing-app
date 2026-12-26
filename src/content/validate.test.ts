import { describe, expect, it } from 'vitest';
import { bootCampLessons } from './lessons';
import { bitsLessons } from './bitsLessons';
import { validateLessons } from './validate';
import { memoryLessons } from './memoryLessons';
import { cLessons } from './cLessons';
import { cpuLessonsPart1 } from './cpuLessonsPart1';
import { cpuLessonsPart2 } from './cpuLessonsPart2';
import { cpuLessonsPart3 } from './cpuLessonsPart3';
import { architectureLessonsPart1 } from './architectureLessonsPart1';
import { architectureLessonsPart2 } from './architectureLessonsPart2';
import { assemblyLessonsPart1 } from './assemblyLessonsPart1';
import { assemblyLessonsPart2 } from './assemblyLessonsPart2';
import { assemblyLessonsPart3, assemblyLessonsPart4 } from './assemblyLessonsPart3';
import { callStackLessonsPart1, callStackLessonsPart2, callStackLessonsPart3 } from './callStackLessons';
import { osLessonsPart1, osLessonsPart2 } from './osLessons';
import { processLessonsPart1, processLessonsPart2 } from './processLessons';
import { virtualMemoryLessonsPart1 } from './virtualMemoryLessonsPart1';
import { virtualMemoryLessonsPart2 } from './virtualMemoryLessonsPart2';
import { systemDesignLessonsPart1, systemDesignLessonsPart2 } from './systemDesignLessons';
import { linuxLessonsPart1, linuxLessonsPart2, linuxLessonsPart3 } from './linuxLessons';
import { linkerLessonsPart1, linkerLessonsPart2 } from './linkerLessons';
import { linkerDepthLessonsPart1, linkerDepthLessonsPart2 } from './linkerDepthLessons';
import { reverseEngineeringLessonsPart1, reverseEngineeringLessonsPart2, reverseEngineeringLessonsPart3 } from './reverseEngineeringLessons';
import { windowsLessonsPart1, windowsLessonsPart2 } from './windowsLessons';
import { kernelSecurityLessonsPart1, kernelSecurityLessonsPart2 } from './kernelSecurityLessons';
import { finaleLessons } from './finaleLessons';

describe('Boot Camp content validation', () => {
  it('keeps all three lessons inside the content rules', () => {
    expect(validateLessons([...bootCampLessons, ...bitsLessons])).toEqual([]);
  });

  it('registers all eighteen Bits and Bytes lessons in order', () => {
    expect(bitsLessons.map((lesson) => lesson.id)).toEqual(Array.from({ length: 18 }, (_, index) => `1.${index + 1}`));
  });

  it('reports long cards, missing feedback, and multiple correct answers', () => {
    const lesson = structuredClone(bootCampLessons[0]);
    const card = lesson.cards[0];
    if (card.kind !== 'predict') throw new Error('Expected the Hook to be a prediction card.');
    card.text = `${card.text} ${'extra '.repeat(40)}`;
    card.choices[0].explanation = '';
    card.choices[1].correct = true;
    const issues = validateLessons([lesson]).map((issue) => issue.message);
    expect(issues.some((message) => message.includes('maximum is 35'))).toBe(true);
    expect(issues.some((message) => message.includes('exactly one correct'))).toBe(true);
    expect(issues.some((message) => message.includes('friendly explanation'))).toBe(true);
  });

  it('keeps all eleven Memory lessons inside the content rules', () => {
    expect(validateLessons(memoryLessons)).toEqual([]);
    expect(memoryLessons.map((lesson) => lesson.id)).toEqual(['2.1', '2.2', '2.3', '2.4', '2.5', '2.6', '2.7', '2.8', '2.9', '2.10', '2.11']);
  });

  it('keeps all twelve C lessons inside the content rules', () => {
    expect(validateLessons(cLessons)).toEqual([]);
    expect(cLessons.map((lesson) => lesson.id)).toEqual(['3.1', '3.2', '3.3', '3.4', '3.5', '3.6', '3.7', '3.8', '3.9', '3.10', '3.11', '3.12']);
  });

  it('keeps the first seven CPU lessons inside the content rules', () => {
    expect(validateLessons(cpuLessonsPart1)).toEqual([]);
    expect(cpuLessonsPart1.map((lesson) => lesson.id)).toEqual(['4.1', '4.2', '4.3', '4.4', '4.5', '4.6', '4.7']);
  });

  it('keeps all twenty-one CPU lessons in curriculum order and inside the content rules', () => {
    const cpuLessons = [...cpuLessonsPart1, ...cpuLessonsPart2, ...cpuLessonsPart3];
    expect(validateLessons(cpuLessons)).toEqual([]);
    expect(cpuLessons.map((lesson) => lesson.id)).toEqual(Array.from({ length: 21 }, (_, index) => `4.${index + 1}`));
  });

  it('keeps the first five deeper architecture lessons inside the content rules', () => {
    expect(validateLessons(architectureLessonsPart1)).toEqual([]);
    expect(architectureLessonsPart1.map((lesson) => lesson.id)).toEqual(['5.1', '5.2', '5.3', '5.4', '5.5']);
  });

  it('keeps all ten deeper architecture lessons in order and inside the content rules', () => {
    const lessons = [...architectureLessonsPart1, ...architectureLessonsPart2];
    expect(validateLessons(lessons)).toEqual([]);
    expect(lessons.map((lesson) => lesson.id)).toEqual(Array.from({ length: 10 }, (_, index) => `5.${index + 1}`));
  });

  it('keeps the first eight assembly lessons in order and inside the content rules', () => {
    expect(validateLessons(assemblyLessonsPart1)).toEqual([]);
    expect(assemblyLessonsPart1.map((lesson) => lesson.id)).toEqual(Array.from({ length: 8 }, (_, index) => `6.${index + 1}`));
  });

  it('keeps all fifteen assembly lessons in curriculum order and inside the content rules', () => {
    const lessons = [...assemblyLessonsPart1, ...assemblyLessonsPart2];
    expect(validateLessons(lessons)).toEqual([]);
    expect(lessons.map((lesson) => lesson.id)).toEqual(Array.from({ length: 15 }, (_, index) => `6.${index + 1}`));
  });

  it('keeps Assembly in Depth lessons in curriculum order and inside the content rules', () => {
    const lessons = [...assemblyLessonsPart3, ...assemblyLessonsPart4];
    expect(validateLessons(lessons)).toEqual([]);
    expect(lessons.map((lesson) => lesson.id)).toEqual(Array.from({ length: 14 }, (_, index) => `7.${index + 1}`));
  });

  it('keeps all Call Stack lessons in curriculum order and inside the content rules', () => {
    const lessons = [...callStackLessonsPart1, ...callStackLessonsPart2, ...callStackLessonsPart3];
    expect(validateLessons(lessons)).toEqual([]);
    expect(lessons.map((lesson) => lesson.id)).toEqual(Array.from({ length: 25 }, (_, index) => `8.${index + 1}`));
  });

  it('keeps all Operating System lessons in curriculum order and inside the content rules', () => {
    const lessons = [...osLessonsPart1, ...osLessonsPart2];
    expect(validateLessons(lessons)).toEqual([]);
    expect(lessons.map((lesson) => lesson.id)).toEqual(Array.from({ length: 11 }, (_, index) => `9.${index + 1}`));
  });

  it('keeps all Processes and Threads lessons in curriculum order and inside the content rules', () => {
    const lessons = [...processLessonsPart1, ...processLessonsPart2];
    expect(validateLessons(lessons)).toEqual([]);
    expect(lessons.map((lesson) => lesson.id)).toEqual(Array.from({ length: 15 }, (_, index) => `10.${index + 1}`));
  });

  it('keeps the first six Virtual Memory lessons in curriculum order and inside the content rules', () => {
    expect(validateLessons(virtualMemoryLessonsPart1)).toEqual([]);
    expect(virtualMemoryLessonsPart1.map((lesson) => lesson.id)).toEqual(Array.from({ length: 6 }, (_, index) => `11.${index + 1}`));
  });

  it('keeps all Virtual Memory lessons in curriculum order and inside the content rules', () => {
    const lessons = [...virtualMemoryLessonsPart1, ...virtualMemoryLessonsPart2];
    expect(validateLessons(lessons)).toEqual([]);
    expect(lessons.map((lesson) => lesson.id)).toEqual(Array.from({ length: 12 }, (_, index) => `11.${index + 1}`));
  });

  it('keeps all Files, Services and Design lessons in curriculum order and inside the content rules', () => {
    const lessons = [...systemDesignLessonsPart1, ...systemDesignLessonsPart2];
    expect(validateLessons(lessons)).toEqual([]);
    expect(lessons.map((lesson) => lesson.id)).toEqual(Array.from({ length: 14 }, (_, index) => `12.${index + 1}`));
  });

  it('keeps all Inside Linux lessons in curriculum order and inside the content rules', () => {
    expect(linuxLessonsPart1.map((lesson) => lesson.id)).toEqual(Array.from({ length: 7 }, (_, index) => `13.${index + 1}`));
    expect(linuxLessonsPart2.map((lesson) => lesson.id)).toEqual(Array.from({ length: 7 }, (_, index) => `13.${index + 8}`));
    const lessons = [...linuxLessonsPart1, ...linuxLessonsPart2, ...linuxLessonsPart3];
    expect(validateLessons(lessons)).toEqual([]);
    expect(lessons.map((lesson) => lesson.id)).toEqual(Array.from({ length: 20 }, (_, index) => `13.${index + 1}`));
  });

  it('keeps phase 43 Linkers and Loaders lessons inside the content rules', () => {
    expect(validateLessons(linkerLessonsPart1)).toEqual([]);
    expect(linkerLessonsPart1.map((lesson) => lesson.id)).toEqual(Array.from({ length: 8 }, (_, index) => `14.${index + 1}`));
  });

  it('keeps all Linkers and Loaders lessons in curriculum order and inside the content rules', () => {
    const lessons = [...linkerLessonsPart1, ...linkerLessonsPart2];
    expect(validateLessons(lessons)).toEqual([]);
    expect(lessons.map((lesson) => lesson.id)).toEqual(Array.from({ length: 15 }, (_, index) => `14.${index + 1}`));
  });

  it('keeps phase 45 Linkers and Loaders in Depth lessons in order and inside the content rules', () => {
    expect(validateLessons(linkerDepthLessonsPart1)).toEqual([]);
    expect(linkerDepthLessonsPart1.map((lesson) => lesson.id)).toEqual(Array.from({ length: 6 }, (_, index) => `15.${index + 1}`));
  });

  it('keeps phase 46 Linkers and Loaders in Depth lessons in order and inside the content rules', () => {
    expect(validateLessons(linkerDepthLessonsPart2)).toEqual([]);
    expect(linkerDepthLessonsPart2.map((lesson) => lesson.id)).toEqual(Array.from({ length: 6 }, (_, index) => `15.${index + 7}`));
  });

  it('keeps all Linkers and Loaders in Depth lessons in curriculum order', () => {
    const lessons = [...linkerDepthLessonsPart1, ...linkerDepthLessonsPart2];
    expect(validateLessons(lessons)).toEqual([]);
    expect(lessons.map((lesson) => lesson.id)).toEqual(Array.from({ length: 12 }, (_, index) => `15.${index + 1}`));
  });

  it('keeps phase 48 Reverse Engineering lessons in order and inside the content rules', () => {
    expect(validateLessons(reverseEngineeringLessonsPart1)).toEqual([]);
    expect(reverseEngineeringLessonsPart1.map((lesson) => lesson.id)).toEqual(Array.from({ length: 7 }, (_, index) => `16.${index + 1}`));
  });

  it('keeps phase 49 Reverse Engineering lessons in order and inside the content rules', () => {
    expect(validateLessons(reverseEngineeringLessonsPart2)).toEqual([]);
    expect(reverseEngineeringLessonsPart2.map((lesson) => lesson.id)).toEqual(Array.from({ length: 7 }, (_, index) => `16.${index + 8}`));
  });

  it('keeps phase 50 Reverse Engineering lessons in order and inside the content rules', () => {
    expect(validateLessons(reverseEngineeringLessonsPart3)).toEqual([]);
    expect(reverseEngineeringLessonsPart3.map((lesson) => lesson.id)).toEqual(Array.from({ length: 6 }, (_, index) => `16.${index + 15}`));
  });

  it('keeps all Reverse Engineering lessons in curriculum order', () => {
    const lessons = [...reverseEngineeringLessonsPart1, ...reverseEngineeringLessonsPart2, ...reverseEngineeringLessonsPart3];
    expect(validateLessons(lessons)).toEqual([]);
    expect(lessons.map((lesson) => lesson.id)).toEqual(Array.from({ length: 20 }, (_, index) => `16.${index + 1}`));
  });

  it('keeps phase 51 Inside Windows lessons in order and inside the content rules', () => {
    expect(validateLessons(windowsLessonsPart1)).toEqual([]);
    expect(windowsLessonsPart1.map((lesson) => lesson.id)).toEqual(Array.from({ length: 9 }, (_, index) => `17.${index + 1}`));
  });

  it('keeps phase 52 Inside Windows lessons in order and inside the content rules', () => {
    expect(validateLessons(windowsLessonsPart2)).toEqual([]);
    expect(windowsLessonsPart2.map((lesson) => lesson.id)).toEqual(Array.from({ length: 9 }, (_, index) => `17.${index + 10}`));
  });

  it('keeps all Inside Windows lessons in curriculum order', () => {
    const lessons = [...windowsLessonsPart1, ...windowsLessonsPart2];
    expect(validateLessons(lessons)).toEqual([]);
    expect(lessons.map((lesson) => lesson.id)).toEqual(Array.from({ length: 18 }, (_, index) => `17.${index + 1}`));
  });

  it('keeps phase 53 Kernel Security lessons in order and inside the content rules', () => {
    expect(validateLessons(kernelSecurityLessonsPart1)).toEqual([]);
    expect(kernelSecurityLessonsPart1.map((lesson) => lesson.id)).toEqual(Array.from({ length: 8 }, (_, index) => `18.${index + 1}`));
  });

  it('keeps phase 54 Kernel Security lessons in order and inside the content rules', () => {
    expect(validateLessons(kernelSecurityLessonsPart2)).toEqual([]);
    expect(kernelSecurityLessonsPart2.map((lesson) => lesson.id)).toEqual(Array.from({ length: 8 }, (_, index) => `18.${index + 9}`));
  });

  it('keeps all Kernel Security lessons in order and awards a quiz-only flag', () => {
    const lessons = [...kernelSecurityLessonsPart1, ...kernelSecurityLessonsPart2];
    expect(validateLessons(lessons)).toEqual([]);
    expect(lessons.map((lesson) => lesson.id)).toEqual(Array.from({ length: 16 }, (_, index) => `18.${index + 1}`));
    expect(lessons.find((lesson) => lesson.id === '18.8')?.challenge).toEqual({ difficulty: 'Introductory', flag: 'flag{bounds_checked}' });
    expect(lessons[15].resource?.url).toBe('https://pwn.college/');
  });

  it('keeps the four Finale lessons in curriculum order and inside the content rules', () => {
    expect(validateLessons(finaleLessons)).toEqual([]);
    expect(finaleLessons.map((lesson) => lesson.id)).toEqual(['19.1', '19.2', '19.3', '19.4']);
  });
});
