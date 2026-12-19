/**
 * Drift-Free UTC ISO 8601 Countdown Engine.
 * Avoids cumulative setInterval drift by recalculating remaining ms
 * against Date.now() on every tick and aligning the next setTimeout
 * to the exact second boundary.
 */

const ISO_UTC_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/;

export function parseUtcIsoTarget(isoString) {
  if (typeof isoString !== 'string' || !ISO_UTC_REGEX.test(isoString.trim())) {
    throw new Error(`Expected strict UTC ISO 8601 timestamp (ending in Z), received: ${isoString}`);
  }
  const timestampMs = Date.parse(isoString.trim());
  if (Number.isNaN(timestampMs)) {
    throw new Error(`Invalid UTC ISO 8601 timestamp: ${isoString}`);
  }
  return timestampMs;
}

export function computeRemainingParts(remainingMs) {
  const clamped = Math.max(0, remainingMs);
  const totalSeconds = Math.floor(clamped / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, expired: clamped === 0 };
}

function pad2(value) {
  return String(value).padStart(2, '0');
}

export function formatCountdown(parts) {
  return `${pad2(parts.days)}d ${pad2(parts.hours)}h ${pad2(parts.minutes)}m ${pad2(parts.seconds)}s`;
}

export function startCountdown(targetElement) {
  if (!targetElement) return { stop: () => {} };

  const targetMs = parseUtcIsoTarget(targetElement.getAttribute('datetime'));
  let timerId = null;
  let stopped = false;

  function renderAndSchedule() {
    if (stopped) return;
    const remainingMs = targetMs - Date.now();
    const parts = computeRemainingParts(remainingMs);
    targetElement.textContent = parts.expired
      ? '00d 00h 00m 00s — Event Live'
      : formatCountdown(parts);

    if (parts.expired) {
      timerId = null;
      return;
    }

    const delayMs = remainingMs % 1000 || 1000;
    timerId = setTimeout(renderAndSchedule, delayMs);
  }

  renderAndSchedule();

  return Object.freeze({
    stop() {
      stopped = true;
      if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      }
    },
  });
}

const autoTarget = document.querySelector('#event-countdown[datetime]');
if (autoTarget) {
  const controller = startCountdown(autoTarget);
  window.addEventListener('pagehide', () => controller.stop(), { once: true });
}
