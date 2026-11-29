/*
 * Soundtrack: a floating button that opens a small YouTube player.
 *
 * Phones (iPhone above all) don't let a page start sound inside a YouTube player:
 * the guest has to tap ▶ on the video itself. So the player says so when the song
 * hasn't started on its own. If YouTube refuses to play a video on other sites,
 * the player moves on to the next id in `backupIds`, then says so if none will play.
 * Closing the player destroys it, which stops the song.
 */
(function () {
  var song = (window.INVITE_CONFIG || {}).song;
  if (!song || !song.youtubeId) return;

  var ids = [song.youtubeId].concat(song.backupIds || []).filter(Boolean).map(String);
  var idx = 0;
  var label = song.title + ' · ' + song.artist;
  function watchUrl() { return 'https://www.youtube.com/watch?v=' + encodeURIComponent(ids[idx]); }

  var note = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
    'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/>' +
    '<circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>';

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'music-btn';
  btn.setAttribute('aria-label', 'Play the anthem: ' + label);
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'music-player');
  btn.innerHTML = note;

  var panel = document.createElement('div');
  panel.id = 'music-player';
  panel.className = 'music-player';
  panel.setAttribute('role', 'region');
  panel.setAttribute('aria-label', 'Soundtrack');
  panel.hidden = true;
  panel.innerHTML =
    '<div class="music-player__head">' +
      '<div><div class="music-player__kicker">THE ANTHEM</div>' +
      '<div class="music-player__title"></div></div>' +
      '<button type="button" class="music-player__close" aria-label="Stop and close the player">' +
        '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
      '</button>' +
    '</div>' +
    '<div class="music-player__frame"></div>' +
    '<p class="music-player__status" role="status" hidden></p>' +
    '<a class="music-player__link" target="_blank" rel="noopener">Open on YouTube</a>';
  panel.querySelector('.music-player__title').textContent = label;

  var frame = panel.querySelector('.music-player__frame');
  var status = panel.querySelector('.music-player__status');
  var link = panel.querySelector('.music-player__link');
  var player = null, playing = false, hintTimer = null;
  link.href = watchUrl();

  function setStatus(msg) { status.textContent = msg || ''; status.hidden = !msg; }

  function hintSoon() {
    clearTimeout(hintTimer);
    // Desktop browsers start the song from the tap on the music button; phones don't.
    hintTimer = setTimeout(function () {
      if (!playing && !panel.hidden) setStatus('Tap ▶ on the video to start the song.');
    }, 2000);
  }

  // Load YouTube's player API once, only when a guest first opens the player.
  var apiWaiting = [];
  function withApi(cb) {
    if (window.YT && window.YT.Player) { cb(); return; }
    apiWaiting.push(cb);
    if (apiWaiting.length > 1) return;
    var prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (typeof prev === 'function') prev();
      var list = apiWaiting; apiWaiting = [];
      list.forEach(function (f) { f(); });
    };
    var s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.async = true;
    s.onerror = function () {
      apiWaiting = [];
      setStatus('The player couldn’t load. Tap “Open on YouTube” below.');
    };
    document.head.appendChild(s);
  }

  function onError(e) {
    var code = e.data;
    var refused = code === 101 || code === 150 || code === 152 || code === 153;
    if ((refused || code === 100) && idx < ids.length - 1) {
      idx++; // try the backup upload
      link.href = watchUrl();
      e.target.loadVideoById(ids[idx]);
      hintSoon();
      return;
    }
    clearTimeout(hintTimer);
    if (code === 100) setStatus('This video was removed from YouTube.');
    else if (refused) setStatus('YouTube won’t play this video here. Tap “Open on YouTube” below.');
    else setStatus('The song couldn’t load. Tap “Open on YouTube” below.');
  }

  function open() {
    panel.hidden = false;
    btn.hidden = true;
    btn.setAttribute('aria-expanded', 'true');
    panel.querySelector('.music-player__close').focus();
    setStatus('Loading the anthem…');

    withApi(function () {
      if (panel.hidden || player) return; // closed while the API was loading
      var mount = document.createElement('div');
      frame.appendChild(mount);
      player = new window.YT.Player(mount, {
        host: 'https://www.youtube-nocookie.com',
        videoId: ids[idx],
        width: '100%',
        height: '100%',
        playerVars: { autoplay: 1, playsinline: 1, rel: 0 },
        events: {
          onReady: function (e) {
            setStatus('');
            try { e.target.playVideo(); } catch (err) {}
            hintSoon();
          },
          onStateChange: function (e) {
            if (e.data === window.YT.PlayerState.PLAYING) { playing = true; clearTimeout(hintTimer); setStatus(''); }
          },
          onError: onError
        }
      });
    });
  }

  function close() {
    clearTimeout(hintTimer);
    if (player && player.destroy) { try { player.destroy(); } catch (e) {} }
    player = null;
    playing = false;
    frame.innerHTML = '';
    setStatus('');
    panel.hidden = true;
    btn.hidden = false;
    btn.setAttribute('aria-expanded', 'false');
    btn.focus();
  }

  btn.addEventListener('click', open);
  panel.querySelector('.music-player__close').addEventListener('click', close);

  document.body.appendChild(btn);
  document.body.appendChild(panel);
})();
