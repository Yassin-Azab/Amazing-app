import { learningDayKey } from './rewards';

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';
export type ChipCard = { id: string; name: string; world: string; fact: string; rarity: Rarity };
export type ChestReward = { kind: 'card'; id: string; rarity: Rarity } | { kind: 'outfit'; id: string; rarity: Rarity } | { kind: 'none'; id: 'tomorrow'; rarity: 'common' };
export type DailyStats = { day: string; lessons: number; correct: number; xp: number; bonusClaimed: boolean };
export type EngagementState = {
  collection: string[]; outfits: string[]; lessonsSinceChest: number; chestsToday: number; chestDay: string;
  daily: DailyStats; weekKey: string; weeklyXp: number; lastWeekXp: number; bestWeekXp: number; lastChest: ChestReward | null;
  petMood: 'happy' | 'thinking';
};

export const chipdex: ChipCard[] = [
  { id: 'intel-4004', name: 'Intel 4004', world: 'CPU history', fact: 'Released in 1971, it was an early commercial single-chip microprocessor.', rarity: 'common' },
  { id: 'intel-8086', name: 'Intel 8086', world: 'CPU history', fact: 'Introduced in 1978, it began the x86 instruction-set family.', rarity: 'common' },
  { id: 'intel-386', name: 'Intel 80386', world: 'CPU history', fact: 'The 1985 80386 brought 32-bit programming to the x86 line.', rarity: 'common' },
  { id: 'pentium', name: 'Pentium', world: 'CPU history', fact: 'Intel introduced the Pentium processor family in 1993.', rarity: 'common' },
  { id: 'amd-k6', name: 'AMD K6', world: 'CPU history', fact: 'AMD launched the K6 family in 1997 as an x86-compatible processor.', rarity: 'common' },
  { id: 'intel-core2', name: 'Core 2', world: 'CPU history', fact: 'Intel launched Core 2 desktop processors in 2006.', rarity: 'common' },
  { id: 'intel-core-i7', name: 'Core i7', world: 'CPU history', fact: 'Intel introduced the Core i7 brand in 2008.', rarity: 'common' },
  { id: 'amd-opteron', name: 'AMD Opteron', world: 'CPU history', fact: 'Opteron helped bring AMD64, the x86-64 extension, to servers in 2003.', rarity: 'rare' },
  { id: 'arm1', name: 'ARM1', world: 'CPU history', fact: 'The ARM1 processor was made in 1985 as an early ARM implementation.', rarity: 'common' },
  { id: 'cortex-a', name: 'Cortex-A', world: 'CPU history', fact: 'ARM Cortex-A cores target application-class computing.', rarity: 'common' },
  { id: 'apple-m1', name: 'Apple M1', world: 'CPU history', fact: 'Apple announced its first Mac-designed Apple silicon chip, M1, in 2020.', rarity: 'rare' },
  { id: 'risc-v', name: 'RISC-V', world: 'CPU history', fact: 'RISC-V is an open standard instruction-set architecture originating at UC Berkeley.', rarity: 'rare' },
  { id: 'z80', name: 'Zilog Z80', world: 'CPU history', fact: 'The Z80 is an 8-bit microprocessor introduced in 1976.', rarity: 'common' },
  { id: 'mos-6502', name: 'MOS 6502', world: 'CPU history', fact: 'The 6502 is an 8-bit processor introduced in 1975.', rarity: 'common' },
  { id: 'morris-worm', name: 'Morris worm', world: 'Security history', fact: 'The 1988 worm disrupted many internet-connected Unix systems.', rarity: 'rare' },
  { id: 'heartbleed', name: 'Heartbleed', world: 'Security history', fact: 'The 2014 OpenSSL bug could expose data from affected servers’ memory.', rarity: 'epic' },
  { id: 'shellshock', name: 'Shellshock', world: 'Security history', fact: 'The 2014 Bash bug affected how certain environment values were processed.', rarity: 'rare' },
  { id: 'meltdown', name: 'Meltdown', world: 'Security history', fact: 'Disclosed in 2018, it involved speculative execution on affected processors.', rarity: 'epic' },
  { id: 'spectre', name: 'Spectre', world: 'Security history', fact: 'Disclosed in 2018, it described a family of speculative-execution issues.', rarity: 'epic' },
  { id: 'dirty-cow', name: 'Dirty COW', world: 'Security history', fact: 'A Linux copy-on-write race bug, tracked as CVE-2016-5195, was fixed in 2016.', rarity: 'epic' },
  { id: 'wannacry', name: 'WannaCry', world: 'Security history', fact: 'The 2017 ransomware outbreak disrupted organizations worldwide.', rarity: 'rare' },
  { id: 'rowhammer', name: 'Rowhammer', world: 'Security history', fact: 'Repeated DRAM row access can disturb nearby memory cells in some modules.', rarity: 'rare' },
  { id: 'morris-1988', name: 'CERT/CC', world: 'Security history', fact: 'CERT/CC was formed after the 1988 Morris worm incident.', rarity: 'common' },
  { id: 'unix', name: 'UNIX', world: 'OS history', fact: 'UNIX development began at Bell Labs in 1969.', rarity: 'common' },
  { id: 'c-language', name: 'C language', world: 'OS history', fact: 'Dennis Ritchie developed C at Bell Labs in the early 1970s.', rarity: 'common' },
  { id: 'windows-1', name: 'Windows 1.0', world: 'OS history', fact: 'Microsoft released Windows 1.0 in 1985 as a graphical environment for MS-DOS.', rarity: 'common' },
  { id: 'linux-kernel', name: 'Linux kernel', world: 'OS history', fact: 'Linus Torvalds announced his hobby operating-system kernel in 1991.', rarity: 'common' },
  { id: 'debian', name: 'Debian', world: 'OS history', fact: 'The Debian project was announced in 1993.', rarity: 'common' },
  { id: 'windows-nt', name: 'Windows NT', world: 'OS history', fact: 'Microsoft released the first Windows NT version in 1993.', rarity: 'rare' },
  { id: 'freebsd', name: 'FreeBSD', world: 'OS history', fact: 'FreeBSD 1.0 was released in December 1993.', rarity: 'common' },
  { id: 'mac-os-x', name: 'Mac OS X', world: 'OS history', fact: 'Apple released Mac OS X 10.0 in 2001.', rarity: 'rare' },
  { id: 'iphone-os', name: 'iPhone OS', world: 'OS history', fact: 'The first iPhone shipped with software called iPhone OS in 2007.', rarity: 'rare' },
  { id: 'android', name: 'Android', world: 'OS history', fact: 'The first commercial Android phone launched in 2008.', rarity: 'common' },
  { id: 'ms-dos', name: 'MS-DOS', world: 'OS history', fact: 'MS-DOS is a command-line operating system first released by Microsoft in 1981.', rarity: 'common' },
  { id: 'multics', name: 'Multics', world: 'OS history', fact: 'Multics was an influential time-sharing operating system project begun in the 1960s.', rarity: 'epic' },
  { id: 'ibm-pc', name: 'IBM PC', world: 'OS history', fact: 'IBM announced its original IBM Personal Computer in 1981.', rarity: 'common' },
  { id: 'apollo-guidance', name: 'Apollo Guidance', world: 'Computing history', fact: 'Apollo spacecraft guidance computers used specialized real-time software and hardware.', rarity: 'rare' },
  { id: 'eniac', name: 'ENIAC', world: 'Computing history', fact: 'ENIAC was a large electronic general-purpose computer completed in 1945.', rarity: 'epic' },
  { id: 'babbage', name: 'Difference Engine', world: 'Computing history', fact: 'Charles Babbage designed the mechanical Difference Engine in the 19th century.', rarity: 'legendary' },
  { id: 'turing', name: 'Turing machine', world: 'Computing history', fact: 'Alan Turing described an abstract machine model in his 1936 paper.', rarity: 'rare' }
];

