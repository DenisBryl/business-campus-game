// Address of the study server (Google Apps Script web app, ending in /exec).
window.STUDY_API_URL = 'https://script.google.com/macros/s/AKfycbw-qgHWDn9Lh2UUSfFIXDSj3Maip9ThOwW9FGaDRP0TJ9VgH7Iapr2dlWAmWz8cofyS/exec';

// Test run for friends: open the link with ?test=1. Nothing is sent to the server then:
// the group is picked at random in the browser and nothing is written to the table.
// Only the link decides: the ordinary link always runs the real study.
(function () {
  let test = false;
  try {
    test = new URLSearchParams(location.search).get('test') === '1';
    // Earlier versions remembered test mode on the device. Drop that flag and the test session
    // it may have left in the real study's place, so the ordinary link starts clean.
    const legacy = localStorage.getItem('study-test-mode');
    if (legacy !== null) {
      if (legacy === '1') {
        localStorage.removeItem('business-study-session-v19');
        localStorage.removeItem('business-study-assignment-v11');
      }
      localStorage.removeItem('study-test-mode');
    }
  } catch (e) {}
  window.STUDY_TEST_MODE = test;
  if (test) document.addEventListener('DOMContentLoaded', function () {
    const badge = document.createElement('div');
    badge.textContent = 'TEST: ответы не сохраняются';
    badge.setAttribute('aria-hidden', 'true');
    badge.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:9999;padding:4px 8px;background:#c0392b;color:#fff;font:700 12px/1 monospace;pointer-events:none';
    document.body.appendChild(badge);
    // the logo link leads back to the start page: keep it in test mode
    const brand = document.querySelector('.brand');
    if (brand) brand.setAttribute('href', './?test=1');
  });
})();
