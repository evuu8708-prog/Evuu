import {useEffect, useRef, useState} from 'react';
import {Send, Volume2, X} from 'lucide-react';
import {CHARACTERS} from '../data/collegeGameData.ts';
import type {CharacterId, ChatMessage, MajorId} from '../types/game.ts';
import {CharacterPortrait} from './CharacterPortrait.tsx';
import {voiceEngine, type VoiceStateSnapshot} from '../audio/voiceEngine.ts';
import {playUiClick, playWarmChime} from '../audio/sfx.ts';

interface CharacterTalkModalProps {
  characterId: CharacterId;
  playerName: string;
  major: MajorId;
  week: number;
  affinity: number;
  autoSpeak: boolean;
  sfxEnabled: boolean;
  voiceState: VoiceStateSnapshot;
  onClose: () => void;
  onAffinityChange: (characterId: CharacterId, delta: number) => void;
}

const STARTER_PROMPTS: Record<CharacterId, string[]> = {
  leo: [
    'What are you listening to right now?',
    'Think we can survive midterms this semester?',
    'Diner run later tonight?',
  ],
  maya: [
    'How is the autumn campus film coming along?',
    'What made you pick Waverly University?',
    'Any tips for spotting good lighting on the quad?',
  ],
  priya: [
    'What makes a Chronicle story worth printing?',
    'How do you balance honors classes and the newsroom?',
    'Got any campus advice for a freshman?',
  ],
  keller: [
    'What do most freshmen miss in their first seminar?',
    'How should I approach my capstone reflection?',
    'Do you ever miss being a first-year student?',
  ],
};

export function CharacterTalkModal({
  characterId,
  playerName,
  major,
  week,
  affinity,
  autoSpeak,
  sfxEnabled,
  voiceState,
  onClose,
  onAffinityChange,
}: CharacterTalkModalProps) {
  const char = CHARACTERS[characterId];
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'npc',
      text: char.sampleLine,
      spokenText: char.sampleLine,
      mood: char.sampleEmotion,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    listRef.current?.scrollTo({top: listRef.current.scrollHeight, behavior: 'smooth'});
  }, [messages, loading]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    playUiClick(sfxEnabled);
    setError(null);
    const nextHistory: ChatMessage[] = [...messages, {role: 'player', text: trimmed}];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/character-chat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          characterId,
          playerName,
          playerMajor: major,
          week,
          affinity,
          history: nextHistory.slice(-6).map((m) => ({role: m.role, text: m.text})),
          userMessage: trimmed,
        }),
      });

      const data = (await res.json()) as {
        displayText?: string;
        spokenText?: string;
        mood?: string;
        affinityDelta?: number;
        error?: string;
      };

      if (!res.ok || !data.displayText) {
        throw new Error(data.error || 'Could not reach character.');
      }

      const replyMsg: ChatMessage = {
        role: 'npc',
        text: data.displayText,
        spokenText: data.spokenText || data.displayText,
        mood: data.mood || 'warm',
      };
      setMessages((prev) => [...prev, replyMsg]);

      if (data.affinityDelta && data.affinityDelta !== 0) {
        onAffinityChange(characterId, data.affinityDelta);
        if (data.affinityDelta > 0) playWarmChime(sfxEnabled);
      }

      if (autoSpeak) {
        voiceEngine.speak(characterId, replyMsg.spokenText || replyMsg.text, replyMsg.mood);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Talk with ${char.name}`}
    >
      <div className="w-full max-w-2xl bg-[#151D28] border border-white/15 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <CharacterPortrait
              characterId={characterId}
              size="sm"
              isSpeaking={voiceState.status === 'playing' && voiceState.speaker === characterId}
              audioLevel={voiceState.level}
            />
            <div className="min-w-0">
              <h2 className="font-display text-lg font-semibold text-[#F5F2EB] truncate">
                {char.name}
              </h2>
              <p className="text-xs text-slate-400 truncate">
                {char.role} · {char.majorOrDept} · Bond <span className="font-mono-nums text-amber-300">{affinity}/10</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playUiClick(sfxEnabled);
              onClose();
            }}
            className="w-10 h-10 rounded-lg border border-white/10 flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            aria-label="Close conversation"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Conversation Feed */}
        <div ref={listRef} className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg, idx) => {
            const isNpc = msg.role === 'npc';
            const lineKey = voiceEngine.getLineKey(
              characterId,
              msg.spokenText || msg.text,
              msg.mood
            );
            const isThisSpeaking =
              voiceState.lineKey === lineKey &&
              (voiceState.status === 'playing' || voiceState.status === 'loading');

            return (
              <div
                key={idx}
                className={`flex flex-col ${isNpc ? 'items-start' : 'items-end'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    isNpc
                      ? 'bg-[#FAF7F0] text-zinc-900 border border-[#E5DEC9]'
                      : 'bg-[#1D3B32] text-[#F5F2EB] border border-emerald-500/25'
                  }`}
                >
                  <p>{msg.text}</p>
                  {isNpc && (
                    <div className="mt-2 pt-2 border-t border-zinc-200/80 flex items-center justify-between gap-4">
                      <span className="text-xs text-zinc-500">
                        {char.name} · {msg.mood || 'warm'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          playUiClick(sfxEnabled);
                          if (isThisSpeaking) {
                            voiceEngine.stop();
                          } else {
                            voiceEngine.speak(
                              characterId,
                              msg.spokenText || msg.text,
                              msg.mood
                            );
                          }
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800 hover:text-emerald-950 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        {isThisSpeaking
                          ? voiceState.status === 'loading'
                            ? 'Loading voice...'
                            : 'Stop audio'
                          : 'Listen'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="text-xs text-slate-400 italic">
              {char.name} is thinking of a reply...
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-red-950/60 border border-red-400/30 px-4 py-3 text-xs text-red-200">
              {error}
            </div>
          )}
        </div>

        {/* Starter Prompts + Input */}
        <div className="p-4 border-t border-white/10 bg-[#101720] space-y-3">
          <div className="flex flex-wrap gap-2">
            {STARTER_PROMPTS[characterId].map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={loading}
                onClick={() => sendMessage(prompt)}
                className="text-xs px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition-colors cursor-pointer disabled:opacity-50 text-left"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Say something to ${char.name}...`}
              maxLength={240}
              className="flex-1 min-w-0 bg-[#1A2330] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-[#F5F2EB] placeholder:text-slate-500 focus:outline-none focus:border-amber-400/60"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-45 text-zinc-950 text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Send className="w-4 h-4" />
              Speak
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
