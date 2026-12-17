import {useState} from 'react';
import {Play, RotateCcw, Sparkles, Volume2} from 'lucide-react';
import {CHARACTERS, MAJORS, SCENE_BACKDROPS} from '../data/collegeGameData.ts';
import type {
  AccessoryStyle,
  CharacterId,
  HairStyle,
  MajorId,
  OutfitStyle,
  PlayerAppearance,
  PlayerStats,
} from '../types/game.ts';
import {
  HAIR_COLORS,
  OUTFIT_COLORS,
  SKIN_TONES,
  StudentAvatar,
} from './StudentAvatar.tsx';
import {CharacterPortrait} from './CharacterPortrait.tsx';
import {voiceEngine, type VoiceStateSnapshot} from '../audio/voiceEngine.ts';
import {playUiClick} from '../audio/sfx.ts';

interface TitleSetupScreenProps {
  initialName: string;
  initialMajor: MajorId;
  initialAppearance: PlayerAppearance;
  savedWeek: number | null;
  sfxEnabled: boolean;
  voiceState: VoiceStateSnapshot;
  onStartNewGame: (
    name: string,
    major: MajorId,
    appearance: PlayerAppearance,
    startingStats: PlayerStats
  ) => void;
  onResumeSavedGame: () => void;
}

const HAIR_OPTIONS: Array<{id: HairStyle; label: string}> = [
  {id: 'swept', label: 'Swept'},
  {id: 'curly', label: 'Curly'},
  {id: 'bob', label: 'Classic Bob'},
  {id: 'ponytail', label: 'Ponytail'},
  {id: 'buzz', label: 'Short Crop'},
];

const OUTFIT_OPTIONS: Array<{id: OutfitStyle; label: string}> = [
  {id: 'hoodie', label: 'Campus Hoodie'},
  {id: 'cardigan', label: 'Knit Cardigan'},
  {id: 'jacket', label: 'Corduroy Jacket'},
  {id: 'sweater', label: 'Crewneck'},
];

const ACCESSORY_OPTIONS: Array<{id: AccessoryStyle; label: string}> = [
  {id: 'none', label: 'None'},
  {id: 'glasses', label: 'Glasses'},
  {id: 'headphones', label: 'Headphones'},
  {id: 'beanie', label: 'Knit Beanie'},
];

type BonusKey = 'academics' | 'social' | 'energy' | 'creativity';
const MAX_BONUS_POINTS = 6;

