'use strict';

const THEME_STORAGE_KEY = 'theme';
const rootElement = document.documentElement;
const themeToggle = document.querySelector('#theme-toggle');
const menuToggle = document.querySelector('#menu-toggle');
const navList = document.querySelector('#primary-nav-list');
const projectDialog = document.querySelector('#project-dialog');
const dialogTitle = document.querySelector('#dialog-title');
const dialogSummary = document.querySelector('#dialog-summary');
const dialogClose = document.querySelector('#dialog-close');
const projectButtons = document.querySelectorAll('[data-project-title]');
const contactForm = document.querySelector('#contact-form');
const formStatus = document.querySelector('#form-status');

let lastDialogTrigger = null;

function readStoredTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'light' || saved === 'dark' ? saved : null;
  } catch {
    return null;
  }
}

function writeStoredTheme(theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage quota or privacy mode failures
  }
}

function getSystemTheme() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme) {
  rootElement.setAttribute('data-theme', theme);
  if (themeToggle) {
    const isDark = theme === 'dark';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.textContent = isDark ? 'Light Mode' : 'Dark Mode';
  }
}

function initTheme() {
  const initialTheme = readStoredTheme() ?? getSystemTheme();
  applyTheme(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = rootElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      writeStoredTheme(next);
    });
  }
}

function setMenuOpen(isOpen) {
  if (!menuToggle || !navList) return;
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  navList.classList.toggle('is-open', isOpen);
}

function initNavigation() {
  if (!menuToggle || !navList) return;

  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    setMenuOpen(!isOpen);
  });

  navList.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });
}

function initProjectDialog() {
  if (!projectDialog || !dialogTitle || !dialogSummary || !dialogClose) return;

  projectButtons.forEach((button) => {
    button.addEventListener('click', () => {
      lastDialogTrigger = button;
      dialogTitle.textContent = button.dataset.projectTitle ?? 'Project Details';
      dialogSummary.textContent = button.dataset.projectSummary ?? '';
      projectDialog.showModal();
      dialogClose.focus();
    });
  });

  dialogClose.addEventListener('click', () => {
    projectDialog.close();
  });

  projectDialog.addEventListener('close', () => {
    if (lastDialogTrigger) {
      lastDialogTrigger.focus();
      lastDialogTrigger = null;
    }
  });
}

function initContactForm() {
  if (!contactForm || !formStatus) return;

  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    formStatus.classList.remove('is-error');

    if (!contactForm.checkValidity()) {
      formStatus.classList.add('is-error');
      formStatus.textContent = 'Please complete all required fields with valid information.';
      const firstInvalid = contactForm.querySelector(':invalid');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const nameInput = contactForm.querySelector('#contact-name');
    const safeName = nameInput ? nameInput.value.trim() : 'visitor';
    formStatus.textContent = `Thank you, ${safeName}. Your message has been validated locally.`;
    contactForm.reset();
  });
}

initTheme();
initNavigation();
initProjectDialog();
initContactForm();
