import {useEffect, useMemo, useState} from 'react';
import {
  ArrowRight,
  BatteryCharging,
  BookOpen,
  CheckCircle2,
  Coins,
  MessageSquare,
  RotateCcw,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CHARACTERS,
  STORY_EVENTS,
  WEEKLY_ACTIVITIES,
  computeGpa,
  getSemesterTitle,
} from './data/collegeGameData.ts';
import type {
  AffinityMap,
  CharacterId,
  GameScreen,
  JournalEntry,
  MajorId,
  PlayerAppearance,
  PlayerStats,
  SavedGameState,
  StoryChoice,
  WeekPhase,
  WeeklyActivity,
} from './types/game.ts';
import {
  HAIR_COLORS,
  OUTFIT_COLORS,
  SKIN_TONES,
  StudentAvatar,
} from './components/StudentAvatar.tsx';
import {CharacterPortrait} from './components/CharacterPortrait.tsx';
import {DialogueStage} from './components/DialogueStage.tsx';
import {TitleSetupScreen} from './components/TitleSetupScreen.tsx';
import {CharacterTalkModal} from './components/CharacterTalkModal.tsx';
import {voiceEngine, type VoiceStateSnapshot} from './audio/voiceEngine.ts';
import {playBellTransition, playUiClick, playWarmChime} from './audio/sfx.ts';

const SAVE_STORAGE_KEY = 'waverly_chronicles_save_v1';

const DEFAULT_APPEARANCE: PlayerAppearance = {
  skinTone: SKIN_TONES[1].hex,
  hairStyle: 'swept',
  hairColor: HAIR_COLORS[0].hex,
  outfitStyle: 'jacket',
  outfitColor: OUTFIT_COLORS[0].hex,
  accessory: 'none',
};

const DEFAULT_STATS: PlayerStats = {
  academics: 60,
  social: 54,
  energy: 80,
  creativity: 56,
  funds: 120,
};

const DEFAULT_AFFINITY: AffinityMap = {
  leo: 2,
  maya: 1,
  priya: 1,
  keller: 1,
};

function clampStat(val: number) {
  return Math.max(0, Math.min(100, val));
}

function getEnergyLabel(energy: number) {
  if (energy >= 70) return 'Rested';
  if (energy >= 40) return 'Steady';
  if (energy >= 20) return 'Tired';
  return 'Exhausted';
}

function getAcademicStanding(academics: number) {
  if (academics >= 82) return "Dean's List";
  if (academics >= 65) return 'Honors Track';
  if (academics >= 45) return 'Good Standing';
  return 'Needs Focus';
}

function formatStatDeltaList(changes: Partial<PlayerStats>) {
  const parts: string[] = [];
  if (changes.academics) parts.push(`${changes.academics > 0 ? '+' : ''}${changes.academics} Studying`);
  if (changes.social) parts.push(`${changes.social > 0 ? '+' : ''}${changes.social} Social`);
  if (changes.energy) parts.push(`${changes.energy > 0 ? '+' : ''}${changes.energy} Energy`);
  if (changes.creativity) parts.push(`${changes.creativity > 0 ? '+' : ''}${changes.creativity} Creative`);
  if (changes.funds) parts.push(`${changes.funds > 0 ? '+' : '-'}$${Math.abs(changes.funds)}`);
  return parts.join(' · ');
}

