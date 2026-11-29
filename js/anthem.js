/*
 * The anthem: background music for the invitation.
 *
 * Phones only allow sound after a tap, so the cover starts the song from the guest's
 * UNLOCK tap (and from OPEN YOUR INVITATION, for guests who come back already unlocked).
 * cover.js then opens the invitation on top of the cover page, so the music keeps playing.
 * Opened on its own, the invitation shows a sound button instead (body[data-anthem="button"]).
 *
 * Source: song.audioUrl if set (an MP3 in the repo), otherwise (or if the MP3 fails to load)
 * Apple's official 30-second preview of song.title by song.artist.
 * It plays once (song.loop: true repeats it); after it ends, the sound button plays it again.
 */
(function () {
  var song = (window.INVITE_CONFIG || {}).song || {};
  // Inside the cover's in-page invitation the cover owns the music.
  if (window.self !== window.top) return;
  if (!song.audioUrl && !(song.title && song.artist)) return;

  var label = song.title + ' · ' + song.artist;
  var buttonPage = document.body.getAttribute('data-anthem') === 'button';
  var audio = new Audio();
  audio.loop = !!song.loop;
  audio.preload = 'metadata'; // the song itself only downloads once the guest starts it

  var hasSource = false;   // the song's URL is known
  var wanted = false;      // the guest started the music and hasn't paused it
  var startedOnce = false;
  var creditUrl = '';
  var creditShown = false;

  var ICON_ON = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9.5 9.5 0 0 1 0 13"/></svg>';
  var ICON_OFF = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/></svg>';

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'anthem-btn';
  btn.setAttribute('aria-label', 'Music: ' + label);
  btn.hidden = true;
  btn.addEventListener('click', toggle);
  document.body.appendChild(btn);

  function render() {
    var on = wanted && (!hasSource || !audio.paused);
    btn.setAttribute('aria-pressed', String(on));
    btn.innerHTML = on ? ICON_ON : ICON_OFF;
    // Cover: the button appears once the music has started. Invitation on its own: as soon as there's a song.
    btn.hidden = buttonPage ? !hasSource : !startedOnce;
  }

  // A tiny silent WAV. When the guest taps before the song's URL has arrived, playing this
  // inside the tap is what lets iPhones start the real song on this element a moment later.
  function silentWavUrl() {
    var n = 800, buf = new ArrayBuffer(44 + n), v = new DataView(buf), k;
    function str(o, s) { for (var j = 0; j < s.length; j++) v.setUint8(o + j, s.charCodeAt(j)); }
    str(0, 'RIFF'); v.setUint32(4, 36 + n, true); str(8, 'WAVE'); str(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
    str(36, 'data'); v.setUint32(40, n, true);
    for (k = 0; k < n; k++) v.setUint8(44 + k, 128);
    return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  }

  function play() {
    var p;
    try { p = audio.play(); } catch (e) { p = null; }
    if (p && typeof p.then === 'function') p.then(onPlaying, onBlocked);
    else onPlaying();
    render();
  }
  function onPlaying() { render(); showCredit(); }
  function onBlocked() { wanted = false; render(); }

  // Call inside the guest's tap.
  function start() {
    if (wanted && hasSource && !audio.paused) return;
    wanted = true;
    startedOnce = true;
    if (hasSource) { play(); return; }
    audio.loop = false;
    audio.src = silentWavUrl();
    try { var p = audio.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
    render();
  }

  function toggle() {
    if (wanted && hasSource && !audio.paused) { wanted = false; audio.pause(); render(); }
    else start();
  }

  function setSource(url, credit) {
    creditUrl = credit || '';
    audio.loop = !!song.loop;
    audio.src = url;
    hasSource = true;
    if (wanted) play();
    render();
  }

  function showCredit() {
    if (creditShown || !hasSource) return;
    creditShown = true;
    var el = document.createElement('div');
    el.className = 'anthem-credit';
    el.setAttribute('role', 'status');
    el.innerHTML = '<span class="anthem-credit__note">NOW PLAYING</span><span class="anthem-credit__song"></span>' +
      (creditUrl ? '<a target="_blank" rel="noopener">Preview · Apple Music</a>' : '');
    el.querySelector('.anthem-credit__song').textContent = label;
    if (creditUrl) el.querySelector('a').href = creditUrl;
    document.body.appendChild(el);
    setTimeout(function () {
      el.classList.add('is-out');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 700);
    }, 6000);
  }

  function key(v) { return String(v || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }

  // Apple's iTunes Search API (JSONP), for the official 30-second preview.
  function lookupPreview() {
    var cb = '__anthemPreview' + Math.floor(Math.random() * 1e9);
    var s = document.createElement('script');
    window[cb] = function (data) {
      window[cb] = undefined;
      if (s.parentNode) s.parentNode.removeChild(s);
      var t = key(song.title), a = key(song.artist);
      var hit = ((data && data.results) || []).filter(function (r) {
        return r.previewUrl && key(r.artistName).indexOf(a) !== -1 && key(r.trackName).indexOf(t) === 0;
      })[0];
      if (hit) setSource(hit.previewUrl, hit.trackViewUrl);
    };
    s.async = true;
    s.src = 'https://itunes.apple.com/search?media=music&entity=song&limit=10&term=' +
      encodeURIComponent(song.artist + ' ' + song.title) + '&callback=' + cb;
    document.head.appendChild(s);
  }

  // Pause while the guest is in another app or tab; carry on when they come back.
  var resumeOnShow = false;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      resumeOnShow = wanted && hasSource && !audio.paused;
      if (resumeOnShow) audio.pause();
    } else if (resumeOnShow) {
      resumeOnShow = false;
      play();
    }
  });
  audio.addEventListener('play', render);
  audio.addEventListener('pause', render);
  // Played to the end (song.loop off): the button goes back to "off"; a tap plays it again from the start.
  audio.addEventListener('ended', function () {
    if (hasSource && audio.ended) { wanted = false; render(); }
  });
  // If the MP3 can't load, fall back to Apple's 30-second preview.
  var triedPreview = !song.audioUrl || !(song.title && song.artist);
  audio.addEventListener('error', function () {
    if (!hasSource) return; // the silent clip, not the song
    if (!triedPreview) { triedPreview = true; hasSource = false; lookupPreview(); render(); return; }
    wanted = false;
    render();
  });

  if (song.audioUrl) setSource(song.audioUrl, '');
  else lookupPreview();
  render();

  window.Anthem = {
    start: start,
    toggle: toggle,
    isPlaying: function () { return wanted && hasSource && !audio.paused; }
  };
})();
