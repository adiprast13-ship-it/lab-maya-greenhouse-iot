/**
 * Audio manager: never autoplays, never loads optional BGM unless user enables audio.
 */
export class AudioManager {
  constructor() {
    this.muted = true;
    this.clickAudio = null;
    this.warpAudio = null;
    this.bgmAudio = null;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.muted && this.bgmAudio) {
      this.bgmAudio.pause();
    }
  }

  playClick() {
    if (this.muted) return;
    if (!this.clickAudio) {
      this.clickAudio = new Audio('./assets/click_kenney_cc0.wav');
      this.clickAudio.volume = 0.45;
    }
    this.clickAudio.currentTime = 0;
    this.clickAudio.play().catch(() => {});
  }

  playWarpAccent() {
    if (this.muted) return;
    if (!this.warpAudio) {
      this.warpAudio = new Audio('./assets/warp_accent_artisticdude_cc0.wav');
      this.warpAudio.volume = 0.45;
    }
    this.warpAudio.currentTime = 0;
    this.warpAudio.play().catch(() => {});
  }

  toggleBgm(enable) {
    if (!enable || this.muted) {
      if (this.bgmAudio) this.bgmAudio.pause();
      return;
    }
    if (!this.bgmAudio) {
      // Lazy-loaded ONLY after explicit user audio activation
      this.bgmAudio = new Audio('./assets/bgm_exploration_kauffman_cc0.m4a');
      this.bgmAudio.loop = true;
      this.bgmAudio.volume = 0.18;
    }
    this.bgmAudio.play().catch(() => {});
  }

  dispose() {
    if (this.bgmAudio) {
      this.bgmAudio.pause();
      this.bgmAudio = null;
    }
  }
}
