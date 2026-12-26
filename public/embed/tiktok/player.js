/*
 * Hosted TikTok embed page for FaithScroll's native apps. A React Native WebView cannot establish a real
 * HTTP(S) origin by loading inline HTML (`loadHTMLString:baseURL:` on iOS never actually serves anything at
 * that baseURL), and TikTok's embed player silently refuses to respond when it is not. This page exists so the
 * native WebView can navigate to a genuine, served URL instead -- exactly the same shape of fix the web app
 * already uses successfully (EmbedPlayer.web.tsx embeds TikTok's iframe directly inside the real, served
 * faithscroll-app.pages.dev page, never via loadHTMLString). Nothing here reads or stores anything about the
 * person watching: one query string in, the TikTok iframe, and the same play/pause/mute event bridge the app
 * already speaks to the TikTok embed player everywhere else.
 */
(function () {
  'use strict';

  function post(o) {
    try { window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify(o)); } catch (e) { /* no bridge (plain browser preview) */ }
  }

  var TIKTOK_ORIGIN = 'https://www.tiktok.com';
  var ID_RE = /^\d{8,25}$/;

  var params;
  try { params = new URLSearchParams(window.location.search); } catch (e) { params = null; }
  var id = (params && params.get('id')) || '';
  var loop = !!params && params.get('loop') === '1';

  // Validate the incoming video id before it ever reaches a URL: only digits, TikTok's own id shape. Anything
  // else is refused outright -- no arbitrary string ever becomes part of a src we create.
  if (!ID_RE.test(id)) {
    post({ p: 'tt', t: 'onPlayerError', v: { errorCode: 'bad-id', errorType: 'Invalid or missing TikTok video id.' } });
    return;
  }

  // Same documented query parameters FaithScroll's native TikTok provider already sends.
  var q = new URLSearchParams({
    controls: '1',
    loop: loop ? '1' : '0',
    autoplay: '0',
    music_info: '1',
    description: '1',
    rel: '0',
    native_context_menu: '0',
    closed_caption: '1',
  });
  var src = 'https://www.tiktok.com/player/v1/' + encodeURIComponent(id) + '?' + q.toString();

  var f = document.createElement('iframe');
  f.id = 'f';
  f.setAttribute('allow', 'autoplay; fullscreen; encrypted-media; picture-in-picture');
  f.setAttribute('allowfullscreen', '');
  f.src = src; // the only navigation this page ever performs; never driven by anything but the validated id above
  document.body.appendChild(f);

  var watchdog = null;
  var gotPlayerMsg = false;

  function onFrameError() {
    post({ p: 'tt', t: 'onPlayerError', v: { errorCode: 'frame-network', errorType: 'TikTok\u2019s player frame failed to load (network error).' } });
  }
  function onFrameLoad() {
    f.style.display = 'block';
    watchdog = setTimeout(function () {
      if (!gotPlayerMsg) {
        post({
          p: 'tt',
          t: 'onPlayerError',
          v: {
            errorCode: 'frame-silent',
            errorType: 'TikTok\u2019s player loaded but never responded at all \u2014 not even its own usual rate\u2011limit message. This is not an app problem. Wait and try again later, or open it directly on TikTok.',
          },
        });
      }
    }, 6000);
  }
  f.addEventListener('load', onFrameLoad);
  f.addEventListener('error', onFrameError);

  window.addEventListener('message', function (e) {
    // Only ever trust messages that genuinely came from TikTok's own player origin -- never '*', never any
    // other origin, so a substituted or malicious frame can never inject a fake player event.
    if (e.origin !== TIKTOK_ORIGIN) return;
    var d = e.data;
    if (typeof d === 'string') {
      try { d = JSON.parse(d); } catch (x) { return; }
    }
    if (d && d['x-tiktok-player']) {
      gotPlayerMsg = true;
      if (watchdog) { clearTimeout(watchdog); watchdog = null; }
      post({ p: 'tt', t: d.type, v: d.value });
    }
  });

  // Called by the native provider's commandScript (`window.__fsCmd('play' | 'pause' | 'mute' | 'unmute')`).
  window.__fsCmd = function (c) {
    var t = { play: 'play', pause: 'pause', mute: 'mute', unmute: 'unMute' }[c];
    if (!t || !f.contentWindow) return;
    // Target origin pinned to TikTok's real player origin -- never '*' -- so the command can only ever reach
    // the genuine TikTok iframe, not whatever else might end up in this frame.
    f.contentWindow.postMessage({ 'x-tiktok-player': true, type: t, value: undefined }, TIKTOK_ORIGIN);
  };
})();
