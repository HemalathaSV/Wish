/**
 * Audio manager for "Ade Bhoomi Adey Bhanu" (private local playback).
 * - Unlocks safely inside a user tap/click on iOS Safari, Android Chrome, and desktop.
 * - Uses Web Audio GainNode when available so fade-in and mute work even on iOS Safari
 *   (where HTMLAudioElement.volume is read-only).
 * - Fails silently if /audio/song.mp3 has not been added yet.
 */
function resolveAssetUrl(path) {
  if (!path) return '';
  const rel = path.startsWith('/') ? `.${path}` : path;
  return encodeURI(decodeURI(rel));
}

export function createAudioController({ src, targetVolume = 0.78, onStateChange } = {}) {
  const audio = new Audio();
  audio.loop = true;
  audio.preload = 'auto';
  audio.playsInline = true;
  const resolvedSrc = resolveAssetUrl(src);
  if (resolvedSrc) {
    audio.src = resolvedSrc;
  }

  let audioCtx = null;
  let gainNode = null;
  let sourceNode = null;
  let unlocked = false;
  let playing = false;
  let muted = false;
  let available = Boolean(src);
  let fadeRaf = null;

  function emit() {
    if (typeof onStateChange === 'function') {
      onStateChange({ unlocked, playing, muted, available });
    }
  }

  audio.addEventListener('error', () => {
    available = false;
    playing = false;
    emit();
  });

  audio.addEventListener('playing', () => {
    playing = true;
    available = true;
    emit();
  });

  audio.addEventListener('pause', () => {
    playing = false;
    emit();
  });

  function ensureWebAudioGraph() {
    if (audioCtx || !available) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    try {
      audioCtx = new AudioCtx();
      sourceNode = audioCtx.createMediaElementSource(audio);
      gainNode = audioCtx.createGain();
      gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
      sourceNode.connect(gainNode);
      gainNode.connect(audioCtx.destination);
    } catch {
      // Fall back to direct HTMLAudioElement volume/muted control.
      audioCtx = null;
      gainNode = null;
      sourceNode = null;
    }
  }

  function rampGain(to, durationSec = 1.6) {
    if (fadeRaf) {
      cancelAnimationFrame(fadeRaf);
      fadeRaf = null;
    }

    if (audioCtx && gainNode) {
      const now = audioCtx.currentTime;
      gainNode.gain.cancelScheduledValues(now);
      gainNode.gain.setValueAtTime(gainNode.gain.value, now);
      gainNode.gain.linearRampToValueAtTime(to, now + Math.max(0.05, durationSec));
      return;
    }

    // Fallback linear volume ramp for environments without Web Audio graph
    const from = audio.volume;
    const start = performance.now();
    const durationMs = Math.max(50, durationSec * 1000);

    const step = (now) => {
      const t = Math.min(1, (now - start) / durationMs);
      const next = from + (to - from) * t;
      try {
        audio.volume = Math.max(0, Math.min(1, next));
      } catch {
        // Ignore read-only volume errors on iOS when Web Audio fallback isn't active
      }
      if (t < 1) {
        fadeRaf = requestAnimationFrame(step);
      } else {
        fadeRaf = null;
      }
    };
    fadeRaf = requestAnimationFrame(step);
  }

  async function unlockAndPlay() {
    unlocked = true;

    if (!src || !available) {
      emit();
      return false;
    }

    ensureWebAudioGraph();

    if (audioCtx && audioCtx.state === 'suspended') {
      try {
        await audioCtx.resume();
      } catch {
        // Ignore resume rejection; audio.play() below still attempts playback
      }
    }

    if (!gainNode) {
      try {
        audio.volume = 0;
      } catch {
        // Ignore on read-only platforms
      }
    }

    audio.muted = muted;

    try {
      await audio.play();
      playing = true;
      available = true;
      if (!muted) {
        rampGain(targetVolume, 2.2);
      }
      emit();
      return true;
    } catch {
      // Missing audio file or blocked decode — remain silent gracefully
      available = false;
      playing = false;
      emit();
      return false;
    }
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    audio.muted = muted;

    if (muted) {
      rampGain(0, 0.35);
    } else if (unlocked && available) {
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      if (audio.paused) {
        audio.play().catch(() => {
          available = false;
          emit();
        });
      }
      rampGain(targetVolume, 0.8);
    }

    emit();
  }

  function toggleMute() {
    setMuted(!muted);
    return muted;
  }

  function destroy() {
    if (fadeRaf) cancelAnimationFrame(fadeRaf);
    audio.pause();
    if (audioCtx && audioCtx.state !== 'closed') {
      audioCtx.close().catch(() => {});
    }
  }

  emit();

  return {
    unlockAndPlay,
    toggleMute,
    setMuted,
    destroy,
    getState: () => ({ unlocked, playing, muted, available })
  };
}