export function TitleSetupScreen({
  initialName,
  initialMajor,
  initialAppearance,
  savedWeek,
  sfxEnabled,
  voiceState,
  onStartNewGame,
  onResumeSavedGame,
}: TitleSetupScreenProps) {
  const [name, setName] = useState(initialName);
  const [major, setMajor] = useState<MajorId>(initialMajor);
  const [appearance, setAppearance] = useState<PlayerAppearance>(initialAppearance);
  const [bonusPoints, setBonusPoints] = useState<Record<BonusKey, number>>({
    academics: 2,
    social: 2,
    energy: 1,
    creativity: 1,
  });

  const selectedMajor = MAJORS.find((m) => m.id === major) ?? MAJORS[0];
  const usedPoints =
    bonusPoints.academics + bonusPoints.social + bonusPoints.energy + bonusPoints.creativity;
  const remainingPoints = MAX_BONUS_POINTS - usedPoints;

  const computedStats: PlayerStats = {
    academics: Math.min(100, selectedMajor.startingStats.academics + bonusPoints.academics * 3),
    social: Math.min(100, selectedMajor.startingStats.social + bonusPoints.social * 3),
    energy: Math.min(100, selectedMajor.startingStats.energy + bonusPoints.energy * 3),
    creativity: Math.min(100, selectedMajor.startingStats.creativity + bonusPoints.creativity * 3),
    funds: selectedMajor.startingStats.funds,
  };

  const adjustBonus = (key: BonusKey, delta: number) => {
    playUiClick(sfxEnabled);
    setBonusPoints((prev) => {
      const nextVal = prev[key] + delta;
      if (nextVal < 0 || nextVal > 4) return prev;
      if (delta > 0 && remainingPoints <= 0) return prev;
      return {...prev, [key]: nextVal};
    });
  };

  const handleResetBonuses = () => {
    playUiClick(sfxEnabled);
    setBonusPoints({academics: 2, social: 2, energy: 1, creativity: 1});
  };

  const handleBegin = (e: React.FormEvent) => {
    e.preventDefault();
    playUiClick(sfxEnabled);
    onStartNewGame(name.trim() || 'Jordan', major, appearance, computedStats);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Hero Banner */}
      <section className="relative rounded-2xl overflow-hidden border border-white/15 bg-[#161F2B]">
        <div className="relative h-64 sm:h-72">
          <img
            src={SCENE_BACKDROPS.quad}
            alt="Waverly University autumn brick quad"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E141B] via-[#0E141B]/65 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-medium tracking-wide text-amber-300">
                Waverly University · Fall Semester · Voiced Story Simulation
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#F5F2EB] tracking-tight text-balance">
                Waverly: Campus Chronicles
              </h1>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl">
                Customize your freshman profile, balance studying, social life, and energy across eight autumn weeks, and talk with a fully voiced campus cast.
              </p>
            </div>
            {savedWeek && (
              <button
                type="button"
                onClick={() => {
                  playUiClick(sfxEnabled);
                  onResumeSavedGame();
                }}
                className="px-5 py-3 rounded-xl bg-[#FAF7F0] hover:bg-white text-zinc-950 font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Play className="w-4 h-4" />
                Resume Week {savedWeek}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Character Creator & Stats Allocation */}
      <form onSubmit={handleBegin} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Appearance & Identity */}
        <div className="lg:col-span-7 bg-[#151E29] border border-white/10 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-white/10">
            <StudentAvatar appearance={appearance} size="lg" />
            <div className="flex-1 space-y-3 min-w-0">
              <div>
                <label
                  htmlFor="student-name"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Student Name
                </label>
                <input
                  id="student-name"
                  type="text"
                  maxLength={24}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full bg-[#0E141B] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-[#F5F2EB] focus:outline-none focus:border-amber-400/70"
                />
              </div>
              <p className="text-xs text-slate-400">
                Freshman Resident · Hawthorne Hall 3B · {major}
              </p>
            </div>
          </div>

          {/* Appearance Controls */}
          <div className="space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#F5F2EB]">
              Customize Appearance
            </h2>

            {/* Skin Tone & Hair Color Swatches */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="block text-xs font-medium text-slate-300 mb-2">Skin Tone</span>
                <div className="flex items-center gap-2.5">
                  {SKIN_TONES.map((tone) => (
                    <button
                      key={tone.id}
                      type="button"
                      title={tone.label}
                      aria-label={`Skin tone ${tone.label}`}
                      onClick={() => {
                        playUiClick(sfxEnabled);
                        setAppearance((a) => ({...a, skinTone: tone.hex}));
                      }}
                      className={`w-9 h-9 rounded-full border-2 transition-transform cursor-pointer ${
                        appearance.skinTone === tone.hex
                          ? 'border-amber-400 scale-110'
                          : 'border-white/20 hover:scale-105'
                      }`}
                      style={{backgroundColor: tone.hex}}
                    />
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-300 mb-2">Hair Color</span>
                <div className="flex items-center gap-2.5">
                  {HAIR_COLORS.map((hc) => (
                    <button
                      key={hc.id}
                      type="button"
                      title={hc.label}
                      aria-label={`Hair color ${hc.label}`}
                      onClick={() => {
                        playUiClick(sfxEnabled);
                        setAppearance((a) => ({...a, hairColor: hc.hex}));
                      }}
                      className={`w-9 h-9 rounded-full border-2 transition-transform cursor-pointer ${
                        appearance.hairColor === hc.hex
                          ? 'border-amber-400 scale-110'
                          : 'border-white/20 hover:scale-105'
                      }`}
                      style={{backgroundColor: hc.hex}}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Hair Style */}
            <div>
              <span className="block text-xs font-medium text-slate-300 mb-2">Hairstyle</span>
              <div className="flex flex-wrap gap-2">
                {HAIR_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      playUiClick(sfxEnabled);
                      setAppearance((a) => ({...a, hairStyle: opt.id}));
                    }}
                    className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      appearance.hairStyle === opt.id
                        ? 'bg-emerald-700/40 border-emerald-400/60 text-emerald-100'
                        : 'bg-[#0E141B] border-white/10 text-slate-300 hover:border-white/25'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Outfit Style & Color */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="block text-xs font-medium text-slate-300 mb-2">Campus Outfit</span>
                <div className="grid grid-cols-2 gap-2">
                  {OUTFIT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        playUiClick(sfxEnabled);
                        setAppearance((a) => ({...a, outfitStyle: opt.id}));
                      }}
                      className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer truncate ${
                        appearance.outfitStyle === opt.id
                          ? 'bg-emerald-700/40 border-emerald-400/60 text-emerald-100'
                          : 'bg-[#0E141B] border-white/10 text-slate-300 hover:border-white/25'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-300 mb-2">
                  Outfit Palette & Gear
                </span>
                <div className="flex items-center gap-2.5 mb-2.5">
                  {OUTFIT_COLORS.map((oc) => (
                    <button
                      key={oc.id}
                      type="button"
                      title={oc.label}
                      aria-label={`Outfit color ${oc.label}`}
                      onClick={() => {
                        playUiClick(sfxEnabled);
                        setAppearance((a) => ({...a, outfitColor: oc.hex}));
                      }}
                      className={`w-8 h-8 rounded-lg border-2 transition-transform cursor-pointer ${
                        appearance.outfitColor === oc.hex
                          ? 'border-amber-400 scale-105'
                          : 'border-white/20'
                      }`}
                      style={{backgroundColor: oc.hex}}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ACCESSORY_OPTIONS.map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => {
                        playUiClick(sfxEnabled);
                        setAppearance((a) => ({...a, accessory: acc.id}));
                      }}
                      className={`px-2.5 py-1.5 rounded-md text-xs border transition-colors cursor-pointer whitespace-nowrap ${
                        appearance.accessory === acc.id
                          ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                          : 'bg-[#0E141B] border-white/10 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {acc.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Major & Focus Attributes */}
        <div className="lg:col-span-5 bg-[#151E29] border border-white/10 rounded-2xl p-6 flex flex-col justify-between gap-6">
          <div className="space-y-6">
            {/* Major Picker */}
            <div className="space-y-2.5">
              <h2 className="font-display text-lg font-semibold text-[#F5F2EB]">
                Select Academic Major
              </h2>
              <div className="space-y-2">
                {MAJORS.map((m) => {
                  const active = m.id === major;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        playUiClick(sfxEnabled);
                        setMajor(m.id);
                      }}
                      className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1D2D27] border-emerald-400/60'
                          : 'bg-[#0E141B] border-white/10 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#F5F2EB]">{m.id}</span>
                        <span className="text-xs text-amber-300 font-mono-nums">
                          {m.bonusLabel}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">{m.tagline}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Focus Attribute Allocation */}
            <div className="space-y-3 pt-4 border-t border-white/10">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-[#F5F2EB]">
                    Freshman Focus Attributes
                  </h3>
                  <p className="text-xs text-slate-400">
                    Allocate <span className="font-mono-nums text-amber-300">{remainingPoints}</span> remaining focus points
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetBonuses}
                  className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Balanced
                </button>
              </div>

              {(
                [
                  {key: 'academics', label: 'Studying & Academics', val: computedStats.academics},
                  {key: 'social', label: 'Social Life', val: computedStats.social},
                  {key: 'energy', label: 'Energy Reserves', val: computedStats.energy},
                  {key: 'creativity', label: 'Creative Spark', val: computedStats.creativity},
                ] as const
              ).map((row) => (
                <div
                  key={row.key}
                  className="flex items-center justify-between gap-3 bg-[#0E141B] border border-white/10 rounded-xl px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-200">{row.label}</div>
                    <div className="text-xs text-slate-400 font-mono-nums">
                      Starting: {row.val}/100
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => adjustBonus(row.key, -1)}
                      disabled={bonusPoints[row.key] <= 0}
                      className="w-8 h-8 rounded-lg border border-white/15 text-slate-200 hover:bg-white/10 disabled:opacity-30 cursor-pointer font-semibold"
                      aria-label={`Decrease ${row.label}`}
                    >
                      -
                    </button>
                    <span className="w-5 text-center text-xs font-mono-nums text-amber-300">
                      +{bonusPoints[row.key]}
                    </span>
                    <button
                      type="button"
                      onClick={() => adjustBonus(row.key, 1)}
                      disabled={remainingPoints <= 0 || bonusPoints[row.key] >= 4}
                      className="w-8 h-8 rounded-lg border border-white/15 text-slate-200 hover:bg-white/10 disabled:opacity-30 cursor-pointer font-semibold"
                      aria-label={`Increase ${row.label}`}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-6 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Start Fall Semester
          </button>
        </div>
      </form>

      {/* Voiced Cast Preview */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
              Meet Your Voiced Campus Cast
            </h2>
            <p className="text-sm text-slate-400">
              Every character and story scene features spoken narration and distinct voice acting. Preview a line below.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {(Object.keys(CHARACTERS) as CharacterId[]).map((id) => {
            const char = CHARACTERS[id];
            const sampleKey = voiceEngine.getLineKey(id, char.sampleLine, char.sampleEmotion);
            const isThisActive =
              voiceState.lineKey === sampleKey &&
              (voiceState.status === 'playing' || voiceState.status === 'loading');

            return (
              <div
                key={id}
                className="bg-[#151E29] border border-white/10 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3.5">
                    <CharacterPortrait
                      characterId={id}
                      size="md"
                      isSpeaking={voiceState.status === 'playing' && voiceState.speaker === id}
                      audioLevel={voiceState.level}
                    />
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-semibold text-[#F5F2EB] truncate">
                        {char.name}
                      </h3>
                      <p className="text-xs text-slate-400 truncate">
                        {char.role} · {char.yearOrTitle}
                      </p>
                      <p className="text-xs text-amber-300/90 mt-0.5 truncate">
                        Voice: {char.voiceLabel}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{char.bio}</p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playUiClick(sfxEnabled);
                    if (isThisActive) {
                      voiceEngine.stop();
                    } else {
                      voiceEngine.speak(id, char.sampleLine, char.sampleEmotion);
                    }
                  }}
                  className="w-full py-2.5 px-3 rounded-xl bg-[#0E141B] hover:bg-white/10 border border-white/15 text-xs font-medium text-[#F5F2EB] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                  {isThisActive
                    ? voiceState.status === 'loading'
                      ? 'Loading Voice...'
                      : 'Stop Sample'
                    : 'Hear Voice Sample'}
                </button>
              </div>
            );
          })}
        </div>

        {voiceState.status === 'error' && voiceState.errorMessage && (
          <div className="rounded-xl bg-red-950/50 border border-red-400/30 px-4 py-3 text-xs text-red-200">
            {voiceState.errorMessage}
          </div>
        )}
      </section>
    </div>
  );
}
