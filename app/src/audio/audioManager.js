/**
 * CP10 Multi-Channel Offline Audio Manager (GHS-SUP-005 Bab XII §45-§49 + HACCP pattern):
 * - Separated independent channels with real-time volume controls:
 *   1. Voice-Over (`voVolume`: 0..1) — Owner-authorized voice dubbing (`OWNER_AUTHORIZED_LOCAL_OMNIVOICE_CLONE`
 *      per Owner instruction 2026-12-16 00:37 WIB, or direct Owner recordings via `ownerDubbingManifest.js`)
 *   2. Sound Effects (`sfxVolume`: 0..1) — Click, Warp, & WebAudio feedback chimes (`success`/`error`/`complete`/`cue`)
 *   3. Ambience / BGM (`ambienceVolume`: 0..1) — Auto-ducks to 30% while VO is playing and restores on end/skip/stop
 * - Controls: Replay (`replayVO`), Skip (`skipVO`), Stop (`stopVO`), Mute (`setMuted`), Volume per channel, Auto-play toggle.
 * - Strict anti-overlap via monotonic `voToken` + mandatory stop on scene/slide change (`setSceneCue`).
 * - NEVER autoplays before explicit user unmute interaction.
 * - ZERO unauthorized TTS synthesis or unapproved AI voice cloning.
 * - ZERO external/broken file requests when opened standalone via `file://` without `assets/`.
 */
import { getOwnerDubbingEntry, getOwnerDubbingSummary } from '../core/audio/ownerDubbingManifest.js';

const SAFE_DUBBING_PATH_RE = /^\.\/assets\/audio\/dubbing\/[A-Za-z0-9_-]+\.(?:mp3|wav|m4a|ogg|webm)$/;
const SAFE_DUBBING_DATA_RE = /^data:audio\/(?:mpeg|mp3|wav|mp4|ogg|webm);base64,[A-Za-z0-9+/=]+$/;

export function isSafeDubbingSrc(src) {
  return typeof src === 'string' && (SAFE_DUBBING_PATH_RE.test(src) || SAFE_DUBBING_DATA_RE.test(src));
}

