import {useEffect, useRef} from 'react';
import {MessageSquare, Pause, Play, Volume2} from 'lucide-react';
import {CHARACTERS, SCENE_BACKDROPS} from '../data/collegeGameData.ts';
import type {CharacterId, DialogueLine} from '../types/game.ts';
import {CharacterPortrait} from './CharacterPortrait.tsx';
import {voiceEngine, type VoiceStateSnapshot} from '../audio/voiceEngine.ts';
import {playUiClick} from '../audio/sfx.ts';

interface DialogueStageProps {
  kicker: string;
  title: string;
  location: string;
  backdrop: 'quad' | 'dorm';
  lines: DialogueLine[];
  autoSpeak: boolean;
  sfxEnabled: boolean;
  voiceState: VoiceStateSnapshot;
  sceneKey: string;
  onTalkToCharacter?: (characterId: CharacterId) => void;
  children?: React.ReactNode;
}

export function DialogueStage({
  kicker,
  title,
  location,
  backdrop,
  lines,
  autoSpeak,
  sfxEnabled,
  voiceState,
  sceneKey,
  onTalkToCharacter,
  children,
}: DialogueStageProps) {
  const sequenceRef = useRef<number>(0);

  // Sequential auto-narration + prefetching when a new scene loads
  useEffect(() => {
    const token = ++sequenceRef.current;

    if (!autoSpeak || lines.length === 0) {
      return () => {
        sequenceRef.current++;
      };
    }

    const playIndex = (idx: number) => {
      if (token !== sequenceRef.current || idx >= lines.length) return;
      const line = lines[idx];
      const textToSpeak = line.spokenText || line.displayText;

      // Prefetch the next beat in the scene
      if (idx + 1 < lines.length) {
        const nextLine = lines[idx + 1];
        voiceEngine.prefetch(
          nextLine.speaker,
          nextLine.spokenText || nextLine.displayText,
          nextLine.emotion
        );
      }

      voiceEngine.speak(line.speaker, textToSpeak, line.emotion, () => {
        if (token === sequenceRef.current) {
          playIndex(idx + 1);
        }
      });
    };

    playIndex(0);

    return () => {
      sequenceRef.current++;
    };
  }, [sceneKey, autoSpeak, lines]);

  const handlePlayAll = () => {
    playUiClick(sfxEnabled);
    const token = ++sequenceRef.current;
    const playIndex = (idx: number) => {
      if (token !== sequenceRef.current || idx >= lines.length) return;
      const line = lines[idx];
      if (idx + 1 < lines.length) {
        const nextLine = lines[idx + 1];
        voiceEngine.prefetch(
          nextLine.speaker,
          nextLine.spokenText || nextLine.displayText,
          nextLine.emotion
        );
      }
      voiceEngine.speak(line.speaker, line.spokenText || line.displayText, line.emotion, () => {
        if (token === sequenceRef.current) {
          playIndex(idx + 1);
        }
      });
    };
    playIndex(0);
  };

  const isAnySceneLineActive = lines.some((line) => {
    const k = voiceEngine.getLineKey(
      line.speaker,
      line.spokenText || line.displayText,
      line.emotion
    );
    return (
      voiceState.lineKey === k &&
      (voiceState.status === 'playing' || voiceState.status === 'loading')
    );
  });

  return (
    <div className="bg-[#151E29] border border-white/10 rounded-2xl overflow-hidden">
      {/* Scene Backdrop Banner */}
      <div className="relative h-44 sm:h-52">
        <img
          src={SCENE_BACKDROPS[backdrop]}
          alt={location}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#151E29] via-[#151E29]/55 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 px-6 pb-4 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-amber-300">
              {kicker} · {location}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F2EB] text-balance">
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              if (isAnySceneLineActive) {
                playUiClick(sfxEnabled);
                sequenceRef.current++;
                voiceEngine.stop();
              } else {
                handlePlayAll();
              }
            }}
            className="px-4 py-2 rounded-xl bg-[#FAF7F0] hover:bg-white text-zinc-950 text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            {isAnySceneLineActive ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                Stop Narration
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                Play Full Scene
              </>
            )}
          </button>
        </div>
      </div>

      {/* Dialogue & Narration Lines */}
      <div className="p-6 space-y-4">
        {lines.map((line, idx) => {
          const isNarrator = line.speaker === 'narrator' || line.speaker === 'player';
          const char = !isNarrator ? CHARACTERS[line.speaker as CharacterId] : null;
          const lineKey = voiceEngine.getLineKey(
            line.speaker,
            line.spokenText || line.displayText,
            line.emotion
          );
          const isThisLoading = voiceState.lineKey === lineKey && voiceState.status === 'loading';
          const isThisPlaying = voiceState.lineKey === lineKey && voiceState.status === 'playing';

          if (isNarrator) {
            return (
              <div
                key={idx}
                className={`rounded-xl px-5 py-4 border transition-colors ${
                  isThisPlaying
                    ? 'bg-[#1D2836] border-amber-400/50'
                    : 'bg-[#0E141B] border-white/10'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <p className="text-sm sm:text-base text-slate-200 leading-relaxed italic">
                    {line.displayText}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      playUiClick(sfxEnabled);
                      sequenceRef.current++;
                      if (isThisPlaying || isThisLoading) {
                        voiceEngine.stop();
                      } else {
                        voiceEngine.speak(
                          line.speaker,
                          line.spokenText || line.displayText,
                          line.emotion
                        );
                      }
                    }}
                    aria-label="Play story narration"
                    className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 inline-flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                    {isThisLoading ? 'Loading...' : isThisPlaying ? 'Playing' : 'Narrate'}
                  </button>
                </div>
              </div>
            );
          }

          return (
            <div
              key={idx}
              className={`rounded-2xl p-5 bg-[#FAF7F0] text-zinc-900 border transition-colors ${
                isThisPlaying ? 'border-amber-500 ring-2 ring-amber-400/40' : 'border-[#E5DEC9]'
              }`}
            >
              <div className="flex items-start gap-4">
                {char && (
                  <CharacterPortrait
                    characterId={char.id}
                    size="md"
                    isSpeaking={isThisPlaying}
                    audioLevel={voiceState.level}
                  />
                )}
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-semibold text-base text-zinc-950">
                        {char?.name}
                      </span>
                      <span className="text-xs text-zinc-500">
                        {char?.role}
                        {line.emotion ? ` · ${line.emotion}` : ''}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {isThisPlaying && (
                        <span
                          className="inline-flex items-end gap-0.5 h-3.5 px-1"
                          aria-hidden="true"
                        >
                          <span className="w-0.5 h-3 bg-emerald-700 voice-bar" />
                          <span
                            className="w-0.5 h-3 bg-emerald-700 voice-bar"
                            style={{animationDelay: '0.15s'}}
                          />
                          <span
                            className="w-0.5 h-3 bg-emerald-700 voice-bar"
                            style={{animationDelay: '0.3s'}}
                          />
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          playUiClick(sfxEnabled);
                          sequenceRef.current++;
                          if (isThisPlaying || isThisLoading) {
                            voiceEngine.stop();
                          } else {
                            voiceEngine.speak(
                              line.speaker,
                              line.spokenText || line.displayText,
                              line.emotion
                            );
                          }
                        }}
                        className="px-3 py-1.5 rounded-lg bg-zinc-900/5 hover:bg-zinc-900/10 text-xs font-medium text-zinc-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-emerald-700" />
                        {isThisLoading ? 'Loading...' : isThisPlaying ? 'Stop' : 'Speak Line'}
                      </button>

                      {char && onTalkToCharacter && (
                        <button
                          type="button"
                          onClick={() => {
                            playUiClick(sfxEnabled);
                            onTalkToCharacter(char.id);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-xs font-medium text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          Chat
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-sm sm:text-base text-zinc-800 leading-relaxed">
                    “{line.displayText}”
                  </p>
                </div>
              </div>
            </div>
          );
        })}

        {voiceState.status === 'error' && voiceState.errorMessage && (
          <div className="rounded-xl bg-red-950/50 border border-red-400/30 px-4 py-3 text-xs text-red-200">
            Voice notice: {voiceState.errorMessage}
          </div>
        )}

        {/* Interactive Action Area (Choices / Continue button) */}
        {children && <div className="pt-2">{children}</div>}
      </div>
    </div>
  );
}
