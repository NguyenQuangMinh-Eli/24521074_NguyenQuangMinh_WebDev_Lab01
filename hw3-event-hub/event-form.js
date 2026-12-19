/**
 * Resilient Registration Form State Machine.
 * Transitions: IDLE -> SUBMITTING -> SUCCESS | ERROR
 * Includes strict double-submit lock and XSS-safe input sanitization
 * rendered exclusively via textContent.
 */

const ALLOWED_TRANSITIONS = Object.freeze({
  idle: new Set(['submitting']),
  submitting: new Set(['success', 'error']),
  success: new Set(['idle']),
  error: new Set(['idle', 'submitting']),
});

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function sanitizeText(rawValue, maxLength = 120) {
  if (typeof rawValue !== 'string') return '';
  return rawValue
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

function createFormStateMachine(onChange) {
  let state = 'idle';

  function transition(nextState) {
    const allowed = ALLOWED_TRANSITIONS[state];
    if (!allowed || !allowed.has(nextState)) {
      return false;
    }
    state = nextState;
    onChange(state);
    return true;
  }

  return Object.freeze({
    getState: () => state,
    transition,
  });
}

function simulateRegistrationRequest(payload) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (payload.email.endsWith('.invalid')) {
        reject(new Error('Email domain could not be verified. Please use a valid address.'));
        return;
      }
      resolve({ confirmationId: `EVT-${Date.now().toString(36).toUpperCase()}` });
    }, 600);
  });
}

const form = document.querySelector('#registration-form');
const nameInput = document.querySelector('#attendee-name');
const emailInput = document.querySelector('#attendee-email');
const noteInput = document.querySelector('#attendee-note');
const submitBtn = document.querySelector('#submit-btn');
const resetBtn = document.querySelector('#reset-btn');
const stateBadge = document.querySelector('#form-state-badge');
const statusEl = document.querySelector('#form-status');

if (form && nameInput && emailInput && noteInput && submitBtn && resetBtn && stateBadge && statusEl) {
  const fsm = createFormStateMachine((currentState) => {
    const isSubmitting = currentState === 'submitting';
    form.setAttribute('data-state', currentState);
    form.setAttribute('aria-busy', String(isSubmitting));
    submitBtn.disabled = isSubmitting;
    submitBtn.textContent = isSubmitting ? 'Submitting...' : 'Register Now';
    stateBadge.textContent = `State: ${currentState.toUpperCase()}`;
  });

  function setStatusMessage(message) {
    statusEl.textContent = message;
  }

  function resetToIdle() {
    if (fsm.getState() === 'submitting') return;
    form.reset();
    if (fsm.getState() !== 'idle') {
      fsm.transition('idle');
    }
    setStatusMessage('');
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    // Double-submit guard: reject concurrent submissions while in-flight
    if (fsm.getState() === 'submitting') return;

    const cleanName = sanitizeText(nameInput.value, 80);
    const cleanEmail = sanitizeText(emailInput.value, 120);
    const cleanNote = sanitizeText(noteInput.value, 120);

    if (cleanName.length < 2) {
      if (fsm.getState() === 'idle') {
        fsm.transition('submitting');
      }
      fsm.transition('error');
      setStatusMessage('Please enter your full name (at least 2 characters).');
      nameInput.focus();
      return;
    }

    if (!EMAIL_PATTERN.test(cleanEmail)) {
      if (fsm.getState() === 'idle') {
        fsm.transition('submitting');
      }
      fsm.transition('error');
      setStatusMessage('Please enter a valid email address.');
      emailInput.focus();
      return;
    }

    if (!fsm.transition('submitting')) return;
    setStatusMessage('Submitting your registration safely...');

    try {
      const result = await simulateRegistrationRequest({
        name: cleanName,
        email: cleanEmail,
        note: cleanNote,
      });
      fsm.transition('success');
      const noteSuffix = cleanNote ? ` Topic: "${cleanNote}".` : '';
      setStatusMessage(
        `Registered ${cleanName} (${cleanEmail}). Ref: ${result.confirmationId}.${noteSuffix}`,
      );
      form.reset();
    } catch (error) {
      fsm.transition('error');
      setStatusMessage(error instanceof Error ? error.message : 'Registration failed. Please retry.');
    }
  });

  resetBtn.addEventListener('click', resetToIdle);
}