function clampUnit(val, fallback) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(1, num));
}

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
    this.voVolume = 0.95;
    this.sfxVolume = 0.45;
    this.ambienceVolume = 0.16;
    this.ambienceDuckFactor = 0.3;
    this.autoPlayOnSceneChange = true;
    this.audioCtx = null;
    this.activeOscs = new Set();
    this._listeners = new Set();
  }

  onStateChange(listener) {
    if (typeof listener !== 'function') return () => {};
    this._listeners.add(listener);
    return () => this._listeners.delete(listener);
  }

  _emitStateChange() {
    const snap = this.getAudioSettings();
    for (const listener of this._listeners) {
      try {
        listener(snap);
      } catch {
        /* listener isolation */
      }
    }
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

  getEffectiveAmbienceVolume() {
    const base = clampUnit(this.ambienceVolume, 0.16);
    return this.narrating ? Number((base * this.ambienceDuckFactor).toFixed(4)) : base;
  }

  _updateAmbienceGain() {
    if (!this.bgmAudio) return;
    this.bgmAudio.volume = this.getEffectiveAmbienceVolume();
  }

  _updateActiveVoGain(entryGain = 1) {
    if (!this.voAudio) return;
    const gain = clampUnit(entryGain, 1);
    this.voAudio.volume = clampUnit(this.voVolume * gain, 0.95);
  }

  setChannelVolumes({ voVolume, sfxVolume, ambienceVolume } = {}) {
    if (voVolume !== undefined) this.voVolume = clampUnit(voVolume, this.voVolume);
    if (sfxVolume !== undefined) this.sfxVolume = clampUnit(sfxVolume, this.sfxVolume);
    if (ambienceVolume !== undefined) this.ambienceVolume = clampUnit(ambienceVolume, this.ambienceVolume);
    if (this.voAudio) this._updateActiveVoGain(this.voAudio._entryGain ?? 1);
    if (this.clickAudio) this.clickAudio.volume = clampUnit(this.sfxVolume * 0.92, 0.42);
    if (this.warpAudio) this.warpAudio.volume = clampUnit(this.sfxVolume * 0.96, 0.44);
    this._updateAmbienceGain();
    this._emitStateChange();
  }

  setAutoPlayOnSceneChange(enabled) {
    this.autoPlayOnSceneChange = Boolean(enabled);
    this._emitStateChange();
  }

  getAudioSettings() {
    const summary = getOwnerDubbingSummary();
    return {
      muted: this.muted,
      narrating: this.narrating,
      activeSceneCueId: this.activeSceneCueId,
      voVolume: this.voVolume,
      sfxVolume: this.sfxVolume,
      ambienceVolume: this.ambienceVolume,
      effectiveAmbienceVolume: this.getEffectiveAmbienceVolume(),
      autoPlayOnSceneChange: this.autoPlayOnSceneChange,
      ownerDubbing: summary,
    };
  }

  _resolveValidEntry(cueId) {
    const entry = getOwnerDubbingEntry(cueId);
    if (!entry || !isSafeDubbingSrc(entry.src)) return null;
    const entryGain =
      typeof entry.volume === 'number' && Number.isFinite(entry.volume) && entry.volume >= 0.1 && entry.volume <= 1
        ? entry.volume
        : 1;
    return {
      src: entry.src,
      volume: entryGain,
      durationSec: typeof entry.durationSec === 'number' && Number.isFinite(entry.durationSec) ? entry.durationSec : null,
      status: entry.status || 'OWNER_RECORDING_VERIFIED',
    };
  }

  getCuePlaybackStatus(cueId = this.activeSceneCueId) {
    const targetCue = cueId || this.activeSceneCueId;
    const entry = this._resolveValidEntry(targetCue);
    const isPlayingThisCue = Boolean(this.narrating && targetCue && this.activeSceneCueId === targetCue);
    if (!entry) {
      return {
        cueId: targetCue,
        hasRecording: false,
        playing: false,
        durationSec: null,
        status: 'PENDING_OWNER_RECORDING',
        badgeText: 'Subtitel • Menunggu Rekaman Owner',
      };
    }
    const durLabel = entry.durationSec ? ` (${entry.durationSec.toFixed(1)} dtk)` : '';
    return {
      cueId: targetCue,
      hasRecording: true,
      playing: isPlayingThisCue,
      durationSec: entry.durationSec,
      status: isPlayingThisCue ? 'PLAYING_OWNER_VO' : 'OWNER_VO_READY',
      badgeText: isPlayingThisCue ? '🔊 Memutar Narasi Suara...' : `🎙️ Narasi Suara Siap${durLabel}`,
    };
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
    this._emitStateChange();
  }

  /**
   * Called on every scene/subscene transition so previous VO NEVER overlaps the new scene.
   * If unmuted, autoPlayOnSceneChange is enabled, AND a verified Owner recording exists for
   * the new cue, starts playing it automatically without ever playing synthetic TTS.
   */
  setSceneCue(cueId) {
    if (this.activeSceneCueId === cueId) return;
    this.stopVO();
    this.activeSceneCueId = cueId || null;
    if (!this.muted && this.autoPlayOnSceneChange && this.activeSceneCueId) {
      const entry = this._resolveValidEntry(this.activeSceneCueId);
      if (entry) {
        this._playResolvedEntry(this.activeSceneCueId, entry);
        return;
      }
    }
    this._emitStateChange();
  }

  _playResolvedEntry(cueId, entry) {
    if (this.muted) {
      return { played: false, status: 'MUTED', cueId };
    }
    const token = ++this.voToken;
    try {
      const audio = new Audio(entry.src);
      audio._entryGain = entry.volume;
      audio.volume = clampUnit(this.voVolume * entry.volume, 0.95);
      audio.preload = 'auto';
      this.voAudio = audio;
      const isCurrent = () => this.voAudio === audio && this.voToken === token;
      audio.onplaying = () => {
        if (!isCurrent()) return;
        this.narrating = true;
        this._updateAmbienceGain();
        this._emitStateChange();
      };
      const done = () => {
        if (!isCurrent()) return;
        this.voAudio = null;
        this.narrating = false;
        this._updateAmbienceGain();
        this._emitStateChange();
      };
      audio.onended = done;
      audio.onerror = done;
      const p = audio.play();
      if (p?.catch) p.catch(done);
      return { played: true, status: 'PLAYING_OWNER_VO', cueId };
    } catch {
      this.stopVO();
      return { played: false, status: 'PLAYBACK_ERROR', cueId };
    }
  }

  /**
   * Attempts to play an Owner-authorized VO file from `ownerDubbingManifest.js` or `window.GHS_OWNER_DUBBING`.
   * If a cue has no entry, returns `{ played: false, status: 'PENDING_OWNER_RECORDING' }`
   * cleanly without any 404 or unauthorized TTS fallback, and plays a gentle subtitle-cue chime when unmuted.
   */
  replayVO(cueId = this.activeSceneCueId) {
    this.stopVO();
    this.activeSceneCueId = cueId || this.activeSceneCueId;
    if (!this.activeSceneCueId) return { played: false, status: 'NO_CUE' };

    const entry = this._resolveValidEntry(this.activeSceneCueId);
    if (!entry) {
      if (!this.muted) this.playChime('cue');
      return { played: false, status: 'PENDING_OWNER_RECORDING', cueId: this.activeSceneCueId };
    }
    return this._playResolvedEntry(this.activeSceneCueId, entry);
  }

  skipVO() {
    this.stopVO();
    if (!this.muted) this.playChime('click');
  }

  stopVO() {
    ++this.voToken;
    const audio = this.voAudio;
    const wasNarrating = this.narrating;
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
    if (wasNarrating) this._emitStateChange();
  }

  playClick() {
    if (this.muted || this.sfxVolume <= 0) return;
    if (!this.clickAudio) {
      this.clickAudio = new Audio('./assets/click_kenney_cc0.wav');
    }
    this.clickAudio.volume = clampUnit(this.sfxVolume * 0.92, 0.42);
    try {
      this.clickAudio.currentTime = 0;
      this.clickAudio.play().catch(() => {});
    } catch {
      /* ignore */
    }
  }

  playWarpAccent() {
    if (this.muted || this.sfxVolume <= 0) return;
    if (!this.warpAudio) {
      this.warpAudio = new Audio('./assets/warp_accent_artisticdude_cc0.wav');
    }
    this.warpAudio.volume = clampUnit(this.sfxVolume * 0.96, 0.44);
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
    if (this.muted || this.sfxVolume <= 0) return;
    this._ensureAudioContext();
    if (!this.audioCtx) return;
    const scale = clampUnit(this.sfxVolume / 0.45, 1);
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
        gain.gain.setValueAtTime(Math.min(0.32, 0.14 * scale), now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
        osc.start(now);
        osc.stop(now + 0.36);
      } else if (type === 'complete') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.1);
        osc.frequency.setValueAtTime(783.99, now + 0.2);
        osc.frequency.setValueAtTime(1046.5, now + 0.3);
        gain.gain.setValueAtTime(Math.min(0.36, 0.18 * scale), now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
        osc.start(now);
        osc.stop(now + 0.56);
      } else if (type === 'error') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.setValueAtTime(175, now + 0.1);
        gain.gain.setValueAtTime(Math.min(0.24, 0.1 * scale), now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.28);
      } else if (type === 'cue') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.setValueAtTime(783.99, now + 0.07);
        gain.gain.setValueAtTime(Math.min(0.2, 0.08 * scale), now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(460, now);
        gain.gain.setValueAtTime(Math.min(0.16, 0.06 * scale), now);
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
    if (!enable || this.muted || this.ambienceVolume <= 0) {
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
      this.bgmAudio.volume = this.getEffectiveAmbienceVolume();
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
    this._listeners.clear();
  }
}
