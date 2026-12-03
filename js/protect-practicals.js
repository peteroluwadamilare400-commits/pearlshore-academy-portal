/*
 * Lightweight deterrent for practical lesson pages.
 *
 * This only blocks common browser keyboard shortcuts. It cannot secure lesson
 * content from a visitor who can inspect the page, disable JavaScript, or use
 * browser menus. Keep lesson access control and sensitive content server-side.
 */
(() => {
  'use strict';

  const isAppleDevice = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || '');
  const primaryModifier = isAppleDevice ? event => event.metaKey : event => event.ctrlKey;

  function blockDeveloperShortcuts(event) {
    const key = event.key.toLowerCase();
    const primary = primaryModifier(event);
    const primaryAndShift = primary && event.shiftKey;

    const blocked =
      event.key === 'F12' ||
      (primaryAndShift && ['i', 'j', 'c'].includes(key)) ||
      (primary && ['u', 's'].includes(key));

    if (!blocked) return;

    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === 'function') {
      event.stopImmediatePropagation();
    }
  }

  // Capture early so page-level handlers do not accidentally trigger these actions.
  document.addEventListener('keydown', blockDeveloperShortcuts, true);
})();
