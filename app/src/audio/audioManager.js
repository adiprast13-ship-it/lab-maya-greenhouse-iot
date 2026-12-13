/**
 * Multi-channel Offline Audio Manager (HACCP benchmark pattern + GHS-SUP-006 §12):
 * - Channels: Voice-Over (VO, ready for CP10 Owner recordings), Ambience (with VO ducking),
 *   SFX (embedded CC0 click & warp WAVs), and WebAudio feedback chimes (success / error / complete).
 * - NEVER autoplays before explicit user interaction.
 * - ZERO TTS synthesis or AI voice cloning.
 * - ZERO external/broken file requests when opened standalone via `file://` without `assets/`.
 */
const SAFE_DUBBING_SRC_RE = /^\.\/assets\/audio\/dubbing\/[A-Za-z0-9_-]+\.(?:mp3|wav|m4a|ogg|webm)$/;

export class AudioManager {
  constructor() {
    this.muted = true;
    this.activeSceneCueId = null;
    this.narrating = false;
    this.voAudio = null;
    this.voToken = 0;
    this.clickAudio = null;
    this.warpAudio = null;
    this.bgmAudio = null;
    this.ambienceWanted = false;
    this.ambienceNormalVol = 0.16;
    this.ambienceDuckedVol = 0.05;
    this.audioCtx = null;
    this.activeOscs = new Set();
  }

