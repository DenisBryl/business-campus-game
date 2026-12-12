// Addresses of the study server (Google Apps Script web apps, ending in /exec).
// MAIN: the real study table. TEST: a separate table for friends and trial runs.
const MAIN_API_URL = 'https://script.google.com/macros/s/AKfycbw-qgHWDn9Lh2UUSfFIXDSj3Maip9ThOwW9FGaDRP0TJ9VgH7Iapr2dlWAmWz8cofyS/exec';
const TEST_API_URL = 'PASTE_TEST_EXEC_URL_HERE';

// Test mode is switched by the link: ?test=1 turns it on, ?test=0 turns it off.
// The device remembers it, so "Заново" or the logo link keep the same mode.
(function () {
  let test = false;
  try {
    const flag = new URLSearchParams(location.search).get('test');
    if (flag !== null) localStorage.setItem('study-test-mode', flag === '1' ? '1' : '0');
    test = localStorage.getItem('study-test-mode') === '1';
  } catch (e) {}
  // In test mode without a test address nothing is sent at all, so the main table stays clean.
  window.STUDY_API_URL = test ? (TEST_API_URL.startsWith('https://') ? TEST_API_URL : 'about:blank') : MAIN_API_URL;
  if (test) document.addEventListener('DOMContentLoaded', function () {
    const badge = document.createElement('div');
    badge.textContent = 'TEST';
    badge.setAttribute('aria-hidden', 'true');
    badge.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:9999;padding:4px 8px;background:#c0392b;color:#fff;font:700 12px/1 monospace;pointer-events:none';
    document.body.appendChild(badge);
  });
})();
