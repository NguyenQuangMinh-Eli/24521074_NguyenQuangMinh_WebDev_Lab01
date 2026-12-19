/**
 * FIFO Timestamped Beat Recorder.
 * Records events as { key, sound, offsetMs } in strict arrival order
 * and manages all playback timeout handles to prevent timer leaks.
 */

export function createBeatRecorder({ onPlayEvent, onStateChange }) {
  const queue = [];
  const pendingTimers = new Set();
  let mode = 'idle'; // 'idle' | 'recording' | 'playing'
  let recordStartMs = 0;

  function clearPlaybackTimers() {
    pendingTimers.forEach((timerId) => clearTimeout(timerId));
    pendingTimers.clear();
  }

  function emitState() {
    onStateChange({ mode, count: queue.length, events: queue.slice() });
  }

  function startRecording() {
    clearPlaybackTimers();
    queue.length = 0;
    recordStartMs = performance.now();
    mode = 'recording';
    emitState();
  }

  function recordEvent(key, sound) {
    if (mode !== 'recording') return;
    const offsetMs = Math.max(0, Math.round(performance.now() - recordStartMs));
    queue.push({ key, sound, offsetMs });
    emitState();
  }

  function stop() {
    clearPlaybackTimers();
    mode = 'idle';
    emitState();
  }

  function clear() {
    clearPlaybackTimers();
    queue.length = 0;
    mode = 'idle';
    emitState();
  }

  function play() {
    if (queue.length === 0) return;
    clearPlaybackTimers();
    mode = 'playing';
    emitState();

    const ordered = queue.slice();
    const lastOffset = ordered[ordered.length - 1].offsetMs;

    ordered.forEach((eventItem) => {
      const id = setTimeout(() => {
        pendingTimers.delete(id);
        onPlayEvent(eventItem);
      }, eventItem.offsetMs);
      pendingTimers.add(id);
    });

    const endId = setTimeout(() => {
      pendingTimers.delete(endId);
      mode = 'idle';
      emitState();
    }, lastOffset + 120);
    pendingTimers.add(endId);
  }

  return Object.freeze({
    startRecording,
    recordEvent,
    stop,
    clear,
    play,
    getSnapshot: () => ({ mode, count: queue.length, events: queue.slice() }),
  });
}