export const initialEngagement = (now = Date.now()): EngagementState => ({ collection: [], outfits: [], lessonsSinceChest: 0, chestsToday: 0, chestDay: learningDayKey(now), daily: { day: learningDayKey(now), lessons: 0, correct: 0, xp: 0, bonusClaimed: false }, weekKey: weekKey(now), weeklyXp: 0, lastWeekXp: 0, bestWeekXp: 0, lastChest: null, petMood: 'happy' });

export function weekKey(timestamp: number): string {
  const date = new Date(timestamp);
  const day = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - day);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function petStage(completedWorlds: number): { name: string; label: string } {
  const stages = [{ name: 'Bit', label: 'bit' }, { name: 'Byte', label: 'byte' }, { name: 'Word', label: 'word' }, { name: 'Dword', label: 'dword' }, { name: 'Qword', label: 'qword' }];
  return stages[Math.min(Math.max(0, completedWorlds), stages.length - 1)];
}

export function rankForXp(xp: number): string {
  if (xp >= 4000) return 'Ring Zero';
  if (xp >= 2000) return 'Kernel Mage';
  if (xp >= 1000) return 'Syscall Summoner';
  if (xp >= 600) return 'Stack Climber';
  if (xp >= 300) return 'Pointer Chaser';
  if (xp >= 100) return 'Byte Wrangler';
  return 'Bit Flipper';
}

export function xpUntilNextRank(xp: number): { rank: string; remaining: number } | null {
  const ranks = [{ xp: 100, rank: 'Byte Wrangler' }, { xp: 300, rank: 'Pointer Chaser' }, { xp: 600, rank: 'Stack Climber' }, { xp: 1000, rank: 'Syscall Summoner' }, { xp: 2000, rank: 'Kernel Mage' }, { xp: 4000, rank: 'Ring Zero' }];
  const next = ranks.find((item) => xp < item.xp);
  return next ? { rank: next.rank, remaining: next.xp - xp } : null;
}

