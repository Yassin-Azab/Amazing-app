import curriculum from '../../curriculum.md?raw';

export type Lesson = { id: string; title: string; status: 'locked' };
export type World = { number: number; title: string; track: string; lessons: Lesson[] };

export const worlds: World[] = curriculum.split(/\r?\n/).flatMap((line) => {
  const world = line.match(/^## World (\d+): (.+?) \[(.+?)\]$/);
  if (!world) return [];
  const number = Number(world[1]);
  const title = world[2];
  const track = world[3];
  const lessons = curriculum.split(/\r?\n/)
    .filter((entry) => /^\d+\.\d+\s/.test(entry) && Number(entry.split('.')[0]) === number)
    .map((entry) => {
      const match = entry.match(/^(\d+\.\d+)\s+(.+)$/)!;
      return { id: match[1], title: match[2], status: 'locked' as const };
    });
  return [{ number, title, track, lessons }];
});

export const lessonCount = worlds.reduce((total, world) => total + world.lessons.length, 0);
