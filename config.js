// Address of the study server (Google Apps Script web app, ending in /exec).
window.STUDY_API_URL = 'https://script.google.com/macros/s/AKfycbw-qgHWDn9Lh2UUSfFIXDSj3Maip9ThOwW9FGaDRP0TJ9VgH7Iapr2dlWAmWz8cofyS/exec';

// Test run for friends: open the link with ?test=1. Nothing is sent to the server then:
// the group is picked at random in the browser and nothing is written to the table.
// The device remembers it ("Заново" and the logo keep it); ?test=0 switches back.
(function () {
  try {
    const flag = new URLSearchParams(location.search).get('test');
    if (flag !== null) localStorage.setItem('study-test-mode', flag === '1' ? '1' : '0');
    window.STUDY_TEST_MODE = localStorage.getItem('study-test-mode') === '1';
  } catch (e) { window.STUDY_TEST_MODE = false; }
  if (window.STUDY_TEST_MODE) document.addEventListener('DOMContentLoaded', function () {
    const badge = document.createElement('div');
    badge.textContent = 'TEST: ответы не сохраняются';
    badge.setAttribute('aria-hidden', 'true');
    badge.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:9999;padding:4px 8px;background:#c0392b;color:#fff;font:700 12px/1 monospace;pointer-events:none';
    document.body.appendChild(badge);
  });
})();
