import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Bookmark, Check, Cpu, FlaskConical, House, LockKeyhole, UserRound } from 'lucide-react';
import { bootCampLessons } from '../content/lessons';
import { bitsLessons } from '../content/bitsLessons';
import { memoryLessons } from '../content/memoryLessons';
import { cLessons } from '../content/cLessons';
import { cpuLessonsPart1 } from '../content/cpuLessonsPart1';
import { cpuLessonsPart2 } from '../content/cpuLessonsPart2';
import { cpuLessonsPart3 } from '../content/cpuLessonsPart3';
import { architectureLessonsPart1 } from '../content/architectureLessonsPart1';
import { architectureLessonsPart2 } from '../content/architectureLessonsPart2';
import { assemblyLessonsPart1 } from '../content/assemblyLessonsPart1';
import { assemblyLessonsPart2 } from '../content/assemblyLessonsPart2';
import { assemblyLessonsPart3, assemblyLessonsPart4 } from '../content/assemblyLessonsPart3';
import { callStackLessonsPart1, callStackLessonsPart2, callStackLessonsPart3 } from '../content/callStackLessons';
import { osLessonsPart1, osLessonsPart2 } from '../content/osLessons';
import { processLessonsPart1, processLessonsPart2 } from '../content/processLessons';
import { virtualMemoryLessonsPart1 } from '../content/virtualMemoryLessonsPart1';
import { virtualMemoryLessonsPart2 } from '../content/virtualMemoryLessonsPart2';
import { systemDesignLessonsPart1, systemDesignLessonsPart2 } from '../content/systemDesignLessons';
import { linuxLessonsPart1, linuxLessonsPart2, linuxLessonsPart3 } from '../content/linuxLessons';
import { linkerLessonsPart1, linkerLessonsPart2 } from '../content/linkerLessons';
import { linkerDepthLessonsPart1, linkerDepthLessonsPart2 } from '../content/linkerDepthLessons';
import { reverseEngineeringLessonsPart1, reverseEngineeringLessonsPart2, reverseEngineeringLessonsPart3 } from '../content/reverseEngineeringLessons';
import { windowsLessonsPart1, windowsLessonsPart2 } from '../content/windowsLessons';
import { kernelSecurityLessonsPart1, kernelSecurityLessonsPart2 } from '../content/kernelSecurityLessons';
import { finaleLessons } from '../content/finaleLessons';
import { awardLesson, initialRewards, recordFeedCorrect, scoreAnswer } from '../game/rewards';
import { addXpToLeague, claimQuestBonus, chipdex, initialEngagement, markCorrectAnswer, openLessonChest, petStage, rankForXp, xpUntilNextRank } from '../game/engagement';
import { masteryPercent, scheduleAnswer } from '../game/scheduler';
import { playAnswerSound } from '../game/sound';
import { lessonCount, worlds } from '../content/registry';
import { createProgressBackupJson, enqueueReviewItems, freshSave, listReviewItems, loadSave, requestPersistentStorage, restoreProgressBackupJson, saveData, saveReviewItem, type ReviewItem, type SaveData } from '../save/progress';
import { LessonPlayer } from './LessonPlayer';
import { ToolLab } from './ToolLab';
import { buildFeedEntries, Feed, type FeedEntry } from './Feed';
import { BitsBoss } from './BitsBoss';
import { MemoryBoss } from './MemoryBoss';
import { CBoss } from './CBoss';
import { CPUBoss } from './CPUBoss';
import { ArchitectureBoss } from './ArchitectureBoss';
import { AssemblyBoss } from './AssemblyBoss';