export default function App() {
  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [activeTab, setActiveTab] = useState<'week' | 'cast' | 'journal'>('week');

  const [playerName, setPlayerName] = useState('Jordan');
  const [major, setMajor] = useState<MajorId>('Literature & Journalism');
  const [appearance, setAppearance] = useState<PlayerAppearance>(DEFAULT_APPEARANCE);

  const [week, setWeek] = useState(1);
  const [phase, setPhase] = useState<WeekPhase>('ACTIVITY_PICK');
  const [stats, setStats] = useState<PlayerStats>(DEFAULT_STATS);
  const [affinity, setAffinity] = useState<AffinityMap>(DEFAULT_AFFINITY);
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [activeOutcome, setActiveOutcome] = useState<SavedGameState['activeOutcome']>(null);
  const [activeActivityResult, setActiveActivityResult] =
    useState<SavedGameState['activeActivityResult']>(null);

  const [savedGame, setSavedGame] = useState<SavedGameState | null>(null);
  const [talkTarget, setTalkTarget] = useState<CharacterId | null>(null);

  const [autoSpeak, setAutoSpeak] = useState(true);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [voiceState, setVoiceState] = useState<VoiceStateSnapshot>({
    status: 'idle',
    speaker: null,
    lineKey: null,
    errorMessage: null,
    level: 0,
  });

  useEffect(() => {
    return voiceEngine.subscribe(setVoiceState);
  }, []);

  // Load saved game metadata on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedGameState;
        if (parsed && parsed.week >= 1 && parsed.week <= 8) {
          setSavedGame(parsed);
          setPlayerName(parsed.playerName);
          setMajor(parsed.major);
          setAppearance(parsed.appearance || DEFAULT_APPEARANCE);
        }
      }
    } catch {
      // ignore corrupted save
    }
  }, []);

  // Persist active semester progress
  useEffect(() => {
    if (screen !== 'PLAYING') return;
    const snapshot: SavedGameState = {
      playerName,
      major,
      appearance,
      week,
      phase,
      stats,
      affinity,
      journal,
      activeOutcome,
      activeActivityResult,
    };
    setSavedGame(snapshot);
    try {
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // ignore storage quota
    }
  }, [
    screen,
    playerName,
    major,
    appearance,
    week,
    phase,
    stats,
    affinity,
    journal,
    activeOutcome,
    activeActivityResult,
  ]);

  const currentStoryEvent = useMemo(
    () => STORY_EVENTS.find((e) => e.week === week) ?? STORY_EVENTS[0],
    [week]
  );

  const applyStatChanges = (changes: Partial<PlayerStats>) => {
    setStats((prev) => ({
      academics: clampStat(prev.academics + (changes.academics || 0)),
      social: clampStat(prev.social + (changes.social || 0)),
      energy: clampStat(prev.energy + (changes.energy || 0)),
      creativity: clampStat(prev.creativity + (changes.creativity || 0)),
      funds: Math.max(0, prev.funds + (changes.funds || 0)),
    }));
  };

  const applyAffinityChange = (characterId: CharacterId, delta: number) => {
    setAffinity((prev) => ({
      ...prev,
      [characterId]: Math.max(0, Math.min(10, prev[characterId] + delta)),
    }));
  };

  const handleStartNewGame = (
    name: string,
    selectedMajor: MajorId,
    chosenAppearance: PlayerAppearance,
    startingStats: PlayerStats
  ) => {
    voiceEngine.stop();
    playBellTransition(sfxEnabled);
    setPlayerName(name);
    setMajor(selectedMajor);
    setAppearance(chosenAppearance);
    setStats(startingStats);
    setAffinity({...DEFAULT_AFFINITY});
    setJournal([]);
    setWeek(1);
    setPhase('ACTIVITY_PICK');
    setActiveOutcome(null);
    setActiveActivityResult(null);
    setActiveTab('week');
    setScreen('PLAYING');
  };

  const handleResumeSavedGame = () => {
    if (!savedGame) return;
    voiceEngine.stop();
    playBellTransition(sfxEnabled);
    setPlayerName(savedGame.playerName);
    setMajor(savedGame.major);
    setAppearance(savedGame.appearance || DEFAULT_APPEARANCE);
    setWeek(savedGame.week);
    setPhase(savedGame.phase);
    setStats(savedGame.stats);
    setAffinity(savedGame.affinity);
    setJournal(savedGame.journal || []);
    setActiveOutcome(savedGame.activeOutcome);
    setActiveActivityResult(savedGame.activeActivityResult);
    setActiveTab('week');
    setScreen('PLAYING');
  };

  const handlePickActivity = (activity: WeeklyActivity) => {
    voiceEngine.stop();
    playWarmChime(sfxEnabled);
    applyStatChanges(activity.statChanges);
    if (activity.affinityGain > 0) {
      applyAffinityChange(activity.characterId, activity.affinityGain);
    }
    setActiveActivityResult({
      activityTitle: activity.title,
      lines: activity.vignetteLines,
      statChanges: activity.statChanges,
      characterId: activity.characterId,
      affinityGain: activity.affinityGain,
    });
    setPhase('ACTIVITY_RESULT');
  };

  const handleProceedToStoryEvent = () => {
    voiceEngine.stop();
    playUiClick(sfxEnabled);
    setActiveActivityResult(null);
    setPhase('STORY_EVENT');
  };

  const handlePickStoryChoice = (choice: StoryChoice) => {
    voiceEngine.stop();
    playWarmChime(sfxEnabled);
    applyStatChanges(choice.statChanges);
    if (choice.affinityChanges) {
      for (const [cid, delta] of Object.entries(choice.affinityChanges)) {
        if (delta) applyAffinityChange(cid as CharacterId, delta);
      }
    }
    setJournal((prev) => [
      ...prev,
      {week, title: currentStoryEvent.title, summary: choice.journalSummary},
    ]);
    setActiveOutcome({
      choiceLabel: choice.label,
      lines: choice.outcomeLines,
      statChanges: choice.statChanges,
      affinityChanges: choice.affinityChanges,
    });
    setPhase('CHOICE_OUTCOME');
  };

  const handleAdvanceWeek = () => {
    voiceEngine.stop();
    playBellTransition(sfxEnabled);
    setActiveOutcome(null);
    if (week >= 8) {
      localStorage.removeItem(SAVE_STORAGE_KEY);
      setSavedGame(null);
      setScreen('GAME_OVER');
    } else {
      setWeek((w) => w + 1);
      setPhase('ACTIVITY_PICK');
    }
  };

  const closestCompanion = useMemo(() => {
    const entries = Object.entries(affinity) as Array<[CharacterId, number]>;
    entries.sort((a, b) => b[1] - a[1]);
    return entries[0][0];
  }, [affinity]);

  return (
    <div className="min-h-screen flex flex-col bg-[#0E141B] text-[#F5F2EB]">
      {/* Top Bar Contract: [Brand wordmark] — [Nav links] — [1 Primary Action] */}
      <header className="border-b border-white/10 bg-[#0E141B]/95 sticky top-0 z-30 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => {
              voiceEngine.stop();
              playUiClick(sfxEnabled);
              setScreen('TITLE_MENU');
            }}
            className="font-display text-xl font-semibold tracking-tight text-[#F5F2EB] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Waverly
          </button>

          {screen === 'PLAYING' ? (
            <nav className="flex items-center gap-5 sm:gap-7 text-sm font-medium">
              <button
                type="button"
                onClick={() => {
                  playUiClick(sfxEnabled);
                  setActiveTab('week');
                }}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'week'
                    ? 'border-amber-400 text-[#F5F2EB]'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                Campus Week
              </button>
              <button
                type="button"
                onClick={() => {
                  playUiClick(sfxEnabled);
                  setActiveTab('cast');
                }}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'cast'
                    ? 'border-amber-400 text-[#F5F2EB]'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                Campus Cast
              </button>
              <button
                type="button"
                onClick={() => {
                  playUiClick(sfxEnabled);
                  setActiveTab('journal');
                }}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'journal'
                    ? 'border-amber-400 text-[#F5F2EB]'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                Journal ({journal.length})
              </button>
            </nav>
          ) : (
            <nav className="hidden sm:flex items-center gap-6 text-sm text-slate-400">
              <span className="whitespace-nowrap shrink-0">Fall Term · 8 Weeks</span>
              <span className="whitespace-nowrap shrink-0">Voiced Story & Cast</span>
            </nav>
          )}

          <div className="flex items-center gap-3 shrink-0">
            {screen === 'PLAYING' ? (
              <button
                type="button"
                onClick={() => {
                  playUiClick(sfxEnabled);
                  const next = !autoSpeak;
                  setAutoSpeak(next);
                  if (!next) voiceEngine.stop();
                }}
                className="px-3.5 py-2 rounded-lg bg-[#18222F] hover:bg-[#223042] border border-white/15 text-xs font-medium text-[#F5F2EB] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {autoSpeak ? (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                    Auto-Voice On
                  </>
                ) : (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                    Auto-Voice Off
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playUiClick(sfxEnabled);
                  setSfxEnabled((v) => !v);
                }}
                className="px-3.5 py-2 rounded-lg bg-[#18222F] hover:bg-[#223042] border border-white/15 text-xs font-medium text-[#F5F2EB] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {sfxEnabled ? 'Sound FX On' : 'Sound FX Off'}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {screen === 'TITLE_MENU' && (
          <TitleSetupScreen
            initialName={playerName}
            initialMajor={major}
            initialAppearance={appearance}
            savedWeek={savedGame ? savedGame.week : null}
            sfxEnabled={sfxEnabled}
            voiceState={voiceState}
            onStartNewGame={handleStartNewGame}
            onResumeSavedGame={handleResumeSavedGame}
          />
        )}

        {screen === 'PLAYING' && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
            {/* Student Status & Attribute Bar */}
            <section className="bg-[#151E29] border border-white/10 rounded-2xl p-4 sm:p-5">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                {/* Student Identity */}
                <div className="flex items-center gap-3.5 min-w-0">
                  <StudentAvatar appearance={appearance} size="sm" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-semibold text-base text-[#F5F2EB] truncate">
                        {playerName}
                      </span>
                      <span className="text-xs text-amber-300 font-mono-nums whitespace-nowrap">
                        Week {week}/8
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 truncate">
                      {major} · GPA{' '}
                      <span className="font-mono-nums text-slate-200">
                        {computeGpa(stats.academics)}
                      </span>{' '}
                      · {getAcademicStanding(stats.academics)}
                    </p>
                  </div>
                </div>

                {/* 5 Core Attributes (No hue-only state; tabular numerals) */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 flex-1 lg:max-w-3xl">
                  <div className="bg-[#0E141B] border border-white/10 rounded-xl px-3 py-2">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>Studying</span>
                      <BookOpen className="w-3.5 h-3.5 text-sky-400" />
                    </div>
                    <div className="mt-1 text-sm font-semibold font-mono-nums text-[#F5F2EB]">
                      {stats.academics}/100
                    </div>
                  </div>

                  <div className="bg-[#0E141B] border border-white/10 rounded-xl px-3 py-2">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>Social Life</span>
                      <Users className="w-3.5 h-3.5 text-emerald-400" />
                    </div>
                    <div className="mt-1 text-sm font-semibold font-mono-nums text-[#F5F2EB]">
                      {stats.social}/100
                    </div>
                  </div>

                  <div className="bg-[#0E141B] border border-white/10 rounded-xl px-3 py-2">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>Energy</span>
                      <BatteryCharging className="w-3.5 h-3.5 text-amber-400" />
                    </div>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="text-sm font-semibold font-mono-nums text-[#F5F2EB]">
                        {stats.energy}/100
                      </span>
                      <span className="text-xs text-slate-400 truncate">
                        {getEnergyLabel(stats.energy)}
                      </span>
                    </div>
                  </div>

                  <div className="bg-[#0E141B] border border-white/10 rounded-xl px-3 py-2">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>Creative</span>
                      <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                    </div>
                    <div className="mt-1 text-sm font-semibold font-mono-nums text-[#F5F2EB]">
                      {stats.creativity}/100
                    </div>
                  </div>

                  <div className="bg-[#0E141B] border border-white/10 rounded-xl px-3 py-2 col-span-2 sm:col-span-1">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>Funds</span>
                      <Coins className="w-3.5 h-3.5 text-amber-300" />
                    </div>
                    <div className="mt-1 text-sm font-semibold font-mono-nums text-[#F5F2EB]">
                      ${stats.funds}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Tab 1: Active Week Gameplay */}
            {activeTab === 'week' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Main Stage */}
                <div className="lg:col-span-8 space-y-5">
                  {phase === 'ACTIVITY_PICK' && (
                    <div className="bg-[#151E29] border border-white/10 rounded-2xl p-6 space-y-5">
                      <div className="space-y-1.5">
                        <p className="text-xs font-medium text-amber-300">
                          Week {week} of 8 · Weekday Schedule
                        </p>
                        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F2EB]">
                          How will you spend this week on campus?
                        </h1>
                        <p className="text-sm text-slate-400">
                          Pick one focus block before this week’s main campus event unfolds. Watch your energy if you plan an ambitious evening.
                        </p>
                      </div>

                      <div className="space-y-3">
                        {WEEKLY_ACTIVITIES.map((act) => {
                          const char = CHARACTERS[act.characterId];
                          const energyCost = act.statChanges.energy ?? 0;
                          const fundsCost = act.statChanges.funds ?? 0;
                          const cantAfford = fundsCost < 0 && stats.funds < Math.abs(fundsCost);
                          const tooExhausted = energyCost < -10 && stats.energy < 14;
                          const disabled = cantAfford || tooExhausted;

                          return (
                            <button
                              key={act.id}
                              type="button"
                              disabled={disabled}
                              onClick={() => handlePickActivity(act)}
                              className="w-full text-left p-4 rounded-xl bg-[#0E141B] hover:bg-[#192330] border border-white/10 hover:border-amber-400/50 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                            >
                              <div className="flex items-start gap-3.5 min-w-0">
                                <CharacterPortrait characterId={act.characterId} size="sm" />
                                <div className="space-y-1 min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-semibold text-sm text-[#F5F2EB]">
                                      {act.title}
                                    </span>
                                    <span className="text-xs text-slate-400">
                                      · {act.location}
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-400 leading-relaxed">
                                    {act.description}
                                  </p>
                                  <p className="text-xs text-emerald-300 font-mono-nums">
                                    {formatStatDeltaList(act.statChanges)}
                                    {act.affinityGain > 0
                                      ? ` · +${act.affinityGain} ${char.name.split(' ')[0]} Bond`
                                      : ''}
                                  </p>
                                  {disabled && (
                                    <p className="text-xs text-amber-300">
                                      {cantAfford
                                        ? 'Not enough campus funds — take a Café Shift to earn $35.'
                                        : 'Too exhausted — take a Dorm Reset first.'}
                                    </p>
                                  )}
                                </div>
                              </div>

                              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 hidden sm:block" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {phase === 'ACTIVITY_RESULT' && activeActivityResult && (
                    <DialogueStage
                      kicker={`Week ${week} · Weekday Focus`}
                      title={activeActivityResult.activityTitle}
                      location="Waverly University"
                      backdrop="dorm"
                      lines={activeActivityResult.lines}
                      autoSpeak={autoSpeak}
                      sfxEnabled={sfxEnabled}
                      voiceState={voiceState}
                      sceneKey={`w${week}-act-${activeActivityResult.activityTitle}`}
                      onTalkToCharacter={(cid) => setTalkTarget(cid)}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-white/10">
                        <p className="text-xs text-emerald-300 font-mono-nums">
                          {formatStatDeltaList(activeActivityResult.statChanges)}
                          {activeActivityResult.affinityGain > 0
                            ? ` · +${activeActivityResult.affinityGain} Bond`
                            : ''}
                        </p>
                        <button
                          type="button"
                          onClick={handleProceedToStoryEvent}
                          className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                        >
                          Continue to Week {week} Story
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </DialogueStage>
                  )}

                  {phase === 'STORY_EVENT' && (
                    <DialogueStage
                      kicker={`Week ${week} Story Event`}
                      title={currentStoryEvent.title}
                      location={currentStoryEvent.location}
                      backdrop={currentStoryEvent.backdrop}
                      lines={currentStoryEvent.openingLines}
                      autoSpeak={autoSpeak}
                      sfxEnabled={sfxEnabled}
                      voiceState={voiceState}
                      sceneKey={`w${week}-story`}
                      onTalkToCharacter={(cid) => setTalkTarget(cid)}
                    >
                      <div className="space-y-2.5 pt-3 border-t border-white/10">
                        <p className="text-xs font-medium text-slate-300">
                          Choose how {playerName} responds:
                        </p>
                        {currentStoryEvent.choices.map((choice) => {
                          const needsEnergy =
                            choice.requiresEnergy !== undefined &&
                            stats.energy < choice.requiresEnergy;
                          const fundsCost = choice.statChanges.funds ?? 0;
                          const needsFunds = fundsCost < 0 && stats.funds < Math.abs(fundsCost);
                          const blocked = needsEnergy || needsFunds;

                          return (
                            <button
                              key={choice.id}
                              type="button"
                              disabled={blocked}
                              onClick={() => handlePickStoryChoice(choice)}
                              className="w-full text-left p-4 rounded-xl bg-[#0E141B] hover:bg-[#192330] border border-white/15 hover:border-amber-400/60 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed flex items-center justify-between gap-4"
                            >
                              <div className="space-y-1">
                                <div className="text-sm font-semibold text-[#F5F2EB]">
                                  {choice.label}
                                </div>
                                <div className="text-xs text-amber-300/90 font-mono-nums">
                                  {choice.hint}
                                  {needsEnergy
                                    ? ` · Requires ${choice.requiresEnergy} Energy`
                                    : ''}
                                  {needsFunds ? ' · Insufficient funds' : ''}
                                </div>
                              </div>
                              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                            </button>
                          );
                        })}
                      </div>
                    </DialogueStage>
                  )}

                  {phase === 'CHOICE_OUTCOME' && activeOutcome && (
                    <DialogueStage
                      kicker={`Week ${week} Outcome`}
                      title={currentStoryEvent.title}
                      location={currentStoryEvent.location}
                      backdrop={currentStoryEvent.backdrop}
                      lines={activeOutcome.lines}
                      autoSpeak={autoSpeak}
                      sfxEnabled={sfxEnabled}
                      voiceState={voiceState}
                      sceneKey={`w${week}-outcome-${activeOutcome.choiceLabel}`}
                      onTalkToCharacter={(cid) => setTalkTarget(cid)}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-white/10">
                        <div className="space-y-1">
                          <p className="text-xs text-slate-400">
                            Decision: {activeOutcome.choiceLabel}
                          </p>
                          <p className="text-xs text-emerald-300 font-mono-nums">
                            {formatStatDeltaList(activeOutcome.statChanges)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleAdvanceWeek}
                          className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                        >
                          {week >= 8 ? 'Finish Fall Semester' : `Advance to Week ${week + 1}`}
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </DialogueStage>
                  )}
                </div>

                {/* Right Sidebar: Campus Circle (Direct Voice Chat Anytime) */}
                <aside className="lg:col-span-4 space-y-4">
                  <div className="bg-[#151E29] border border-white/10 rounded-2xl p-5 space-y-4">
                    <div>
                      <h2 className="font-display text-lg font-semibold text-[#F5F2EB]">
                        Campus Circle
                      </h2>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Speak directly with anyone on campus to build trust and hear their thoughts.
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      {(Object.keys(CHARACTERS) as CharacterId[]).map((cid) => {
                        const char = CHARACTERS[cid];
                        const bond = affinity[cid];
                        return (
                          <div
                            key={cid}
                            className="p-3 rounded-xl bg-[#0E141B] border border-white/10 flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <CharacterPortrait
                                characterId={cid}
                                size="sm"
                                isSpeaking={
                                  voiceState.status === 'playing' && voiceState.speaker === cid
                                }
                                audioLevel={voiceState.level}
                              />
                              <div className="min-w-0">
                                <div className="text-sm font-semibold text-[#F5F2EB] truncate">
                                  {char.name}
                                </div>
                                <div className="text-xs text-slate-400 truncate">
                                  {char.role} · Bond{' '}
                                  <span className="font-mono-nums text-amber-300">{bond}/10</span>
                                </div>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                playUiClick(sfxEnabled);
                                setTalkTarget(cid);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#1D2D27] hover:bg-emerald-800 border border-emerald-500/30 text-xs font-medium text-emerald-100 inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              Talk
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Quick Audio & Semester Controls */}
                  <div className="bg-[#151E29] border border-white/10 rounded-2xl p-5 space-y-3">
                    <h3 className="text-sm font-semibold text-[#F5F2EB]">Audio & Progress</h3>
                    <div className="flex items-center justify-between text-xs text-slate-300">
                      <span>Sound Effects</span>
                      <button
                        type="button"
                        onClick={() => setSfxEnabled((v) => !v)}
                        className="px-3 py-1.5 rounded-lg bg-[#0E141B] border border-white/15 hover:border-white/30 cursor-pointer"
                      >
                        {sfxEnabled ? 'Enabled' : 'Muted'}
                      </button>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-300 pt-2 border-t border-white/10">
                      <span>Restart Semester</span>
                      <button
                        type="button"
                        onClick={() => {
                          voiceEngine.stop();
                          playUiClick(sfxEnabled);
                          setScreen('TITLE_MENU');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#0E141B] border border-white/15 hover:border-white/30 text-slate-300 hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Character Setup
                      </button>
                    </div>
                  </div>
                </aside>
              </div>
            )}

            {/* Tab 2: Full Campus Cast */}
            {activeTab === 'cast' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {(Object.keys(CHARACTERS) as CharacterId[]).map((cid) => {
                  const char = CHARACTERS[cid];
                  const bond = affinity[cid];
                  return (
                    <div
                      key={cid}
                      className="bg-[#151E29] border border-white/10 rounded-2xl p-6 flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-start gap-4">
                        <CharacterPortrait
                          characterId={cid}
                          size="lg"
                          isSpeaking={voiceState.status === 'playing' && voiceState.speaker === cid}
                          audioLevel={voiceState.level}
                        />
                        <div className="space-y-1.5 min-w-0">
                          <h2 className="font-display text-xl font-semibold text-[#F5F2EB]">
                            {char.name}
                          </h2>
                          <p className="text-xs text-amber-300">
                            {char.role} · {char.yearOrTitle} · {char.majorOrDept}
                          </p>
                          <p className="text-xs text-slate-400">
                            Voice Style: {char.voiceLabel} · Bond{' '}
                            <span className="font-mono-nums text-white">{bond}/10</span>
                          </p>
                          <p className="text-sm text-slate-300 leading-relaxed pt-1">{char.bio}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 pt-3 border-t border-white/10">
                        <button
                          type="button"
                          onClick={() => {
                            playUiClick(sfxEnabled);
                            voiceEngine.speak(cid, char.sampleLine, char.sampleEmotion);
                          }}
                          className="px-4 py-2 rounded-xl bg-[#0E141B] hover:bg-white/10 border border-white/15 text-xs font-medium text-[#F5F2EB] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                        >
                          <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                          Play Signature Line
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            playUiClick(sfxEnabled);
                            setTalkTarget(cid);
                          }}
                          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          Talk Directly
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Tab 3: Semester Journal */}
            {activeTab === 'journal' && (
              <div className="bg-[#151E29] border border-white/10 rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
                  {playerName}’s Semester Journal
                </h2>
                {journal.length === 0 ? (
                  <p className="text-sm text-slate-400">
                    Your semester chronicle will fill up as you resolve each week’s campus story events.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {journal.map((entry, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-[#0E141B] border border-white/10 flex items-start gap-3.5"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                        <div className="space-y-1">
                          <div className="text-xs font-medium text-amber-300">
                            Week {entry.week} · {entry.title}
                          </div>
                          <p className="text-sm text-slate-200">{entry.summary}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Semester Epilogue / Finale */}
        {screen === 'GAME_OVER' && (
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
            {(() => {
              const titleInfo = getSemesterTitle(stats);
              const companion = CHARACTERS[closestCompanion];
              const closingQuote = `You made Waverly feel like home this semester, ${playerName}. Same coffee table in January—do not be late.`;

              return (
                <div className="bg-[#151E29] border border-white/15 rounded-2xl overflow-hidden">
                  <div className="p-6 sm:p-8 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-white/10">
                      <StudentAvatar appearance={appearance} size="lg" />
                      <div className="space-y-2">
                        <p className="text-xs font-medium text-amber-300">
                          Fall Semester Complete · {major}
                        </p>
                        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F2EB]">
                          {titleInfo.title}
                        </h1>
                        <p className="text-sm text-slate-300 max-w-xl">{titleInfo.subtitle}</p>
                      </div>
                    </div>

                    {/* Final Metrics */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="bg-[#0E141B] border border-white/10 rounded-xl p-4">
                        <div className="text-xs text-slate-400">Final GPA</div>
                        <div className="text-2xl font-semibold font-mono-nums text-amber-300 mt-1">
                          {computeGpa(stats.academics)}
                        </div>
                      </div>
                      <div className="bg-[#0E141B] border border-white/10 rounded-xl p-4">
                        <div className="text-xs text-slate-400">Social Life</div>
                        <div className="text-2xl font-semibold font-mono-nums text-[#F5F2EB] mt-1">
                          {stats.social}/100
                        </div>
                      </div>
                      <div className="bg-[#0E141B] border border-white/10 rounded-xl p-4">
                        <div className="text-xs text-slate-400">Creative Spark</div>
                        <div className="text-2xl font-semibold font-mono-nums text-[#F5F2EB] mt-1">
                          {stats.creativity}/100
                        </div>
                      </div>
                      <div className="bg-[#0E141B] border border-white/10 rounded-xl p-4">
                        <div className="text-xs text-slate-400">Energy Left</div>
                        <div className="text-2xl font-semibold font-mono-nums text-[#F5F2EB] mt-1">
                          {stats.energy}/100
                        </div>
                      </div>
                    </div>

                    {/* Closest Companion Parting Voice Line */}
                    <div className="rounded-2xl p-5 bg-[#FAF7F0] text-zinc-900 border border-[#E5DEC9] flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      <CharacterPortrait
                        characterId={closestCompanion}
                        size="md"
                        isSpeaking={
                          voiceState.status === 'playing' &&
                          voiceState.speaker === closestCompanion
                        }
                        audioLevel={voiceState.level}
                      />
                      <div className="flex-1 space-y-1.5">
                        <div className="text-xs font-medium text-zinc-500">
                          Closest Campus Bond · {companion.name} ({affinity[closestCompanion]}/10)
                        </div>
                        <p className="text-sm sm:text-base font-medium text-zinc-900">
                          “{closingQuote}”
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          playUiClick(sfxEnabled);
                          voiceEngine.speak(closestCompanion, closingQuote, 'warm and affectionate');
                        }}
                        className="px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        Hear Parting Note
                      </button>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                      <p className="text-xs text-slate-400">
                        {journal.length} campus memories recorded in your journal.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          voiceEngine.stop();
                          playUiClick(sfxEnabled);
                          setScreen('TITLE_MENU');
                        }}
                        className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Play Again
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </main>

      {/* Live Voiced Character Conversation Modal */}
      {talkTarget && (
        <CharacterTalkModal
          characterId={talkTarget}
          playerName={playerName}
          major={major}
          week={week}
          affinity={affinity[talkTarget]}
          autoSpeak={autoSpeak}
          sfxEnabled={sfxEnabled}
          voiceState={voiceState}
          onClose={() => setTalkTarget(null)}
          onAffinityChange={applyAffinityChange}
        />
      )}
    </div>
  );
}