export function addXpToLeague(state: EngagementState, amount: number, now = Date.now()): EngagementState {
  const today = learningDayKey(now);
  const week = weekKey(now);
  const resetWeekly = state.weekKey !== week;
  const lastWeekXp = resetWeekly ? state.weeklyXp : state.lastWeekXp;
  const bestWeekXp = Math.max(state.bestWeekXp, lastWeekXp);
  const daily = state.daily.day === today ? state.daily : { day: today, lessons: 0, correct: 0, xp: 0, bonusClaimed: false };
  const nextDaily = { ...daily, xp: daily.xp + amount };
  return { ...state, weekKey: week, weeklyXp: (resetWeekly ? 0 : state.weeklyXp) + amount, lastWeekXp, bestWeekXp, daily: nextDaily };
}

export function markCorrectAnswer(state: EngagementState, now = Date.now()): EngagementState {
  const day = learningDayKey(now);
  const daily = state.daily.day === day ? state.daily : { day, lessons: 0, correct: 0, xp: 0, bonusClaimed: false };
  return { ...state, daily: { ...daily, correct: daily.correct + 1 } };
}

export function openLessonChest(state: EngagementState, now = Date.now(), random = Math.random): { state: EngagementState; reward: ChestReward | null; guaranteed: boolean } {
  const day = learningDayKey(now);
  const chestsToday = state.chestDay === day ? state.chestsToday : 0;
  const since = state.chestDay === day ? state.lessonsSinceChest : 0;
  const guaranteed = since >= 3;
  const drops = guaranteed || random() < 1 / 3;
  const daily = state.daily.day === day ? state.daily : { day, lessons: 0, correct: 0, xp: 0, bonusClaimed: false };
  const nextDaily = { ...daily, lessons: daily.lessons + 1 };
  if (!drops) return { state: { ...state, chestDay: day, chestsToday, lessonsSinceChest: since + 1, daily: nextDaily }, reward: null, guaranteed: false };
  if (chestsToday >= 5) return { state: { ...state, chestDay: day, chestsToday, lessonsSinceChest: 0, daily: nextDaily, lastChest: { kind: 'none', id: 'tomorrow', rarity: 'common' } }, reward: { kind: 'none', id: 'tomorrow', rarity: 'common' }, guaranteed };
  const roll = random() * 100;
  const rarity: Rarity = roll < 70 ? 'common' : roll < 92 ? 'rare' : roll < 99 ? 'epic' : 'legendary';
  const unowned = chipdex.filter((card) => !state.collection.includes(card.id));
  const pool = unowned.filter((card) => card.rarity === rarity);
  let reward: ChestReward;
  if (pool.length) {
    const card = pool[Math.floor(random() * pool.length)];
    reward = { kind: 'card', id: card.id, rarity };
  } else {
    const outfits = ['circuit-cape', 'neon-shell', 'star-chip'];
    const unownedOutfits = outfits.filter((item) => !state.outfits.includes(item));
    reward = unownedOutfits.length ? { kind: 'outfit', id: unownedOutfits[Math.floor(random() * unownedOutfits.length)], rarity } : { kind: 'none', id: 'tomorrow', rarity: 'common' };
  }
  const collection = reward.kind === 'card' ? [...state.collection, reward.id] : state.collection;
  const newOutfits = reward.kind === 'outfit' ? [...state.outfits, reward.id] : state.outfits;
  return { state: { ...state, collection, outfits: newOutfits, chestDay: day, chestsToday: chestsToday + 1, lessonsSinceChest: 0, daily: nextDaily, lastChest: reward }, reward, guaranteed };
}

export function claimQuestBonus(state: EngagementState, now = Date.now()): { state: EngagementState; claimed: boolean } {
  const day = learningDayKey(now);
  const daily = state.daily.day === day ? state.daily : { day, lessons: 0, correct: 0, xp: 0, bonusClaimed: false };
  const complete = daily.lessons >= 1 && daily.correct >= 3 && daily.xp >= 50;
  if (!complete || daily.bonusClaimed) return { state: { ...state, daily }, claimed: false };
  const chestsToday = state.chestDay === day ? state.chestsToday : 0;
  if (chestsToday >= 5) return { state: { ...state, daily: { ...daily, bonusClaimed: true }, chestsToday, chestDay: day, lastChest: { kind: 'none', id: 'tomorrow', rarity: 'common' } }, claimed: true };
  const unowned = chipdex.filter((card) => !state.collection.includes(card.id));
  const card = unowned[0];
  const outfitChoices = ['circuit-cape', 'neon-shell', 'star-chip'].filter((item) => !state.outfits.includes(item));
  const reward: ChestReward = card ? { kind: 'card', id: card.id, rarity: card.rarity } : outfitChoices.length ? { kind: 'outfit', id: outfitChoices[0], rarity: 'common' } : { kind: 'none', id: 'tomorrow', rarity: 'common' };
  return { state: { ...state, collection: card ? [...state.collection, card.id] : state.collection, outfits: reward.kind === 'outfit' ? [...state.outfits, reward.id] : state.outfits, daily: { ...daily, bonusClaimed: true }, chestDay: day, chestsToday: chestsToday + 1, lastChest: reward }, claimed: true };
}