type Tab = 'Feed' | 'Path' | 'Lab' | 'Me';
const tabs: { label: Tab; icon: typeof House }[] = [
  { label: 'Feed', icon: House }, { label: 'Path', icon: BookOpen },
  { label: 'Lab', icon: FlaskConical }, { label: 'Me', icon: UserRound }
];
const assemblyDepthLessons = [...assemblyLessonsPart3, ...assemblyLessonsPart4];
const callStackLessons = [...callStackLessonsPart1, ...callStackLessonsPart2, ...callStackLessonsPart3];
const callStackBossLessons = callStackLessons.filter((_, index) => index % 3 === 0);
const osLessons = [...osLessonsPart1, ...osLessonsPart2];
const osBossLessons = osLessons.filter((_, index) => index % 2 === 0);
const processLessons = [...processLessonsPart1, ...processLessonsPart2];
const processBossLessons = processLessons.filter((_, index) => index % 2 === 0);
const virtualMemoryLessons = [...virtualMemoryLessonsPart1, ...virtualMemoryLessonsPart2];
const systemDesignLessons = [...systemDesignLessonsPart1, ...systemDesignLessonsPart2];
const systemDesignBossLessons = systemDesignLessons.filter((_, index) => index % 2 === 0);
const linuxLessons = [...linuxLessonsPart1, ...linuxLessonsPart2, ...linuxLessonsPart3];
const linuxBossLessons = linuxLessons.filter((_, index) => index % 2 === 0);
const linkerLessons = [...linkerLessonsPart1, ...linkerLessonsPart2];
const linkerBossLessons = linkerLessons.filter((_, index) => index % 2 === 0);
const linkerDepthLessons = [...linkerDepthLessonsPart1, ...linkerDepthLessonsPart2];
const linkerDepthBossLessons = linkerDepthLessons.filter((_, index) => index % 2 === 0);
const reverseEngineeringLessons = [...reverseEngineeringLessonsPart1, ...reverseEngineeringLessonsPart2, ...reverseEngineeringLessonsPart3];
const reverseEngineeringBossLessons = reverseEngineeringLessons.filter((_, index) => index % 2 === 0);
const windowsLessons = [...windowsLessonsPart1, ...windowsLessonsPart2];
const windowsBossLessons = windowsLessons.filter((_, index) => index % 2 === 0);
const kernelSecurityLessons = [...kernelSecurityLessonsPart1, ...kernelSecurityLessonsPart2];
const kernelSecurityBossLessons = kernelSecurityLessons.filter((_, index) => index % 2 === 0);
const available = new Map([...bootCampLessons, ...bitsLessons, ...memoryLessons, ...cLessons, ...cpuLessonsPart1, ...cpuLessonsPart2, ...cpuLessonsPart3, ...architectureLessonsPart1, ...architectureLessonsPart2, ...assemblyLessonsPart1, ...assemblyLessonsPart2, ...assemblyDepthLessons, ...callStackLessons, ...osLessons, ...processLessons, ...virtualMemoryLessons, ...systemDesignLessons, ...linuxLessons, ...linkerLessons, ...linkerDepthLessons, ...reverseEngineeringLessons, ...windowsLessons, ...kernelSecurityLessons, ...finaleLessons].map((lesson) => [lesson.id, lesson]));
const lessonOrder = [...bootCampLessons, ...bitsLessons, ...memoryLessons, ...cLessons, ...cpuLessonsPart1, ...cpuLessonsPart2, ...cpuLessonsPart3, ...architectureLessonsPart1, ...architectureLessonsPart2, ...assemblyLessonsPart1, ...assemblyLessonsPart2, ...assemblyDepthLessons, ...callStackLessons, ...osLessons, ...processLessons, ...virtualMemoryLessons, ...systemDesignLessons, ...linuxLessons, ...linkerLessons, ...linkerDepthLessons, ...reverseEngineeringLessons, ...windowsLessons, ...kernelSecurityLessons, ...finaleLessons];
const lockedPreviews = worlds.flatMap((world) => world.lessons.filter((item) => !available.has(item.id)).slice(0, 1).map((item) => item.title)).slice(0, 4);

