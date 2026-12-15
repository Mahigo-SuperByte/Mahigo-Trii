import { Injectable } from '@angular/core';
import { OstTrackId, TriiVoiceSettings } from '../core/trii-types';

interface FormantPair {
  f1: number;
  f2: number;
  f3: number;
}

const VOWEL_FORMANTS: Record<string, FormantPair> = {
  a: { f1: 730, f2: 1180, f3: 2550 },
  e: { f1: 530, f2: 1840, f3: 2480 },
  i: { f1: 310, f2: 2290, f3: 3010 },
  o: { f1: 490, f2: 880, f3: 2420 },
  u: { f1: 340, f2: 920, f3: 2250 },
};

const FABLE_BREEZE_MELODY = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46, 523.25, 659.25, 783.99, 987.77, 880, 783.99, 659.25, 587.33];
const FABLE_BREEZE_BASS = [130.81, 130.81, 164.81, 164.81, 146.83, 146.83, 196.0, 174.61, 130.81, 130.81, 164.81, 164.81, 174.61, 196.0, 130.81, 130.81];

const PLAZA_WALTZ_MELODY = [392.0, 493.88, 587.33, 659.25, 587.33, 493.88, 440.0, 523.25, 659.25, 587.33, 493.88, 392.0];
const PLAZA_WALTZ_BASS = [196.0, 293.66, 293.66, 164.81, 246.94, 246.94, 174.61, 261.63, 261.63, 196.0, 246.94, 196.0];

const STUDIO_GROOVE_MELODY = [440.0, 523.25, 659.25, 587.33, 523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 523.25, 440.0];
const STUDIO_GROOVE_BASS = [110.0, 110.0, 146.83, 146.83, 130.81, 130.81, 196.0, 164.81, 146.83, 146.83, 196.0, 196.0, 164.81, 164.81, 110.0, 130.81];

@Injectable({ providedIn: 'root' })
export class TriiAudio {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private lastTickTime = 0;

