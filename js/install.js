// "Install BoardCraft" banner. Shows on phones and tablets when BoardCraft is open in a browser
// rather than from the home screen. Android/Chrome gets a one-tap Install button; iPhone and iPad
// get the Share > Add to Home Screen steps, since Safari has no install prompt.
// Hidden for guests opening an RSVP link, once installed, and for 30 days after "Not now".
(function () {
  var KEY = "boardcraft:installDismissed";
  var SNOOZE_DAYS = 30;
  var deferredPrompt = null;

  function isStandalone() {
    return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  }
  function isIOS() {
    var ua = navigator.userAgent;
    return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  }
  function isMobile() {
    return isIOS() || /Android/i.test(navigator.userAgent);
  }
  function snoozed() {
    try {
      var t = parseInt(localStorage.getItem(KEY) || "0", 10);
      return t && Date.now() - t < SNOOZE_DAYS * 864e5;
    } catch (e) { return false; }
  }
  function snooze() {
    try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
  }
  function isGuestLink() {
    return /[?&]rsvp=/i.test(location.search);
  }

  function hide() {
    var el = document.getElementById("installBanner");
    if (el) el.classList.remove("show");
  }

  function show(mode) {
    if (document.getElementById("installBanner")) { document.getElementById("installBanner").classList.add("show"); return; }
    var el = document.createElement("div");
    el.id = "installBanner";
    el.className = "install-banner";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Install BoardCraft");
    var body = mode === "ios"
      ? '<p class="install-title">Add BoardCraft to your home screen</p>' +
        '<p class="install-text">Tap <b>Share</b> <span class="install-share" aria-hidden="true">' +
        '<svg viewBox="0 0 24 24" width="15" height="15"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 11v9h14v-9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</span> then <b>Add to Home Screen</b>. It opens full-screen, like an app, and works offline.</p>'
      : '<p class="install-title">Install BoardCraft</p>' +
        '<p class="install-text">Keep it on your home screen. It opens full-screen, like an app, and works offline.</p>';
    var actions = mode === "ios"
      ? '<button class="btn sm primary" data-act="ok">Got it</button>'
      : '<button class="btn sm primary" data-act="install">Install</button><button class="btn sm" data-act="later">Not now</button>';
    el.innerHTML = '<div class="install-icon"><img src="/img/icons/icon-192.png" alt=""></div>' +
      '<div class="install-body">' + body + '<div class="install-actions">' + actions + '</div></div>' +
      '<button class="install-close" data-act="later" aria-label="Close">&times;</button>';
    el.addEventListener("click", function (e) {
      var act = e.target.closest("[data-act]");
      if (!act) return;
      var a = act.getAttribute("data-act");
      if (a === "install" && deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(function (c) { if (c.outcome !== "accepted") snooze(); deferredPrompt = null; hide(); });
        return;
      }
      snooze();
      hide();
    });
    document.body.appendChild(el);
    requestAnimationFrame(function () { el.classList.add("show"); });
  }

  function eligible() {
    return isMobile() && !isStandalone() && !snoozed() && !isGuestLink();
  }

  // Android / Chrome: the browser tells us when the app can be installed.
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredPrompt = e;
    if (eligible()) setTimeout(function () { show("prompt"); }, 4000);
  });
  window.addEventListener("appinstalled", function () { snooze(); hide(); });

  // iPhone / iPad: Safari never fires that event, so show the instructions instead.
  window.addEventListener("load", function () {
    if (isIOS() && eligible()) setTimeout(function () { show("ios"); }, 4000);
  });
})();
