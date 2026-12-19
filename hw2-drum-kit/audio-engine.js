/**
 * Decoupled Polyphonic Drum Synthesis Engine (Web Audio API).
 * Zero DOM dependencies: accepts a semantic soundId string matching
 * the HTML `data-sound` contract and supports overlapping voices.
 */

const activeNodes = new Set();
let audioContext = null;

function ensureContext() {
  if (!audioContext) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      throw new Error('Web Audio API is not supported in this browser.');
    }
    audioContext = new AudioCtx();
  }
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  return audioContext;
}

function trackNode(node) {
  activeNodes.add(node);
  node.addEventListener('ended', () => {
    activeNodes.delete(node);
  });
}

function createNoiseBuffer(ctx, durationSeconds) {
  const sampleCount = Math.floor(ctx.sampleRate * durationSeconds);
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function playKick(ctx, now) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(150, now);
  osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);

  gain.gain.setValueAtTime(0.9, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

  osc.connect(gain);
  gain.connect(ctx.destination);
  trackNode(osc);
  osc.start(now);
  osc.stop(now + 0.36);
}

function playSnare(ctx, now) {
  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, 0.2);

  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(900, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.5, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  trackNode(noise);
  noise.start(now);
  noise.stop(now + 0.19);

  const body = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  body.type = 'triangle';
  body.frequency.setValueAtTime(185, now);
  body.frequency.exponentialRampToValueAtTime(95, now + 0.08);
  bodyGain.gain.setValueAtTime(0.45, now);
  bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

  body.connect(bodyGain);
  bodyGain.connect(ctx.destination);
  trackNode(body);
  body.start(now);
  body.stop(now + 0.11);
}

function playHiHat(ctx, now, durationSeconds) {
  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, durationSeconds);

  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(6500, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.32, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + durationSeconds);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  trackNode(noise);
  noise.start(now);
  noise.stop(now + durationSeconds + 0.01);
}

function playClap(ctx, now) {
  const offsets = [0, 0.012, 0.025];
  offsets.forEach((offset) => {
    const start = now + offset;
    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, 0.14);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, start);
    filter.Q.setValueAtTime(1.8, start);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.35, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.13);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    trackNode(noise);
    noise.start(start);
    noise.stop(start + 0.14);
  });
}

function playTom(ctx, now, startFreq, endFreq) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.22);

  gain.gain.setValueAtTime(0.7, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

  osc.connect(gain);
  gain.connect(ctx.destination);
  trackNode(osc);
  osc.start(now);
  osc.stop(now + 0.29);
}

function playRim(ctx, now) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(820, now);
  osc.frequency.exponentialRampToValueAtTime(320, now + 0.04);

  gain.gain.setValueAtTime(0.28, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

  osc.connect(gain);
  gain.connect(ctx.destination);
  trackNode(osc);
  osc.start(now);
  osc.stop(now + 0.06);
}

const SOUND_VOICES = {
  kick: playKick,
  snare: playSnare,
  'hihat-closed': (ctx, now) => playHiHat(ctx, now, 0.07),
  'hihat-open': (ctx, now) => playHiHat(ctx, now, 0.34),
  clap: playClap,
  'tom-low': (ctx, now) => playTom(ctx, now, 115, 58),
  'tom-high': (ctx, now) => playTom(ctx, now, 195, 96),
  rim: playRim,
};

export function play(soundId) {
  const voice = SOUND_VOICES[soundId];
  if (!voice) return false;
  const ctx = ensureContext();
  voice(ctx, ctx.currentTime);
  return true;
}

export function stopAll() {
  activeNodes.forEach((node) => {
    try {
      node.stop();
    } catch {
      // Node may already have completed
    }
  });
  activeNodes.clear();
}

export const AudioEngine = Object.freeze({ play, stopAll });
