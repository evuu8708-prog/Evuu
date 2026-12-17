import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
});

const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
});

interface VoiceProfile {
  speaker: string;
  voice: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
  baseStyle: string;
  personaPrompt: string;
}

const VOICE_PROFILES: Record<string, VoiceProfile> = {
  leo: {
    speaker: 'Leo',
    voice: 'Puck',
    baseStyle:
      'Energetic, warm, playful college freshman roommate with easy confidence and natural youthful cadence',
    personaPrompt:
      'You are Leo Vance, an upbeat, loyal, music-obsessed freshman roommate at Waverly University studying Audio Engineering. You love late-night diner runs, indie playlists, and keeping morale high. Speak casually like a real college friend in 1-3 short, vivid sentences.',
  },
  maya: {
    speaker: 'Maya',
    voice: 'Zephyr',
    baseStyle:
      'Creative, witty, perceptive sophomore filmmaker with warm irony and expressive pacing',
    personaPrompt:
      'You are Maya Lin, a sharp-eyed sophomore Film & Media major at Waverly University carrying a vintage 35mm camera. You are witty, observant, slightly guarded at first, and fiercely encouraging once someone earns your trust. Speak naturally in 1-3 vivid sentences.',
  },
  priya: {
    speaker: 'Priya',
    voice: 'Kore',
    baseStyle:
      'Poised, articulate, warm-hearted college junior and campus newspaper editor with thoughtful clarity',
    personaPrompt:
      'You are Priya Nair, a brilliant junior Honors student and Editor-in-Chief of The Waverly Chronicle. You love espresso, sharp journalism, and mentoring ambitious freshmen. Speak warmly and incisively in 1-3 sentences.',
  },
  keller: {
    speaker: 'Keller',
    voice: 'Charon',
    baseStyle:
      'Charismatic, dryly humorous, encouraging college professor with resonant measured authority',
    personaPrompt:
      'You are Professor Arthur Keller, a celebrated Rhetoric & Modern Culture lecturer at Waverly University. You challenge students with Socratic wit, dry humor, and genuine care for original thinking. Speak in 1-3 crisp, memorable sentences.',
  },
  narrator: {
    speaker: 'Narrator',
    voice: 'Fenrir',
    baseStyle:
      'Warm, cinematic collegiate storyteller with gentle autumn evening intimacy',
    personaPrompt:
      'You are the warm, observant narrator of Waverly: Campus Chronicles.',
  },
};

// Simple in-memory LRU cache for synthesized WAV clips so repeat lines play instantly
const ttsCache = new Map<string, {audioBase64: string; mimeType: string}>();
const MAX_TTS_CACHE = 80;

function setCachedTts(key: string, value: {audioBase64: string; mimeType: string}) {
  if (ttsCache.size >= MAX_TTS_CACHE) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey) ttsCache.delete(oldestKey);
  }
  ttsCache.set(key, value);
}

function getApiErrorStatus(err: unknown): {status: number; message: string} {
  const anyErr = err as {status?: number; code?: number; message?: string};
  const msg = anyErr?.message || 'Unexpected server error';
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || anyErr?.status === 403) {
    return {
      status: 403,
      message: 'Gemini API key is missing or unauthorized. Please check Settings > Secrets.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || anyErr?.status === 429) {
    return {
      status: 429,
      message: 'Voice generation quota is temporarily busy. Try again in a moment.',
    };
  }
  return {status: anyErr?.status && anyErr.status >= 400 ? anyErr.status : 500, message: msg};
}

