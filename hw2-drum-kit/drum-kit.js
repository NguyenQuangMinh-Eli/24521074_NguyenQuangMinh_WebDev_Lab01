import { AudioEngine } from './audio-engine.js';
import { createBeatRecorder } from './beat-recorder.js';

const padElements = Array.from(document.querySelectorAll('.drum-pad[data-sound]'));
const padsByKey = new Map(
  padElements.map((pad) => [pad.dataset.key.toLowerCase(), pad]),
);

const btnRecord = document.querySelector('#btn-record');
const btnStop = document.querySelector('#btn-stop');
const btnPlay = document.querySelector('#btn-play');
const btnClear = document.querySelector('#btn-clear');
const btnHalt = document.querySelector('#btn-halt');
const statusEl = document.querySelector('#recorder-status');
const beatLogEl = document.querySelector('#beat-log');

function pulsePad(pad) {
  pad.classList.add('active');
  setTimeout(() => pad.classList.remove('active'), 110);
}

function renderBeatLog(events) {
  beatLogEl.textContent = '';
  const fragment = document.createDocumentFragment();
  events.forEach((item) => {
    const li = document.createElement('li');
    li.textContent = `${item.sound} (key: ${item.key}) @ +${item.offsetMs}ms`;
    fragment.appendChild(li);
  });
  beatLogEl.appendChild(fragment);
}

const recorder = createBeatRecorder({
  onPlayEvent: ({ key, sound }) => {
    AudioEngine.play(sound);
    const pad = padsByKey.get(key.toLowerCase());
    if (pad) pulsePad(pad);
  },
  onStateChange: ({ mode, count, events }) => {
    const isRecording = mode === 'recording';
    const isPlaying = mode === 'playing';
    btnRecord.setAttribute('aria-pressed', String(isRecording));
    btnRecord.disabled = isRecording || isPlaying;
    btnStop.disabled = !isRecording && !isPlaying;
    btnPlay.disabled = count === 0 || isRecording || isPlaying;
    btnClear.disabled = count === 0 || isRecording || isPlaying;

    if (isRecording) {
      statusEl.textContent = `Recording... ${count} event(s) captured in FIFO queue.`;
    } else if (isPlaying) {
      statusEl.textContent = `Playing back ${count} event(s)...`;
    } else if (count > 0) {
      statusEl.textContent = `Ready. ${count} event(s) stored in FIFO queue.`;
    } else {
      statusEl.textContent = 'Idle. Press Record to capture a timestamped FIFO beat queue.';
    }

    renderBeatLog(events);
  },
});

function triggerPad(pad, { record = true } = {}) {
  const soundId = pad.dataset.sound;
  const key = pad.dataset.key;
  AudioEngine.play(soundId);
  pulsePad(pad);
  if (record) {
    recorder.recordEvent(key, soundId);
  }
}

function isEditableTarget(target) {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"]'));
}

padElements.forEach((pad) => {
  pad.addEventListener('click', () => triggerPad(pad));
});

window.addEventListener('keydown', (event) => {
  if (event.repeat) return; // Prevent audio flood on held key
  if (isEditableTarget(event.target)) return;

  if (event.key === ' ') {
    AudioEngine.stopAll();
    recorder.stop();
    statusEl.textContent = 'All active audio halted.';
    return;
  }

  const normalizedKey = event.key.toLowerCase();
  const pad = padsByKey.get(normalizedKey);
  if (!pad) return;

  triggerPad(pad);
});

btnRecord.addEventListener('click', () => recorder.startRecording());
btnStop.addEventListener('click', () => {
  AudioEngine.stopAll();
  recorder.stop();
});
btnPlay.addEventListener('click', () => recorder.play());
btnClear.addEventListener('click', () => recorder.clear());
btnHalt.addEventListener('click', () => {
  AudioEngine.stopAll();
  recorder.stop();
  statusEl.textContent = 'All active audio halted.';
});
