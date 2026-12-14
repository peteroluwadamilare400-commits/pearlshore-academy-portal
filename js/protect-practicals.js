(() => {
  "use strict";

  const isAppleDevice = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || "");

  function blockDeveloperShortcuts(event) {
    const key = (event.key || "").toLowerCase();
    const primary = isAppleDevice ? event.metaKey : event.ctrlKey;
    const primaryAndShift = primary && event.shiftKey;

    const blocked =
      key === "f12" ||
      (primaryAndShift && ["i", "j", "c"].includes(key)) ||
      (primary && ["u", "s"].includes(key));

    if (!blocked) return;

    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === "function") {
      event.stopImmediatePropagation();
    }
  }

  document.addEventListener("keydown", blockDeveloperShortcuts, true);
})();