  private ostTrack: OstTrackId = 'off';
  private ostVolume = 0.28;
  private ostInterval: ReturnType<typeof setInterval> | null = null;
  private ostStep = 0;
  private activeSpeechGain: GainNode | null = null;
  private activeSpeechSources: AudioScheduledSourceNode[] = [];

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.stopOstLoop();
    } else if (this.ostTrack !== 'off') {
      this.startOstLoop();
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  setOstTrack(track: OstTrackId): void {
    this.ostTrack = track;
    this.ostStep = 0;
    this.stopOstLoop();
    if (track !== 'off' && this.enabled) {
      this.getContext();
      this.startOstLoop();
    }
  }

  setOstVolume(volume: number): void {
    this.ostVolume = Math.max(0, Math.min(1, volume));
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private startOstLoop(): void {
    if (typeof window === 'undefined' || this.ostInterval) return;
    const tempoMs =
      this.ostTrack === 'plaza-waltz' ? 310 : this.ostTrack === 'studio-groove' ? 235 : 275;

    this.playOstStep();
    this.ostInterval = setInterval(() => {
      this.playOstStep();
    }, tempoMs);
  }

  private stopOstLoop(): void {
    if (this.ostInterval) {
      clearInterval(this.ostInterval);
      this.ostInterval = null;
    }
  }

  private playOstStep(): void {
    const ctx = this.getContext();
    if (!ctx || this.ostTrack === 'off' || this.ostVolume <= 0.01) return;

    const now = ctx.currentTime;
    const vol = this.ostVolume * 0.14;

    let leadFreq = 523.25;
    let bassFreq = 130.81;

    if (this.ostTrack === 'fable-breeze') {
      const idx = this.ostStep % FABLE_BREEZE_MELODY.length;
      leadFreq = FABLE_BREEZE_MELODY[idx];
      bassFreq = FABLE_BREEZE_BASS[idx];
    } else if (this.ostTrack === 'plaza-waltz') {
      const idx = this.ostStep % PLAZA_WALTZ_MELODY.length;
      leadFreq = PLAZA_WALTZ_MELODY[idx];
      bassFreq = PLAZA_WALTZ_BASS[idx];
    } else {
      const idx = this.ostStep % STUDIO_GROOVE_MELODY.length;
      leadFreq = STUDIO_GROOVE_MELODY[idx];
      bassFreq = STUDIO_GROOVE_BASS[idx];
    }

    // Claude Fable signature warm harp/rhodes lead + triangle octave shimmer
    const leadOsc = ctx.createOscillator();
    const shimmerOsc = ctx.createOscillator();
    const leadFilter = ctx.createBiquadFilter();
    const leadGain = ctx.createGain();

    leadOsc.type = this.ostTrack === 'studio-groove' ? 'triangle' : 'sine';
    shimmerOsc.type = 'sine';
    leadOsc.frequency.setValueAtTime(leadFreq, now);
    shimmerOsc.frequency.setValueAtTime(leadFreq * 2, now);

    leadFilter.type = 'lowpass';
    leadFilter.frequency.setValueAtTime(2200, now);

    leadGain.gain.setValueAtTime(0.0001, now);
    leadGain.gain.linearRampToValueAtTime(vol, now + 0.02);
    leadGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.36);

    const shimmerGain = ctx.createGain();
    shimmerGain.gain.setValueAtTime(0.18, now);

    leadOsc.connect(leadFilter);
    shimmerOsc.connect(shimmerGain);
    shimmerGain.connect(leadFilter);
    leadFilter.connect(leadGain);
    leadGain.connect(ctx.destination);

    leadOsc.start(now);
    shimmerOsc.start(now);
    leadOsc.stop(now + 0.38);
    shimmerOsc.stop(now + 0.38);

    // Warm acoustic bass bed on downbeats
    if (this.ostStep % 2 === 0 || this.ostTrack === 'plaza-waltz') {
      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bassOsc.type = 'triangle';
      bassOsc.frequency.setValueAtTime(bassFreq, now);
      bassGain.gain.setValueAtTime(0.0001, now);
      bassGain.gain.linearRampToValueAtTime(vol * 0.72, now + 0.02);
      bassGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.42);
      bassOsc.connect(bassGain);
      bassGain.connect(ctx.destination);
      bassOsc.start(now);
      bassOsc.stop(now + 0.45);
    }

    this.ostStep++;
  }

  /**
   * Human-Sounded Formant TTS (Tomodachi Life vocal tract synthesis via Web Audio API)
   * Synthesizes F1/F2/F3 vocal tract resonances + pitch contour + breath noise + vibrato.
   */
  private parseSyllables(text: string): { vowel: string; consonant: string; question: boolean }[] {
    const clean = text.replace(/[^a-zA-Z0-9\s!?.,'-]/g, '').trim();
    if (!clean) return [];

    const words = clean.split(/\s+/).slice(0, 16);
    const syllables: { vowel: string; consonant: string; question: boolean }[] = [];
    const isQuestion = clean.endsWith('?');

    for (const word of words) {
      const lower = word.toLowerCase();
      const regex = /([bcdfghjklmnpqrstvwxyz]*)([aeiouy]+)/g;
      let match;
      while ((match = regex.exec(lower)) !== null && syllables.length < 20) {
        const cons = match[1] || '';
        const vowGroup = match[2] || 'a';
        const vowel = /[aeiou]/.test(vowGroup) ? vowGroup[0] : 'a';
        syllables.push({
          vowel,
          consonant: cons.slice(-1) || '',
          question: isQuestion,
        });
      }
      if (syllables.length >= 20) break;
    }
    return syllables;
  }

  private renderSpeechNodes(
    ctx: BaseAudioContext,
    destination: AudioNode,
    syllables: { vowel: string; consonant: string; question: boolean }[],
    voice: TriiVoiceSettings,
    startOffset: number,
    trackedSources?: AudioScheduledSourceNode[]
  ): void {
    const pitchVal = Math.max(0.65, Math.min(1.65, voice?.pitch ?? 1.0));
    const speedVal = Math.max(0.7, Math.min(1.5, voice?.speed ?? 1.0));
    const warmthVal = Math.max(0.75, Math.min(1.3, voice?.warmth ?? 1.0));
    const vibratoVal = Math.max(0, Math.min(1, voice?.vibrato ?? 0.2));

    const basePitch = 165 * pitchVal;
    const sylDur = 0.145 / speedVal;
    const warmthCutoff = 2500 * warmthVal;
    const vibratoDepth = vibratoVal * 7.5;
    const total = syllables.length;
    let cursor = startOffset;

    syllables.forEach((syl, idx) => {
      const f = VOWEL_FORMANTS[syl.vowel] ?? VOWEL_FORMANTS['a'];
      const progress = idx / Math.max(1, total - 1);
      const contour = syl.question
        ? 0.96 + progress * 0.22
        : 1.08 - progress * 0.16 + ((idx % 2 === 0 ? 1 : -1) * 0.04);
      const freq = basePitch * contour;

      const glottal = ctx.createOscillator();
      const fund = ctx.createOscillator();
      glottal.type = 'sawtooth';
      fund.type = 'sine';
      glottal.frequency.setValueAtTime(freq, cursor);
      fund.frequency.setValueAtTime(freq, cursor);
      glottal.frequency.linearRampToValueAtTime(
        freq * (syl.question && idx === total - 1 ? 1.15 : 0.96),
        cursor + sylDur
      );
      fund.frequency.linearRampToValueAtTime(
        freq * (syl.question && idx === total - 1 ? 1.15 : 0.96),
        cursor + sylDur
      );

      if (vibratoDepth > 0.2) {
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.setValueAtTime(5.4, cursor);
        lfoGain.gain.setValueAtTime(vibratoDepth, cursor);
        lfo.connect(lfoGain);
        lfoGain.connect(glottal.frequency);
        lfoGain.connect(fund.frequency);
        lfo.start(cursor);
        lfo.stop(cursor + sylDur + 0.02);
        trackedSources?.push(lfo);
      }

      const f1 = ctx.createBiquadFilter();
      f1.type = 'bandpass';
      f1.frequency.setValueAtTime(f.f1 * warmthVal, cursor);
      f1.Q.setValueAtTime(5.5, cursor);

      const f2 = ctx.createBiquadFilter();
      f2.type = 'bandpass';
      f2.frequency.setValueAtTime(f.f2, cursor);
      f2.Q.setValueAtTime(8.5, cursor);

      const f3 = ctx.createBiquadFilter();
      f3.type = 'bandpass';
      f3.frequency.setValueAtTime(f.f3, cursor);
      f3.Q.setValueAtTime(11, cursor);

      const warmthFilter = ctx.createBiquadFilter();
      warmthFilter.type = 'lowpass';
      warmthFilter.frequency.setValueAtTime(warmthCutoff, cursor);

      const g1 = ctx.createGain();
      g1.gain.setValueAtTime(0.65, cursor);
      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.45, cursor);
      const g3 = ctx.createGain();
      g3.gain.setValueAtTime(0.22, cursor);
      const gFund = ctx.createGain();
      gFund.gain.setValueAtTime(0.28, cursor);

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.001, cursor);
      master.gain.linearRampToValueAtTime(0.22, cursor + 0.022);
      master.gain.setValueAtTime(0.2, cursor + sylDur * 0.65);
      master.gain.exponentialRampToValueAtTime(0.001, cursor + sylDur);

      glottal.connect(f1);
      glottal.connect(f2);
      glottal.connect(f3);
      f1.connect(g1);
      f2.connect(g2);
      f3.connect(g3);
      fund.connect(gFund);

      g1.connect(warmthFilter);
      g2.connect(warmthFilter);
      g3.connect(warmthFilter);
      gFund.connect(warmthFilter);
      warmthFilter.connect(master);
      master.connect(destination);

      if (syl.consonant) {
        const bufferSize = Math.floor(ctx.sampleRate * 0.032);
        const noiseBuf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = noiseBuf.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
        }
        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuf;
        const hp = ctx.createBiquadFilter();
        hp.type = 'bandpass';
        // Consonantal frequency mapping
        let burstFreq = 2800;
        if ('sfc'.includes(syl.consonant)) burstFreq = 5200;
        else if ('pb'.includes(syl.consonant)) burstFreq = 450;
        else if ('td'.includes(syl.consonant)) burstFreq = 3200;
        else if ('kg'.includes(syl.consonant)) burstFreq = 1800;
        else if ('mn'.includes(syl.consonant)) burstFreq = 900;

        hp.frequency.setValueAtTime(burstFreq, cursor);
        hp.Q.setValueAtTime(2.0, cursor);
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.065, cursor);
        ng.gain.exponentialRampToValueAtTime(0.001, cursor + 0.032);
        noise.connect(hp);
        hp.connect(ng);
        ng.connect(destination);
        noise.start(cursor);
        trackedSources?.push(noise);
      }

      glottal.start(cursor);
      fund.start(cursor);
      glottal.stop(cursor + sylDur + 0.02);
      fund.stop(cursor + sylDur + 0.02);
      trackedSources?.push(glottal, fund);

      cursor += sylDur * 0.96;
    });
  }

  private stopCurrentSpeech(ctx: AudioContext): void {
    if (this.activeSpeechGain) {
      try {
        this.activeSpeechGain.gain.cancelScheduledValues(ctx.currentTime);
        this.activeSpeechGain.gain.setValueAtTime(0, ctx.currentTime);
        this.activeSpeechGain.disconnect();
      } catch {
        // Ignore already disconnected speech bus
      }
      this.activeSpeechGain = null;
    }
    for (const src of this.activeSpeechSources) {
      try {
        src.stop();
      } catch {
        // Ignore already stopped audio nodes
      }
    }
    this.activeSpeechSources = [];
  }

  speakText(
    text: string,
    voice: TriiVoiceSettings
  ): { syllableCount: number; stepMs: number; totalDurationMs: number } {
    let syllables = this.parseSyllables(text);
    if (syllables.length === 0) {
      syllables = this.parseSyllables('hello');
    }
    if (syllables.length === 0) {
      return { syllableCount: 0, stepMs: 140, totalDurationMs: 0 };
    }

    const speedVal = Math.max(0.7, Math.min(1.5, voice?.speed ?? 1.0));
    const sylDur = 0.145 / speedVal;
    const stepMs = Math.max(85, Math.round(sylDur * 960));
    const totalDurationMs = Math.max(480, syllables.length * stepMs + 120);

    const ctx = this.getContext();
    if (!ctx) {
      return { syllableCount: syllables.length, stepMs, totalDurationMs };
    }

    this.stopCurrentSpeech(ctx);
    const speechBus = ctx.createGain();
    speechBus.gain.setValueAtTime(1, ctx.currentTime);
    speechBus.connect(ctx.destination);
    this.activeSpeechGain = speechBus;

    const tracked: AudioScheduledSourceNode[] = [];
    this.renderSpeechNodes(ctx, speechBus, syllables, voice, ctx.currentTime + 0.02, tracked);
    this.activeSpeechSources = tracked;
    return { syllableCount: syllables.length, stepMs, totalDurationMs };
  }

  async synthesizeWavBlob(text: string, voice: TriiVoiceSettings): Promise<Blob | null> {
    if (typeof window === 'undefined') return null;
    const syllables = this.parseSyllables(text);
    if (syllables.length === 0) return null;

    const sampleRate = 44100;
    const sylDur = 0.145 / Math.max(0.7, Math.min(1.5, voice.speed));
    const totalSec = Math.max(0.5, syllables.length * sylDur + 0.35);

    const OfflineCtxClass =
      window.OfflineAudioContext ||
      (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext })
        .webkitOfflineAudioContext;
    if (!OfflineCtxClass) return null;

    const offlineCtx = new OfflineCtxClass(1, Math.ceil(sampleRate * totalSec), sampleRate);
    this.renderSpeechNodes(offlineCtx, offlineCtx.destination, syllables, voice, 0.02);
    const rendered = await offlineCtx.startRendering();

    // 16-bit PCM WAV encoding
    const channelData = rendered.getChannelData(0);
    const numSamples = channelData.length;
    const dataSize = numSamples * 2;
    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);

    const writeStr = (offset: number, str: string) => {
      for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    };

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true); // Subchunk1Size (16 for PCM)
    view.setUint16(20, 1, true); // AudioFormat 1 = PCM
    view.setUint16(22, 1, true); // NumChannels = 1
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true); // ByteRate
    view.setUint16(32, 2, true); // BlockAlign
    view.setUint16(34, 16, true); // BitsPerSample
    writeStr(36, 'data');
    view.setUint32(40, dataSize, true);

    let offset = 44;
    for (let i = 0; i < numSamples; i++) {
      const s = Math.max(-1, Math.min(1, channelData[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }

    return new Blob([buffer], { type: 'audio/wav' });
  }

  async speakAndDownloadWav(
    text: string,
    voice: TriiVoiceSettings,
    filename = 'mii-voice.wav'
  ): Promise<void> {
    this.speakText(text, voice);
    const blob = await this.synthesizeWavBlob(text, voice);
    if (!blob) return;

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  playShutter(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Crisp mechanical shutter noise + bright confirmation ping
    const bufferSize = Math.floor(ctx.sampleRate * 0.055);
    const noiseBuf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'highpass';
    bp.frequency.setValueAtTime(1400, now);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.22, now);
    noise.connect(bp);
    bp.connect(ng);
    ng.connect(ctx.destination);
    noise.start(now);

    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1174.66, now + 0.04);
    og.gain.setValueAtTime(0.08, now + 0.04);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(og);
    og.connect(ctx.destination);
    osc.start(now + 0.04);
    osc.stop(now + 0.23);
  }

  playBabyCry(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(850, now);
    osc.frequency.linearRampToValueAtTime(1250, now + 0.25);
    osc.frequency.linearRampToValueAtTime(780, now + 0.6);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.9);
  }

  playSelect(pitchMultiplier = 1): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520 * pitchMultiplier, now);
    osc.frequency.exponentialRampToValueAtTime(760 * pitchMultiplier, now + 0.065);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  playTick(): void {
    const nowMs = Date.now();
    if (nowMs - this.lastTickTime < 45) return;
    this.lastTickTime = nowMs;

    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.03);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  playChime(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const start = ctx.currentTime + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.07, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.24);
    });
  }

  playBoing(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.16);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.26);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.29);
  }

  playPop(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.05);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }
}