  _ensureAudioContext() {
    try {
      if (!this.audioCtx) {
        const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (Ctx) this.audioCtx = new Ctx();
      }
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }
    } catch {
      /* Audio hardware is optional for simulation progress. */
    }
  }

  _isFileProtocol() {
    return typeof globalThis.location !== 'undefined' && globalThis.location.protocol === 'file:';
  }

  _updateAmbienceGain() {
    if (!this.bgmAudio) return;
    this.bgmAudio.volume = this.narrating ? this.ambienceDuckedVol : this.ambienceNormalVol;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.muted) {
      this.stopVO();
      this.stopChimes();
      if (this.bgmAudio) this.bgmAudio.pause();
    } else if (this.ambienceWanted) {
      this.toggleBgm(true);
    }
  }

  /**
   * Called on every scene/subscene transition so previous VO NEVER overlaps the new scene.
   */
  setSceneCue(cueId) {
    if (this.activeSceneCueId === cueId) return;
    this.stopVO();
    this.activeSceneCueId = cueId || null;
  }

  /**
   * Attempts to play an Owner-recorded VO file if registered via window.GHS_OWNER_DUBBING (CP10).
   * If Owner recordings are still PENDING_OWNER_RECORDING, returns `{ played: false, status: 'PENDING_OWNER_RECORDING' }`
   * cleanly without any 404 or TTS fallback, and plays a gentle subtitle-cue chime when unmuted.
   */
  replayVO(cueId = this.activeSceneCueId) {
    this.stopVO();
    this.activeSceneCueId = cueId || this.activeSceneCueId;
    if (!this.activeSceneCueId) return { played: false, status: 'NO_CUE' };

    const registry = typeof globalThis.window !== 'undefined' ? globalThis.window.GHS_OWNER_DUBBING?.records : null;
    const entry = registry ? registry[String(this.activeSceneCueId)] : null;
    const validCustom =
      entry &&
      typeof entry.src === 'string' &&
      SAFE_DUBBING_SRC_RE.test(entry.src) &&
      typeof entry.volume === 'number' &&
      Number.isFinite(entry.volume) &&
      entry.volume >= 0.1 &&
      entry.volume <= 1;

    if (!validCustom) {
      if (!this.muted) this.playChime('cue');
      return { played: false, status: 'PENDING_OWNER_RECORDING', cueId: this.activeSceneCueId };
    }

    if (this.muted) {
      return { played: false, status: 'MUTED', cueId: this.activeSceneCueId };
    }

    const token = ++this.voToken;
    try {
      const audio = new Audio(entry.src);
      audio.volume = entry.volume;
      audio.preload = 'auto';
      this.voAudio = audio;
      const isCurrent = () => this.voAudio === audio && this.voToken === token;
      audio.onplaying = () => {
        if (!isCurrent()) return;
        this.narrating = true;
        this._updateAmbienceGain();
      };
      const done = () => {
        if (!isCurrent()) return;
        this.voAudio = null;
        this.narrating = false;
        this._updateAmbienceGain();
      };
      audio.onended = done;
      audio.onerror = done;
      const p = audio.play();
      if (p?.catch) p.catch(done);
      return { played: true, status: 'PLAYING_OWNER_VO', cueId: this.activeSceneCueId };
    } catch {
      this.stopVO();
      return { played: false, status: 'PLAYBACK_ERROR', cueId: this.activeSceneCueId };
    }
  }

  skipVO() {
    this.stopVO();
    if (!this.muted) this.playChime('click');
  }

  stopVO() {
    ++this.voToken;
    const audio = this.voAudio;
    this.voAudio = null;
    this.narrating = false;
    if (audio) {
      audio.onplaying = audio.onended = audio.onerror = null;
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch {
        /* ignore */
      }
    }
    this._updateAmbienceGain();
  }

  playClick() {
    if (this.muted) return;
    if (!this.clickAudio) {
      this.clickAudio = new Audio('./assets/click_kenney_cc0.wav');
      this.clickAudio.volume = 0.42;
    }
    try {
      this.clickAudio.currentTime = 0;
      this.clickAudio.play().catch(() => {});
    } catch {
      /* ignore */
    }
  }

  playWarpAccent() {
    if (this.muted) return;
    if (!this.warpAudio) {
      this.warpAudio = new Audio('./assets/warp_accent_artisticdude_cc0.wav');
      this.warpAudio.volume = 0.44;
    }
    try {
      this.warpAudio.currentTime = 0;
      this.warpAudio.play().catch(() => {});
    } catch {
      /* ignore */
    }
  }

  /**
   * Procedural WebAudio feedback chimes (adopted from Lab Maya HACCP — zero external assets).
   */
  playChime(type = 'success') {
    if (this.muted) return;
    this._ensureAudioContext();
    if (!this.audioCtx) return;
    try {
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      if (type === 'success') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.08);
        osc.frequency.setValueAtTime(783.99, now + 0.16);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
        osc.start(now);
        osc.stop(now + 0.36);
      } else if (type === 'complete') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.1);
        osc.frequency.setValueAtTime(783.99, now + 0.2);
        osc.frequency.setValueAtTime(1046.5, now + 0.3);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
        osc.start(now);
        osc.stop(now + 0.56);
      } else if (type === 'error') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.setValueAtTime(175, now + 0.1);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.28);
      } else if (type === 'cue') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.setValueAtTime(783.99, now + 0.07);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(460, now);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        osc.start(now);
        osc.stop(now + 0.07);
      }

      this.activeOscs.add(osc);
      osc.onended = () => {
        this.activeOscs.delete(osc);
        try {
          osc.disconnect();
          gain.disconnect();
        } catch {
          /* ignore */
        }
      };
    } catch {
      /* ignore */
    }
  }

  stopChimes() {
    for (const osc of this.activeOscs) {
      try {
        osc.stop();
      } catch {
        /* ignore */
      }
    }
    this.activeOscs.clear();
  }

  toggleBgm(enable) {
    this.ambienceWanted = Boolean(enable);
    if (!enable || this.muted) {
      if (this.bgmAudio) this.bgmAudio.pause();
      return;
    }
    // In standalone single-file `file://` mode, avoid external ./assets/*.m4a fetch so a lone HTML file produces 0 console errors!
    if (this._isFileProtocol()) {
      this._ensureAudioContext();
      return;
    }
    if (!this.bgmAudio) {
      // Lazy-loaded ONLY after explicit user audio activation over HTTP/HTTPS
      this.bgmAudio = new Audio('./assets/bgm_exploration_kauffman_cc0.m4a');
      this.bgmAudio.loop = true;
      this.bgmAudio.volume = this.narrating ? this.ambienceDuckedVol : this.ambienceNormalVol;
    }
    this.bgmAudio.play().catch(() => {});
  }

  dispose() {
    this.stopVO();
    this.stopChimes();
    if (this.bgmAudio) {
      this.bgmAudio.pause();
      this.bgmAudio = null;
    }
  }
}