async function createServer() {
  const app = express();
  app.use(express.json({limit: '1mb'}));

  app.get('/api/health', (_req, res) => {
    res.json({ok: true});
  });

  app.post('/api/tts', async (req, res) => {
    try {
      const {text, characterId = 'narrator', emotion} = req.body as {
        text?: string;
        characterId?: string;
        emotion?: string;
      };

      if (!text || typeof text !== 'string' || !text.trim()) {
        res.status(400).json({error: 'Text is required for speech synthesis.'});
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured. Add it in Settings > Secrets to enable character voice acting.',
        });
        return;
      }

      const trimmedText = text.trim().slice(0, 600);
      const profile = VOICE_PROFILES[characterId] ?? VOICE_PROFILES.narrator;
      const style = emotion ? `${profile.baseStyle}, feeling ${emotion}` : profile.baseStyle;
      const cacheKey = `${characterId}:${emotion || 'default'}:${trimmedText}`;

      const cached = ttsCache.get(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }

      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-tts',
        input: [
          {
            type: 'text',
            text: `${profile.speaker}: ${trimmedText}`,
            annotations: [
              {
                type: 'speech_metadata',
                speaker: profile.speaker,
                style,
              },
            ],
          },
        ],
        response_format: {type: 'audio'},
        generation_config: {
          speech_config: {
            speakers: [
              {
                speaker: profile.speaker,
                voice: profile.voice,
              },
            ],
          },
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({error: 'Voice synthesizer returned empty audio.'});
        return;
      }

      const payload = {
        audioBase64: audio.data,
        mimeType: audio.mime_type || 'audio/wav',
      };
      setCachedTts(cacheKey, payload);
      res.json(payload);
    } catch (err) {
      const {status, message} = getApiErrorStatus(err);
      res.status(status).json({error: message});
    }
  });

  app.post('/api/character-chat', async (req, res) => {
    try {
      const {
        characterId,
        playerName = 'Alex',
        playerMajor = 'Undecided',
        week = 1,
        affinity = 2,
        history = [],
        userMessage,
      } = req.body as {
        characterId?: string;
        playerName?: string;
        playerMajor?: string;
        week?: number;
        affinity?: number;
        history?: Array<{role: 'player' | 'npc'; text: string}>;
        userMessage?: string;
      };

      if (!characterId || !VOICE_PROFILES[characterId] || characterId === 'narrator') {
        res.status(400).json({error: 'Valid characterId is required.'});
        return;
      }
      if (!userMessage || typeof userMessage !== 'string' || !userMessage.trim()) {
        res.status(400).json({error: 'Message is required.'});
        return;
      }
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured. Add it in Settings > Secrets for live character dialogue.',
        });
        return;
      }

      const profile = VOICE_PROFILES[characterId];
      const recentHistory = Array.isArray(history)
        ? history
            .slice(-6)
            .map((m) => `${m.role === 'player' ? playerName : profile.speaker}: ${m.text}`)
            .join('\n')
        : '';

      const prompt = [
        `Context: Week ${week} of Fall Semester at Waverly University.`,
        `Student speaking to you: ${playerName} (Major: ${playerMajor}, current bond level: ${affinity}/10).`,
        recentHistory ? `Recent conversation:\n${recentHistory}` : '',
        `${playerName} just said: "${userMessage.trim().slice(0, 350)}"`,
        `Respond in character as ${profile.speaker}. Keep it conversational, grounded in college life (classes, dining hall coffee, clubs, dorms, deadlines), and natural to speak aloud.`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: prompt,
        system_instruction: `${profile.personaPrompt} You may optionally include one subtle spoken vocal burst like <laugh> or <breath> in spokenText when natural, while keeping displayText completely clean prose without tags.`,
        generation_config: {thinking_level: 'low'},
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              displayText: {
                type: 'string',
                description: 'Clean 1-3 sentence reply shown in the dialogue box.',
              },
              spokenText: {
                type: 'string',
                description:
                  'Same reply formatted for voice acting, optionally with a natural <laugh>, <gasp>, or <breath> cue.',
              },
              mood: {
                type: 'string',
                description: 'One word emotional tone: warm, amused, thoughtful, surprised, or encouraging.',
              },
              affinityDelta: {
                type: 'integer',
                description: 'Relationship change from -1 to +3 depending on how engaging or kind the student was.',
              },
            },
            required: ['displayText', 'spokenText', 'mood', 'affinityDelta'],
          },
        },
      });

      const raw = interaction.output_text?.trim() || '{}';
      const parsed = JSON.parse(raw) as {
        displayText?: string;
        spokenText?: string;
        mood?: string;
        affinityDelta?: number;
      };

      const affinityDelta = Math.max(-1, Math.min(3, Number(parsed.affinityDelta ?? 1)));
      res.json({
        displayText: parsed.displayText || "That's a fair point. Grab a coffee with me after seminar and tell me more.",
        spokenText: parsed.spokenText || parsed.displayText || "That's a fair point.",
        mood: parsed.mood || 'warm',
        affinityDelta,
      });
    } catch (err) {
      const {status, message} = getApiErrorStatus(err);
      res.status(status).json({error: message});
    }
  });

  if (!IS_PROD) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*all', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Waverly server running at http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
