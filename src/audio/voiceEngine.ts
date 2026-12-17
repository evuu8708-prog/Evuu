import type {SpeakerId} from '../types/game.ts';

export type VoiceStatus = 'idle' | 'loading' | 'playing' | 'error';

export interface VoiceStateSnapshot {
  status: VoiceStatus;
  speaker: SpeakerId | null;
  lineKey: string | null;
  errorMessage: string | null;
  level: number; // 0..1 live audio energy for speaking animation
}

type Listener = (snapshot: VoiceStateSnapshot) => void;

class VoiceEngine {
  private audioCache = new Map<string, string>(); // key -> object URL (wav)
  private inflight = new Map<string, Promise<string>>();
  private currentAudio: HTMLAudioElement | null = null;
  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private sourceNodes = new WeakMap<HTMLAudioElement, MediaElementAudioSourceNode>();
  private rafId: number | null = null;
  private listeners = new Set<Listener>();
  private requestToken = 0;

  private state: VoiceStateSnapshot = {
    status: 'idle',
    speaker: null,
    lineKey: null,
    errorMessage: null,
    level: 0,
  };

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener({...this.state});
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(partial: Partial<VoiceStateSnapshot>) {
    this.state = {...this.state, ...partial};
    for (const listener of this.listeners) {
      listener({...this.state});
    }
  }

  getLineKey(speaker: SpeakerId, text: string, emotion?: string) {
    return `${speaker}::${emotion || 'default'}::${text}`;
  }

  private async fetchAudioUrl(
    speaker: SpeakerId,
    text: string,
    emotion?: string
  ): Promise<string> {
    const key = this.getLineKey(speaker, text, emotion);
    const cached = this.audioCache.get(key);
    if (cached) return cached;

    const existingPromise = this.inflight.get(key);
    if (existingPromise) return existingPromise;

    const promise = (async () => {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          characterId: speaker === 'player' ? 'narrator' : speaker,
          text,
          emotion,
        }),
      });

      const data = (await res.json()) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };

      if (!res.ok || !data.audioBase64) {
        throw new Error(data.error || 'Unable to generate character voice audio.');
      }

      const byteChars = atob(data.audioBase64);
      const byteNumbers = new Uint8Array(byteChars.length);
      for (let i = 0; i < byteChars.length; i++) {
        byteNumbers[i] = byteChars.charCodeAt(i);
      }
      const blob = new Blob([byteNumbers], {type: data.mimeType || 'audio/wav'});
      const url = URL.createObjectURL(blob);
      this.audioCache.set(key, url);
      return url;
    })();

    this.inflight.set(key, promise);
    try {
      return await promise;
    } finally {
      this.inflight.delete(key);
    }
  }

  prefetch(speaker: SpeakerId, text: string, emotion?: string) {
    if (!text.trim()) return;
    this.fetchAudioUrl(speaker, text, emotion).catch(() => {
      // Prefetch errors are silent until user actually attempts playback
    });
  }

  private startLevelMeter(audio: HTMLAudioElement) {
    try {
      if (!this.audioCtx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
        if (!AudioCtx) return;
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }
      if (!this.analyser) {
        this.analyser = this.audioCtx.createAnalyser();
        this.analyser.fftSize = 64;
        this.analyser.connect(this.audioCtx.destination);
      }

      let source = this.sourceNodes.get(audio);
      if (!source) {
        source = this.audioCtx.createMediaElementSource(audio);
        source.connect(this.analyser);
        this.sourceNodes.set(audio, source);
      }

      const data = new Uint8Array(this.analyser.frequencyBinCount);
      const tick = () => {
        if (!this.currentAudio || this.currentAudio !== audio || audio.paused || audio.ended) {
          this.emit({level: 0});
          return;
        }
        this.analyser?.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / (data.length * 255);
        this.emit({level: Math.min(1, avg * 2.4)});
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    } catch {
      // Fallback gracefully if browser restricts Web Audio node attachment
    }
  }

  stop() {
    this.requestToken++;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
    this.emit({status: 'idle', speaker: null, lineKey: null, level: 0});
  }

  async speak(
    speaker: SpeakerId,
    text: string,
    emotion?: string,
    onEnded?: () => void
  ): Promise<void> {
    if (!text.trim()) return;
    const token = ++this.requestToken;
    const lineKey = this.getLineKey(speaker, text, emotion);

    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio = null;
    }
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    this.emit({
      status: 'loading',
      speaker,
      lineKey,
      errorMessage: null,
      level: 0,
    });

    try {
      const url = await this.fetchAudioUrl(speaker, text, emotion);
      if (token !== this.requestToken) return; // superseded by newer line or stop()

      const audio = new Audio(url);
      this.currentAudio = audio;

      audio.onended = () => {
        if (token !== this.requestToken) return;
        this.currentAudio = null;
        this.emit({status: 'idle', speaker: null, lineKey: null, level: 0});
        onEnded?.();
      };

      audio.onerror = () => {
        if (token !== this.requestToken) return;
        this.currentAudio = null;
        this.emit({
          status: 'error',
          speaker,
          lineKey,
          errorMessage: 'Audio playback failed.',
          level: 0,
        });
      };

      this.emit({status: 'playing', speaker, lineKey, errorMessage: null});
      this.startLevelMeter(audio);
      await audio.play();
    } catch (err) {
      if (token !== this.requestToken) return;
      const msg = err instanceof Error ? err.message : 'Unable to play voice line.';
      this.emit({
        status: 'error',
        speaker,
        lineKey,
        errorMessage: msg,
        level: 0,
      });
    }
  }
}

export const voiceEngine = new VoiceEngine();