export function App() {
  const [tab, setTab] = useState<Tab>('Feed');
  const [openWorld, setOpenWorld] = useState<number | null>(0);
  const [save, setSave] = useState<SaveData | null>(null);
  const [saveError, setSaveError] = useState('');
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [rewardNotice, setRewardNotice] = useState('');
  const [reviews, setReviews] = useState<ReviewItem[]>([]);

  useEffect(() => {
    let live = true;
    void requestPersistentStorage();
    void loadSave().then(async (loaded) => { const items = await listReviewItems(); if (live) { setSave(loaded); setReviews(items); } }).catch(() => { if (live) { setSave(freshSave()); setSaveError('Progress storage could not open. Your browser may be in private mode.'); } });
    return () => { live = false; };
  }, []);

  const lesson = useMemo(() => playerId ? available.get(playerId) ?? null : null, [playerId]);
  const completedLessons = useMemo(() => [...available.values()].filter((item) => save?.completedLessonIds.includes(item.id)), [save?.completedLessonIds]);
  const feedEntries = useMemo(() => buildFeedEntries(completedLessons, reviews, Date.now(), lockedPreviews, save?.feedCurrentId ?? null, save?.feedIndex ?? 0), [completedLessons, reviews, save?.feedCurrentId, save?.feedIndex]);
  const vaultEntries = useMemo(() => (save?.vaultIds ?? []).flatMap((id) => { const entry = buildFeedEntries(completedLessons, reviews, Date.now(), lockedPreviews, id, 0)[0]; return entry?.id === id ? [entry] : []; }), [completedLessons, reviews, save?.vaultIds]);
  const persist = (next: SaveData) => {
    setSave(next);
    void saveData(next).catch(() => setSaveError('Your browser could not save this change. Check available storage and try again.'));
  };
  const downloadProgressBackup = async () => {
    const json = await createProgressBackupJson();
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `ring-zero-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const importProgressBackup = async (file: File) => {
    if (file.size > 5_000_000) throw new Error('This backup is larger than 5 MB.');
    const restored = await restoreProgressBackupJson(await file.text());
    const restoredReviews = await listReviewItems();
    setPlayerId(null);
    setSave(restored);
    setReviews(restoredReviews);
    setSaveError('');
  };
  const startLesson = (id: string) => {
    const content = available.get(id);
    if (!content || !save) return;
    setTab('Feed');
    setPlayerId(id);
    const resumeIndex = save.currentLessonId === id ? save.currentCardIndex : 0;
    persist({ ...save, currentLessonId: id, currentCardIndex: resumeIndex, firstTapDone: true, updatedAt: Date.now() });
  };
  const markFirstTap = () => {
    if (save && !save.firstTapDone) persist({ ...save, firstTapDone: true, updatedAt: Date.now() });
  };
  const completeLesson = (id: string) => {
    if (!save) return;
    const completed = available.get(id);
    const replay = save.completedLessonIds.includes(id);
    const reward = awardLesson(save.rewards ?? initialRewards(), id, Date.now(), replay);
    const chest = replay ? null : openLessonChest(save.engagement ?? initialEngagement());
    const engagement = addXpToLeague(chest?.state ?? save.engagement ?? initialEngagement(), reward.earnedXp);
    const flags = completed?.challenge ? [...new Set([...(save.flags ?? []), completed.challenge.flag])] : (save.flags ?? []);
    persist({ ...save, rewards: reward.state, engagement, flags, completedLessonIds: [...new Set([...save.completedLessonIds, id])], currentLessonId: null, currentCardIndex: 0, updatedAt: Date.now() });
    const earnedFreeze = reward.state.streakFreezeCount > (save.rewards?.streakFreezeCount ?? 0);
    setRewardNotice(chest?.reward?.kind === 'none' ? 'New chests tomorrow' : chest?.reward ? `Chest earned · ${chest.reward.rarity}` : reward.milestone ? `${reward.earnedXp} XP · ${reward.milestone}-day streak!` : earnedFreeze ? `+${reward.earnedXp} XP · streak freeze earned` : `+${reward.earnedXp} XP${replay ? ' · replay' : ''}`);
    if (completed) void enqueueReviewItems(id, completed.reviewItems).then(listReviewItems).then(setReviews).catch(() => setSaveError('Lesson review items could not be queued.'));
  };
  const answerReward = (correct: boolean, firstTry: boolean) => {
    if (!save) return;
    const replay = playerId ? save.completedLessonIds.includes(playerId) : false;
    const result = scoreAnswer(save.rewards ?? initialRewards(), correct, firstTry, replay);
    let engagement = addXpToLeague(save.engagement ?? initialEngagement(), result.earnedXp);
    if (correct) engagement = markCorrectAnswer(engagement);
    engagement = { ...engagement, petMood: correct ? 'happy' : 'thinking' };
    persist({ ...save, rewards: result.state, engagement, updatedAt: Date.now() });
    playAnswerSound(correct, save.settings.soundEnabled);
    setRewardNotice(correct ? `+${result.earnedXp} XP${result.multiplier > 1 ? ` · ×${result.multiplier} combo` : ''}` : 'Combo reset · try again');
  };
  const updateSetting = (key: 'soundEnabled' | 'reducedMotion' | 'hideStreaks', value: boolean) => {
    if (save) persist({ ...save, settings: { ...save.settings, [key]: value }, updatedAt: Date.now() });
  };
  const claimDailyBonus = () => {
    if (!save) return;
    const claimed = claimQuestBonus(save.engagement ?? initialEngagement());
    if (claimed.claimed) {
      persist({ ...save, engagement: claimed.state, updatedAt: Date.now() });
      setRewardNotice(claimed.state.lastChest?.kind === 'none' ? 'New chests tomorrow' : 'Daily quest bonus chest!');
    }
  };
  const answerFeed = (entry: FeedEntry, correct: boolean, firstTry: boolean) => {
    if (!save) return;
    const replay = false;
    const result = scoreAnswer(save.rewards, correct, firstTry, replay);
    let rewards = result.state;
    if (correct) rewards = recordFeedCorrect(rewards, Date.now()).state;
    let engagement = addXpToLeague(save.engagement, result.earnedXp);
    if (correct) engagement = markCorrectAnswer(engagement);
    engagement = { ...engagement, petMood: correct ? 'happy' : 'thinking' };
    persist({ ...save, rewards, engagement, updatedAt: Date.now() });
    playAnswerSound(correct, save.settings.soundEnabled);
    setRewardNotice(correct ? `+${result.earnedXp} XP${result.multiplier > 1 ? ` · ×${result.multiplier} combo` : ''}` : 'Combo reset · try again');
    if (entry.item) {
      const updated = { ...entry.item, ...scheduleAnswer(entry.item, correct, Date.now()) };
      void saveReviewItem(updated).then(() => setReviews((current) => current.map((item) => item.id === updated.id ? updated : item)));
    }
  };
  const toggleVault = (id: string) => {
    if (!save) return;
    const vaultIds = save.vaultIds.includes(id) ? save.vaultIds.filter((item) => item !== id) : [...save.vaultIds, id];
    persist({ ...save, vaultIds, updatedAt: Date.now() });
  };
  const earnBitsBadge = () => {
    if (!save || save.badges.includes('world-1-bits-boss')) return;
    persist({ ...save, badges: [...save.badges, 'world-1-bits-boss'], updatedAt: Date.now() });
  };
  const earnMemoryBadge = () => {
    if (!save || save.badges.includes('world-2-memory-boss')) return;
    persist({ ...save, badges: [...save.badges, 'world-2-memory-boss'], updatedAt: Date.now() });
  };
  const earnCBadge = () => {
    if (!save || save.badges.includes('world-3-c-boss')) return;
    persist({ ...save, badges: [...save.badges, 'world-3-c-boss'], updatedAt: Date.now() });
  };
  const earnCPUBadge = () => {
    if (!save || save.badges.includes('world-4-cpu-boss')) return;
    persist({ ...save, badges: [...save.badges, 'world-4-cpu-boss'], updatedAt: Date.now() });
  };
  const earnArchitectureBadge = () => {
    if (!save || save.badges.includes('world-5-architecture-boss')) return;
    persist({ ...save, badges: [...save.badges, 'world-5-architecture-boss'], updatedAt: Date.now() });
  };
  const earnAssemblyBadge = () => {
    if (!save || save.badges.includes('world-6-assembly-boss')) return;
    persist({ ...save, badges: [...save.badges, 'world-6-assembly-boss'], updatedAt: Date.now() });
  };
  const earnAssemblyDepthBadge = () => {
    if (!save || save.badges.includes('world-7-assembly-depth-boss')) return;
    persist({ ...save, badges: [...save.badges, 'world-7-assembly-depth-boss'], updatedAt: Date.now() });
  };
  const earnCallStackBadge = () => {
    if (!save || save.badges.includes('world-8-call-stack-boss')) return;
    persist({ ...save, badges: [...save.badges, 'world-8-call-stack-boss'], updatedAt: Date.now() });
  };
  const earnOSBadge = () => {
    if (!save || save.badges.includes('world-9-os-boss')) return;
    persist({ ...save, badges: [...save.badges, 'world-9-os-boss'], updatedAt: Date.now() });
  };
  const earnProcessBadge = () => {
    if (!save || save.badges.includes('world-10-process-boss')) return;
    persist({ ...save, badges: [...save.badges, 'world-10-process-boss'], updatedAt: Date.now() });
  };
  const earnVirtualMemoryBadge = () => {
    if (!save || save.badges.includes('world-11-virtual-memory-boss')) return;
    persist({ ...save, badges: [...save.badges, 'world-11-virtual-memory-boss'], updatedAt: Date.now() });
  };
  const earnSystemDesignBadge = () => {
    if (!save || save.badges.includes('world-12-system-design-boss')) return;
    persist({ ...save, badges: [...save.badges, 'world-12-system-design-boss'], updatedAt: Date.now() });
  };
  const earnLinuxBadge = () => {
    if (!save || save.badges.includes('world-13-linux-boss')) return;
    persist({ ...save, badges: [...save.badges, 'world-13-linux-boss'], updatedAt: Date.now() });
  };
  const earnLinkerBadge = () => {
    if (!save || save.badges.includes('world-14-linkers-boss')) return;
    persist({ ...save, badges: [...save.badges, 'world-14-linkers-boss'], updatedAt: Date.now() });
  };
  const earnLinkerDepthBadge = () => {
    if (!save || save.badges.includes('world-15-linkers-depth-boss')) return;
    persist({ ...save, badges: [...save.badges, 'world-15-linkers-depth-boss'], updatedAt: Date.now() });
  };
  const earnReverseEngineeringBadge = () => {
    if (!save || save.badges.includes('world-16-reverse-engineering-boss')) return;
    persist({ ...save, badges: [...save.badges, 'world-16-reverse-engineering-boss'], updatedAt: Date.now() });
  };
  const earnWindowsBadge = () => {
    if (!save || save.badges.includes('world-17-windows-boss')) return;
    persist({ ...save, badges: [...save.badges, 'world-17-windows-boss'], updatedAt: Date.now() });
  };
  const earnKernelSecurityBadge = () => {
    if (!save || save.badges.includes('world-18-kernel-security-boss')) return;
    persist({ ...save, badges: [...save.badges, 'world-18-kernel-security-boss'], updatedAt: Date.now() });
  };
  const earnFinaleBadge = () => {
    if (!save || save.badges.includes('world-19-finale-boss')) return;
    persist({ ...save, badges: [...save.badges, 'world-19-finale-boss'], updatedAt: Date.now() });
  };
  const setFeedIndex = (index: number, id: string) => {
    if (save) persist({ ...save, feedIndex: index, feedCurrentId: id || null, updatedAt: Date.now() });
  };
  const nextLesson = lesson ? lessonOrder[lessonOrder.findIndex((item) => item.id === lesson.id) + 1] : undefined;
  const dailyCorrect = save?.engagement.daily.correct ?? 0;
  const nextRank = xpUntilNextRank(save?.rewards.xp ?? 0);
  const nearFinishText = dailyCorrect < 3 ? `${3 - dailyCorrect} correct ${3 - dailyCorrect === 1 ? 'answer' : 'answers'} to finish today’s quest` : nextRank ? `${nextRank.remaining} XP to ${nextRank.rank}` : 'You reached Ring Zero';
  const completedWorlds = worlds.filter((world) => world.lessons.length > 0 && world.lessons.every((item) => save?.completedLessonIds.includes(item.id))).length;
  const pet = petStage(completedWorlds);
  const saveCard = (id: string, cardIndex: number) => {
    if (save) persist({ ...save, currentLessonId: id, currentCardIndex: cardIndex, updatedAt: Date.now() });
  };

  if (!save) return <div className="app-shell loading-screen"><span className="boot-mark">R0</span><span className="eyebrow">WAKING UP YOUR SAVE</span></div>;
  if (lesson) return <div className={`app-shell ${save.settings.reducedMotion ? 'reduced-motion' : ''}`}><LessonPlayer lesson={lesson} nextLesson={nextLesson ? { id: nextLesson.id, title: nextLesson.title } : undefined} onNext={() => { if (nextLesson) startLesson(nextLesson.id); }} initialIndex={save.currentLessonId === lesson.id ? save.currentCardIndex : 0} onExit={() => setPlayerId(null)} onComplete={completeLesson} onProgress={saveCard} onInteraction={markFirstTap} onAnswer={answerReward} reducedMotion={save.settings.reducedMotion} /></div>;

  return <div className={`app-shell ${save.settings.reducedMotion ? 'reduced-motion' : ''}`}>
    <header className="topbar">
      <a className="brand" href="#home" aria-label="Ring Zero home"><span className="brand-mark">R<span>0</span></span><span>RING ZERO<small>INSIDE THE MACHINE</small></span></a>
      <div className="header-rewards"><span className="xp-pill">✦ {save.rewards.xp} XP</span>{!save.settings.hideStreaks && <span className="streak"><span className="spark">🔥</span><span>{save.rewards.currentStreak} DAY{save.rewards.currentStreak === 1 ? '' : 'S'}<small>{save.rewards.streakFreezeCount} FREEZE{save.rewards.streakFreezeCount === 1 ? '' : 'S'}</small></span></span>}</div>
    </header>
    <main>
      {tab === 'Path' ? <>
        <section className="hero">
          <div className="eyebrow"><span className="live-dot" /> YOUR LEARNING MAP</div>
          <h1>Understand what’s<br /><span>under the hood.</span></h1>
          <p>Small lessons. Big “oh, that’s how it works” moments.</p>
          <div className="progress-line"><div><span>YOUR PATH</span><b>{save.completedLessonIds.filter((id) => id !== 'welcome').length} / {lessonCount} lessons</b></div><div className="meter"><i style={{ width: `${Math.max(0, save.completedLessonIds.filter((id) => id !== 'welcome').length / lessonCount * 100)}%` }} /></div></div>
          <div className="chip cpu-chip"><Cpu size={15} /> START WITH THE BASICS</div>
        </section>
        <section className="path-section">
          <div className="section-heading"><div><div className="eyebrow">THE MAP</div><h2>Choose a world</h2></div><span className="world-count">{worlds.length} WORLDS</span></div>
          <div className="world-list path-map">{worlds.map((world) => {
            const expanded = openWorld === world.number;
            return <article className={`world-card path-world ${expanded ? 'expanded' : ''}`} key={world.number}>
              <button className="world-head" onClick={() => setOpenWorld(expanded ? null : world.number)} aria-expanded={expanded}>
                <span className="world-index">{String(world.number).padStart(2, '0')}</span>
                <span className="world-meta"><span className="track-label">{world.track}</span><strong>{world.title}</strong><small>{world.number === 0 ? '3 lessons · start here' : `${world.lessons.length} lessons`}</small></span>
                <span className="chevron">{expanded ? '−' : '+'}</span>
              </button>
              {expanded && <ol className="lesson-list path-nodes">{world.number === 0 && <li className="welcome-node"><span className="lesson-node-check"><Check size={14} /></span><span className="lesson-title"><strong>You showed up</strong><small>Your path has started.</small></span><span className="node-done">DONE</span></li>}{world.lessons.map((item) => {
                const ready = available.get(item.id);
                const completed = save.completedLessonIds.includes(item.id);
                return <li className={ready ? `available-lesson ${completed ? 'lesson-completed' : 'lesson-pending'}` : 'lesson-locked'} key={item.id}>
                  <span className={`lesson-id ${completed ? 'lesson-complete' : ''}`}>{completed ? <Check size={13} /> : item.id}</span>
                  {ready ? <button className="lesson-link" onClick={() => startLesson(item.id)}><span className="lesson-title">{ready.title}</span><span className="lesson-state">{completed ? 'REPLAY' : save.currentLessonId === item.id ? 'RESUME' : 'START'} <span>→</span></span></button> : <><span className="lesson-title">{item.title}</span><span className="coming"><LockKeyhole size={12} /> SOON</span></>}
                </li>;
              })}</ol>}
              {world.number === 1 && world.lessons.length > 0 && world.lessons.every((item) => save.completedLessonIds.includes(item.id)) && <BitsBoss earned={save.badges.includes('world-1-bits-boss')} onWin={earnBitsBadge} />}
              {world.number === 2 && world.lessons.length > 0 && world.lessons.every((item) => save.completedLessonIds.includes(item.id)) && <MemoryBoss earned={save.badges.includes('world-2-memory-boss')} onWin={earnMemoryBadge} />}
              {world.number === 3 && world.lessons.length > 0 && world.lessons.every((item) => save.completedLessonIds.includes(item.id)) && <CBoss earned={save.badges.includes('world-3-c-boss')} onWin={earnCBadge} />}
              {world.number === 4 && world.lessons.length > 0 && world.lessons.every((item) => save.completedLessonIds.includes(item.id)) && <CPUBoss earned={save.badges.includes('world-4-cpu-boss')} onWin={earnCPUBadge} />}
              {world.number === 5 && world.lessons.length > 0 && world.lessons.every((item) => save.completedLessonIds.includes(item.id)) && <ArchitectureBoss earned={save.badges.includes('world-5-architecture-boss')} onWin={earnArchitectureBadge} />}
              {world.number === 6 && world.lessons.length > 0 && world.lessons.every((item) => save.completedLessonIds.includes(item.id)) && <AssemblyBoss earned={save.badges.includes('world-6-assembly-boss')} onWin={earnAssemblyBadge} />}
              {world.number === 7 && world.lessons.length > 0 && world.lessons.every((item) => save.completedLessonIds.includes(item.id)) && <AssemblyBoss earned={save.badges.includes('world-7-assembly-depth-boss')} onWin={earnAssemblyDepthBadge} lessons={assemblyDepthLessons} worldNumber={7} title="Operand Overdrive" />}
              {world.number === 8 && world.lessons.length > 0 && world.lessons.every((item) => save.completedLessonIds.includes(item.id)) && <AssemblyBoss earned={save.badges.includes('world-8-call-stack-boss')} onWin={earnCallStackBadge} lessons={callStackBossLessons} worldNumber={8} title="Return Route" />}
              {world.number === 9 && world.lessons.length > 0 && world.lessons.every((item) => save.completedLessonIds.includes(item.id)) && <AssemblyBoss earned={save.badges.includes('world-9-os-boss')} onWin={earnOSBadge} lessons={osBossLessons} worldNumber={9} title="System Switch" />}
              {world.number === 10 && world.lessons.length > 0 && world.lessons.every((item) => save.completedLessonIds.includes(item.id)) && <AssemblyBoss earned={save.badges.includes('world-10-process-boss')} onWin={earnProcessBadge} lessons={processBossLessons} worldNumber={10} title="Process Pilot" />}
              {world.number === 11 && world.lessons.length > 0 && world.lessons.every((item) => save.completedLessonIds.includes(item.id)) && <AssemblyBoss earned={save.badges.includes('world-11-virtual-memory-boss')} onWin={earnVirtualMemoryBadge} lessons={virtualMemoryLessons} worldNumber={11} title="Memory Warden" />}
              {world.number === 12 && world.lessons.length > 0 && world.lessons.every((item) => save.completedLessonIds.includes(item.id)) && <AssemblyBoss earned={save.badges.includes('world-12-system-design-boss')} onWin={earnSystemDesignBadge} lessons={systemDesignBossLessons} worldNumber={12} title="Filekeeper" />}
              {world.number === 13 && world.lessons.length > 0 && world.lessons.every((item) => save.completedLessonIds.includes(item.id)) && <AssemblyBoss earned={save.badges.includes('world-13-linux-boss')} onWin={earnLinuxBadge} lessons={linuxBossLessons} worldNumber={13} title="Linux Pathfinder" />}
              {world.number === 14 && world.lessons.length > 0 && world.lessons.every((item) => save.completedLessonIds.includes(item.id)) && <AssemblyBoss earned={save.badges.includes('world-14-linkers-boss')} onWin={earnLinkerBadge} lessons={linkerBossLessons} worldNumber={14} title="Linker Launch" />}
              {world.number === 15 && world.lessons.length > 0 && world.lessons.every((item) => save.completedLessonIds.includes(item.id)) && <AssemblyBoss earned={save.badges.includes('world-15-linkers-depth-boss')} onWin={earnLinkerDepthBadge} lessons={linkerDepthBossLessons} worldNumber={15} title="Library Relay" />}
              {world.number === 16 && world.lessons.length > 0 && world.lessons.every((item) => save.completedLessonIds.includes(item.id)) && <AssemblyBoss earned={save.badges.includes('world-16-reverse-engineering-boss')} onWin={earnReverseEngineeringBadge} lessons={reverseEngineeringBossLessons} worldNumber={16} title="Evidence Trail" />}
              {world.number === 17 && world.lessons.length > 0 && world.lessons.every((item) => save.completedLessonIds.includes(item.id)) && <AssemblyBoss earned={save.badges.includes('world-17-windows-boss')} onWin={earnWindowsBadge} lessons={windowsBossLessons} worldNumber={17} title="Windows Watchtower" />}
              {world.number === 18 && world.lessons.length > 0 && world.lessons.every((item) => save.completedLessonIds.includes(item.id)) && <AssemblyBoss earned={save.badges.includes('world-18-kernel-security-boss')} onWin={earnKernelSecurityBadge} lessons={kernelSecurityBossLessons} worldNumber={18} title="Kernel Guardian" />}
              {world.number === 19 && world.lessons.length > 0 && world.lessons.every((item) => save.completedLessonIds.includes(item.id)) && <AssemblyBoss earned={save.badges.includes('world-19-finale-boss')} onWin={earnFinaleBadge} lessons={finaleLessons} worldNumber={19} title="Double-click to Exit" />}
            </article>;
          })}</div>
        </section>
      </> : tab === 'Lab' ? <ToolLab /> : tab === 'Feed' && save.firstTapDone ? <Feed entries={feedEntries} index={save.feedIndex} currentId={save.feedCurrentId} savedIds={save.vaultIds} nearFinishText={nearFinishText} hasLessonToFinish={Boolean(save.currentLessonId)} onContinueLesson={() => { if (save.currentLessonId) startLesson(save.currentLessonId); }} onIndex={setFeedIndex} onSave={toggleVault} onAnswer={answerFeed} /> : tab === 'Feed' ? <section className="welcome-screen">
        <div className="welcome-glow"><Cpu size={27} /></div><div className="eyebrow"><span className="live-dot" /> BOOT CAMP · FIRST RUN</div>
        <h1>{save.firstTapDone ? 'Ready for your first big “aha”?' : 'Your computer is a fast, very literal reader.'}</h1>
        <p>{save.firstTapDone ? 'Three small lessons will show you what happens inside the machine.' : 'No setup. No account. Tap once and we’ll look inside the machine together.'}</p>
        <div className="welcome-node"><span><Check size={15} /></span><div><b>You showed up</b><small>Your first path node is already yours.</small></div><strong>✓</strong></div>
        <button className="lesson-primary welcome-cta" onClick={() => startLesson(save.currentLessonId && available.has(save.currentLessonId) ? save.currentLessonId : '0.1')}>{save.firstTapDone && save.currentLessonId ? 'Continue lesson' : 'Start the first lesson'} <span>→</span></button>
        <div className="quick-fact"><span>01 / 03</span><p>First idea: computers follow instructions step by step.</p></div>
      </section> : <MeScreen settings={save.settings} streak={save.rewards.currentStreak} freezes={save.rewards.streakFreezeCount} comebackQuest={save.rewards.comebackQuest} xp={save.rewards.xp} engagement={save.engagement ?? initialEngagement()} pet={pet} reviews={reviews} vault={vaultEntries} flags={save.flags ?? []} onChange={updateSetting} onClaimBonus={claimDailyBonus} onOpenVaultCard={(id) => { setFeedIndex(save.feedIndex, id); setTab('Feed'); }} onExportBackup={downloadProgressBackup} onImportBackup={importProgressBackup} />}
    </main>
    {saveError && <div className="save-error" role="status">{saveError}</div>}
    {rewardNotice && <div className={`reward-toast ${rewardNotice.includes('streak!') ? 'big' : ''}`} role="status" onAnimationEnd={() => setRewardNotice('')}>{rewardNotice}</div>}
    <nav className="bottom-nav" aria-label="Main navigation">{tabs.map(({ label, icon: Icon }) => <button key={label} className={tab === label && !playerId ? 'active' : ''} onClick={() => { setPlayerId(null); setTab(label); }} aria-current={tab === label && !playerId ? 'page' : undefined}><Icon size={21} strokeWidth={tab === label ? 2.5 : 1.8} /><span>{label}</span>{tab === label && !playerId && <i />}</button>)}</nav>
  </div>;
}

function MeScreen({ settings, streak, freezes, comebackQuest, xp, engagement, pet, reviews, vault, flags, onChange, onClaimBonus, onOpenVaultCard, onExportBackup, onImportBackup }: { settings: SaveData['settings']; streak: number; freezes: number; comebackQuest: boolean; xp: number; engagement: ReturnType<typeof initialEngagement>; pet: { name: string; label: string }; reviews: ReviewItem[]; vault: FeedEntry[]; flags: string[]; onChange: (key: 'soundEnabled' | 'reducedMotion' | 'hideStreaks', value: boolean) => void; onClaimBonus: () => void; onOpenVaultCard: (id: string) => void; onExportBackup: () => Promise<void>; onImportBackup: (file: File) => Promise<void> }) {
  const [reminderOpen, setReminderOpen] = useState(false);
  const [showCollection, setShowCollection] = useState(false);
  const backupInput = useRef<HTMLInputElement>(null);
  const [backupStatus, setBackupStatus] = useState('');
  const questComplete = engagement.daily.lessons >= 1 && engagement.daily.correct >= 3 && engagement.daily.xp >= 50;
  const ownedCards = new Set(engagement.collection);
  const chest = engagement.lastChest;
  return <section className="settings-screen">
    <div className="eyebrow">YOUR SPACE</div><h1>Me</h1>
    <div className="pet-panel"><div className={`chip-creature ${engagement.petMood}`} aria-label={`${pet.name} chip pet`}><span>▣</span><i /></div><div><span className="pet-stage">YOUR CHIP PET · {pet.name.toUpperCase()}</span><strong>{engagement.petMood === 'happy' ? 'Nice bit of thinking!' : 'Take your time. You’ve got this.'}</strong><small>Grows as you finish worlds · never gets sick or leaves</small></div></div>
    <div className="rank-row"><span>YOUR RANK</span><strong>{rankForXp(xp)}</strong><b>{xp} XP</b></div>
    <section className="quest-card"><div className="quest-title"><div><span className="eyebrow">TODAY’S QUESTS</span><h2>Three small wins</h2></div><span>{Number(engagement.daily.lessons >= 1) + Number(engagement.daily.correct >= 3) + Number(engagement.daily.xp >= 50)} / 3</span></div><QuestRow label="Finish one lesson" done={engagement.daily.lessons >= 1} /><QuestRow label="Answer 3 questions correctly" done={engagement.daily.correct >= 3} /><QuestRow label="Earn 50 XP" done={engagement.daily.xp >= 50} /><button className="quest-claim" disabled={!questComplete || engagement.daily.bonusClaimed} onClick={onClaimBonus}>{engagement.daily.bonusClaimed ? 'Bonus chest claimed' : questComplete ? 'Claim bonus chest' : 'Bonus chest · finish all three'}</button></section>
    <section className="league-card"><div className="eyebrow">GHOST LEAGUE · JUST YOU</div><h2>This week’s run</h2><p>Your own last week and your personal best. No other people.</p><div className="league-bars"><LeagueBar label="THIS WEEK" value={engagement.weeklyXp} max={Math.max(engagement.weeklyXp, engagement.lastWeekXp, engagement.bestWeekXp, 1)} /><LeagueBar label="LAST WEEK" value={engagement.lastWeekXp} max={Math.max(engagement.weeklyXp, engagement.lastWeekXp, engagement.bestWeekXp, 1)} /><LeagueBar label="BEST WEEK" value={engagement.bestWeekXp} max={Math.max(engagement.weeklyXp, engagement.lastWeekXp, engagement.bestWeekXp, 1)} /></div></section>
    <section className="mastery-card"><div className="eyebrow">DELAYED RECALL</div><h2>World mastery</h2><p>Only spaced review answers count here.</p>{worlds.map((world) => { const items = reviews.filter((item) => Number(item.lessonId.split('.')[0]) === world.number); return <div className="mastery-row" key={world.number}><span>{world.title}</span><div><i style={{ width: `${masteryPercent(items)}%` }} /></div><b>{masteryPercent(items)}%</b></div>; })}</section>
    <section className="chipdex-card"><div className="quest-title"><div><div className="eyebrow">CHIPDEX</div><h2>Machine history</h2></div><span>{ownedCards.size} / 40</span></div>{chest && <div className={`chest-result ${chest.rarity}`}><span>{chest.kind === 'card' ? '✦ CHIPDEX CARD' : chest.kind === 'outfit' ? '✦ PET OUTFIT' : 'CHESTS RESTOCK TOMORROW'}</span><strong>{chest.kind === 'card' ? engagement.collection.includes(chest.id) ? 'New card added!' : 'Card found!' : chest.kind === 'outfit' ? 'Outfit found!' : 'Daily chest limit reached'}</strong><small>{chest.rarity.toUpperCase()}</small></div>}<button className="collection-toggle" onClick={() => setShowCollection((value) => !value)}>{showCollection ? 'Hide collection' : 'View all 40 cards'} <span>{showCollection ? '−' : '+'}</span></button>{showCollection && <div className="chip-collection">{chipdex.map((card) => <article key={card.id} className={`chip-card ${ownedCards.has(card.id) ? card.rarity : 'missing'}`}><span>{ownedCards.has(card.id) ? '✦' : '···'}</span><strong>{ownedCards.has(card.id) ? card.name : 'Unknown chip'}</strong><small>{ownedCards.has(card.id) ? card.world : 'Silhouette · find in a chest'}</small>{ownedCards.has(card.id) && <p>{card.fact}</p>}</article>)}</div>}</section>
    <section className="flag-collection-card"><div className="quest-title"><div><div className="eyebrow">FLAG COLLECTION</div><h2>Kernel security</h2></div><span>{flags.length}</span></div>{flags.length ? <div className="flag-list">{flags.map((flag) => <code key={flag}>{flag}</code>)}</div> : <p>Finish a Kernel Security flag challenge to save your first flag here.</p>}</section>
    <section className="vault-card"><div className="eyebrow">YOUR VAULT</div><h2>Saved from the Feed</h2>{vault.length ? vault.map((entry) => <button key={entry.id} onClick={() => onOpenVaultCard(entry.id)}><Bookmark size={14} />{entry.kind === 'question' ? entry.body : entry.title}</button>) : <p>Save a question or fact in the Feed to keep it here.</p>}</section>
    <div className="settings-card"><SettingToggle title="Sound effects" detail="Short synthesized sounds after your tap." checked={settings.soundEnabled} onChange={(value) => onChange('soundEnabled', value)} /><SettingToggle title="Reduced motion" detail="Use quieter transitions and no shakes." checked={settings.reducedMotion} onChange={(value) => onChange('reducedMotion', value)} /><SettingToggle title="Hide streaks" detail="Keep your learning progress without a streak counter." checked={settings.hideStreaks} onChange={(value) => onChange('hideStreaks', value)} /></div>
    <section className="backup-card"><div className="eyebrow">PROGRESS BACKUP</div><h2>Keep a copy of your learning</h2><p>Includes lessons, settings, rewards, flags, and review schedule.</p><div className="backup-actions"><button onClick={() => { void onExportBackup().then(() => setBackupStatus('Backup downloaded.')).catch((error: unknown) => setBackupStatus(error instanceof Error ? error.message : 'Could not download the backup.')); }}>Export backup</button><button onClick={() => backupInput.current?.click()}>Import backup</button></div><input ref={backupInput} className="backup-file-input" type="file" accept="application/json,.json" aria-label="Choose a Ring Zero progress backup" onChange={async (event) => { const input = event.currentTarget; const file = input.files?.[0]; input.value = ''; if (!file) return; if (!window.confirm('Import this backup and replace the progress saved in this browser?')) { setBackupStatus('Import cancelled.'); return; } try { await onImportBackup(file); setBackupStatus('Backup restored.'); } catch (error) { setBackupStatus(error instanceof Error ? error.message : 'Could not restore this backup.'); } }} />{backupStatus && <p className="backup-status" role="status">{backupStatus}</p>}</section>
    {!settings.hideStreaks && <div className="streak-summary"><span className="spark">🔥</span><div><strong>{streak} day{streak === 1 ? '' : 's'} in a row</strong><small>{freezes} streak freeze{freezes === 1 ? '' : 's'} · earn one every 7 active days · hold up to 2</small></div></div>}
    {comebackQuest && <div className="comeback-card"><strong>A fresh start is ready.</strong><span>Finish one short lesson today to begin a new streak.</span></div>}
    <button className="reminder-link" onClick={() => setReminderOpen((value) => !value)} aria-expanded={reminderOpen}>Set a daily reminder in Apple Reminders <span>{reminderOpen ? '−' : '+'}</span></button>
    {reminderOpen && <div className="reminder-steps"><p>On your iPhone:</p><ol><li>Open <strong>Reminders</strong> and tap <strong>New Reminder</strong>.</li><li>Write “Learn one small computer idea”.</li><li>Tap the date and time, then choose <strong>Repeat → Daily</strong>.</li><li>Tap <strong>Done</strong>. Pick a time that suits you.</li></ol></div>}
  </section>;
}

function SettingToggle({ title, detail, checked, onChange }: { title: string; detail: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <div className="setting-row"><div><strong>{title}</strong><small>{detail}</small></div><button className={`toggle-switch ${checked ? 'checked' : ''}`} role="switch" aria-checked={checked} aria-label={title} onClick={() => onChange(!checked)}><i /></button></div>;
}

function QuestRow({ label, done }: { label: string; done: boolean }) { return <div className={`quest-row ${done ? 'done' : ''}`}><span>{done ? '✓' : '○'}</span><b>{label}</b><small>{done ? 'DONE' : 'IN PROGRESS'}</small></div>; }
function LeagueBar({ label, value, max }: { label: string; value: number; max: number }) { return <div className="league-bar"><span>{label}</span><div><i style={{ width: `${value ? Math.max(5, (value / max) * 100) : 0}%` }} /></div><b>{value} XP</b></div>; }
