const TRACKS = {
  menu: '/audio/menu.mp3',
  experience: '/audio/ambient-space.mp3',
};

const SFX = {
  select: '/audio/button-select.mp3',
  grab: '/audio/grab.mp3',
  correct: '/audio/correct.mp3',
  wrong: '/audio/wrong.mp3',
};

export class GalleryAudio {
  constructor(settings = {}) {
    this.volume = settings.volume ?? 0.72;
    this.muted = settings.muted ?? false;
    this.unlocked = false;
    this.activeTrack = null;
    this.voice = null;
    this.pendingVoice = null;
    this.onStatus = null;
    this.tracks = Object.fromEntries(Object.entries(TRACKS).map(([key, src]) => {
      const audio = new Audio(src);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0;
      return [key, audio];
    }));
    this.sfx = Object.fromEntries(Object.entries(SFX).map(([key, src]) => {
      const audio = new Audio(src);
      audio.preload = 'auto';
      audio.load();
      return [key, audio];
    }));
  }

  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    if (this.activeTrack) this.setMode(this.activeTrack);
    if (this.pendingVoice) {
      const pending = this.pendingVoice;
      this.pendingVoice = null;
      this.startVoice(pending.audio, pending.onEnded);
    }
  }

  setSettings({ volume, muted }) {
    if (typeof volume === 'number') this.volume = volume;
    if (typeof muted === 'boolean') this.muted = muted;
    Object.values(this.tracks).forEach((audio) => {
      if (audio === this.tracks[this.activeTrack]) audio.volume = this.muted ? 0 : this.volume * 0.42;
    });
    if (this.voice) this.voice.volume = this.muted ? 0 : this.volume;
    const voiceState = this.voice ? (this.voice.paused ? (this.voice.ended ? 'ended' : 'paused') : 'playing') : 'idle';
    this.emitStatus(voiceState, null);
  }

  setMode(mode) {
    this.activeTrack = mode;
    if (!this.unlocked) return;
    Object.entries(this.tracks).forEach(([key, audio]) => {
      this.fade(audio, key === mode ? this.volume * 0.42 : 0);
      if (key === mode && audio.paused) audio.play().catch(() => {});
    });
  }

  fade(audio, target) {
    clearInterval(audio._fadeTimer);
    audio._fadeTimer = window.setInterval(() => {
      const next = audio.volume + Math.sign(target - audio.volume) * 0.025;
      audio.volume = Math.max(0, Math.min(target, next));
      if (Math.abs(audio.volume - target) < 0.03) {
        audio.volume = target;
        clearInterval(audio._fadeTimer);
        if (target === 0) audio.pause();
      }
    }, 45);
  }

  playSfx(key) {
    if (!this.unlocked || this.muted || !this.sfx[key]) return;
    const audio = this.sfx[key];
    audio.pause();
    audio.currentTime = 0;
    audio.volume = this.volume;
    audio.play().catch((error) => this.emitStatus('sfx-error', error.message));
  }

  playTourClip(filename, onEnded) {
    this.stopVoice();
    if (!filename) return;
    const audio = new Audio('/audio/tour/' + filename);
    audio.preload = 'auto';
    audio.volume = this.muted ? 0 : this.volume;
    audio.load();
    this.voice = audio;
    this.emitStatus('loading', filename);
    if (!this.unlocked) {
      this.pendingVoice = { audio, onEnded };
      return;
    }
    this.startVoice(audio, onEnded);
  }

  startVoice(audio, onEnded) {
    const filename = audio.src.split('/').pop();
    audio.addEventListener('playing', () => this.emitStatus('playing', filename), { once: true });
    audio.addEventListener('pause', () => {
      if (!audio.ended && audio.currentTime > 0) this.emitStatus('paused', filename);
    });
    audio.addEventListener('ended', () => {
      this.emitStatus('ended', filename);
      onEnded?.();
    }, { once: true });
    audio.addEventListener('error', () => this.emitStatus('error', 'Narration file could not be loaded.'), { once: true });
    audio.play().catch((error) => this.emitStatus('error', error.message || 'Narration playback was blocked.'));
  }

  toggleVoice() {
    if (!this.voice) return;
    if (this.voice.paused) {
      if (this.voice.ended) this.voice.currentTime = 0;
      this.voice.play().catch((error) => this.emitStatus('error', error.message || 'Narration playback was blocked.'));
    } else {
      this.voice.pause();
    }
  }

  stopVoice() {
    this.pendingVoice = null;
    if (!this.voice) return;
    this.voice.pause();
    this.voice.currentTime = 0;
    this.voice = null;
    this.emitStatus('idle', null);
  }

  emitStatus(status, detail = null) {
    this.onStatus?.({ status, detail, muted: this.muted });
  }
}
