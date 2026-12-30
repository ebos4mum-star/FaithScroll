/* Sandbox host for third-party embeds (TikTok, Instagram, Facebook). Loaded in an iframe WITHOUT allow-same-origin, so it runs in an opaque
   origin and cannot read FaithScroll's storage, cookies or DOM. The page to show arrives in the URL fragment; the parent controls it by postMessage. */
(function () {
  try {
    var cfg = JSON.parse(decodeURIComponent(escape(atob(location.hash.slice(1).replace(/-/g, '+').replace(/_/g, '/')))));
    var origin = cfg.o, token = cfg.t;
    window.ReactNativeWebView = { postMessage: function (d) { parent.postMessage({ fsEmbed: token, d: d }, origin); } };
    document.open(); document.write(cfg.h); document.close();
    // registered after document.open(), which clears listeners that were attached to the window before it
    window.addEventListener('message', function (e) {
      if (e.source !== parent || !e.data || typeof e.data.fsCmd !== 'string') return;
      if (!/^(play|pause|mute|unmute)$/.test(e.data.fsCmd)) return;
      if (window.__fsCmd) window.__fsCmd(e.data.fsCmd);
    });
  } catch (err) { /* nothing to show */ }
})();
