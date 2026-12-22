/* X06-ux-flows/11, X04-web-platform/6, 38-player-rest/3: the update message for a browser the app cannot run in. A classic ES5
   script: index.html loads it at the end of <body>, so it runs before the app's module script, in every browser, old ones too.
   index.html already holds the message in Arabic and English, hidden (scripts/index-boot.mjs writes it from packages/i18n); this
   file only shows it, and holds no text. It shows it when:
   - the browser lacks what the build needs (module scripts, Promise.allSettled, structuredClone: the entry bundle calls both);
   - the app's module script fails to load (an error event on a <script type="module">);
   - the page has loaded and the app has still not drawn (the splash is still in #root) MOUNT_GRACE_MS later.
   React empties #root when it first draws the app; the message is inside the splash, so it can never cover the app.
   ES5 only (scripts/boot-js.test.mjs checks the syntax). */
(function (window, document) {
  "use strict";

  // After the page's load event every script of the page has run; this is how long React then has to draw.
  var MOUNT_GRACE_MS = 5000;

  var splash = document.getElementById("win-boot");
  var message = document.getElementById("win-boot-update");
  if (!splash || !message) return;

  // Yazan 14 Dec 2026 (switch app_loader_art): the splash shows the WIN CARD CLUB picture unless the server's last answer this device
  // kept (src/platform/appLoader.ts rememberPrefs, key PREFS_KEY) said off; then, and under the update message, the plain splash.
  var PREFS_KEY = "win.appLoader.prefs";
  var PLAIN_CLASS = "win-boot-plain";
  function plain() {
    if ((" " + splash.className + " ").indexOf(" " + PLAIN_CLASS + " ") < 0) splash.className += " " + PLAIN_CLASS;
  }
  try {
    var kept = JSON.parse(window.localStorage.getItem(PREFS_KEY) || "null");
    if (kept && kept.art === false) plain();
  } catch (e) {
    // no storage, or a kept value that is not JSON: the default, the picture
  }

  function splashShown() {
    return splash.parentNode !== null;
  }

  function showMessage() {
    if (splashShown()) {
      plain();
      message.removeAttribute("hidden");
    }
  }

  function supported() {
    var script = window.HTMLScriptElement;
    return !!(
      script &&
      script.prototype &&
      "noModule" in script.prototype &&
      window.Promise &&
      typeof window.Promise.allSettled === "function" &&
      typeof window.structuredClone === "function"
    );
  }

  if (!supported()) {
    showMessage();
    return;
  }

  // A script's load error does not bubble; the capture phase on window sees it.
  window.addEventListener(
    "error",
    function (event) {
      var target = event && event.target;
      if (target && target.tagName === "SCRIPT" && target.type === "module") showMessage();
    },
    true
  );

  function waitForApp() {
    window.setTimeout(function () {
      if (splashShown()) showMessage();
    }, MOUNT_GRACE_MS);
  }

  if (document.readyState === "complete") waitForApp();
  else window.addEventListener("load", waitForApp);
})(window, document);
