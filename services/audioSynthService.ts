import { InvitationMusicConfig } from '@/types';

/**
 * Web Audio API synthesizer for built-in ambient presets plus HTMLAudioElement
 * playback for user-uploaded audio files. Respects browser autoplay policies.
 */
export class InvitationAudioPlayer {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private intervalId: number | null = null;
  private audioElement: HTMLAudioElement | null = null;
  private isPlayingState = false;
  private volume = 0.45;
  private step = 0;

  private readonly presets: Record<
    InvitationMusicConfig['presetKey'],
    { notes: number[]; tempoMs: number; wave: OscillatorType }
  > = {
    'minimal-piano': {
      notes: [261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 349.23],
      tempoMs: 900,
      wave: 'sine',
    },
    'warm-harp': {
      notes: [293.66, 369.99, 440.0, 587.33, 440.0, 369.99, 329.63, 493.88],
      tempoMs: 750,
      wave: 'triangle',
    },
    'editorial-strings': {
      notes: [220.0, 261.63, 329.63, 392.0, 329.63, 261.63, 246.94, 293.66],
      tempoMs: 1150,
      wave: 'sine',
    },
  };

  get isPlaying(): boolean {
    return this.isPlayingState;
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setTargetAtTime(this.volume * 0.14, this.ctx.currentTime, 0.05);
    }
    if (this.audioElement) {
      this.audioElement.volume = this.volume;
    }
  }

  async play(config: InvitationMusicConfig): Promise<boolean> {
    this.stop();
    this.volume = config.volume;

    if (config.sourceType === 'upload' && config.customAudioDataUrl) {
      try {
        this.audioElement = new Audio(config.customAudioDataUrl);
        this.audioElement.loop = true;
        this.audioElement.volume = this.volume;
        await this.audioElement.play();
        this.isPlayingState = true;
        return true;
      } catch {
        this.isPlayingState = false;
        return false;
      }
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return false;

      this.ctx = new AudioCtx();
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.value = this.volume * 0.14;
      this.gainNode.connect(this.ctx.destination);

      const preset = this.presets[config.presetKey] || this.presets['minimal-piano'];
      this.step = 0;

      const triggerNote = () => {
        if (!this.ctx || !this.gainNode) return;
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        const freq = preset.notes[this.step % preset.notes.length];
        this.step += 1;

        osc.type = preset.wave;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        env.gain.setValueAtTime(0.001, this.ctx.currentTime);
        env.gain.exponentialRampToValueAtTime(0.8, this.ctx.currentTime + 0.08);
        env.gain.exponentialRampToValueAtTime(
          0.001,
          this.ctx.currentTime + preset.tempoMs / 1000
        );

        osc.connect(env);
        env.connect(this.gainNode);
        osc.start();
        osc.stop(this.ctx.currentTime + preset.tempoMs / 1000 + 0.05);
      };

      triggerNote();
      this.intervalId = window.setInterval(triggerNote, preset.tempoMs);
      this.isPlayingState = true;
      return true;
    } catch {
      this.isPlayingState = false;
      return false;
    }
  }

  stop() {
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement.currentTime = 0;
      this.audioElement = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.gainNode = null;
    }
    this.isPlayingState = false;
  }
}
