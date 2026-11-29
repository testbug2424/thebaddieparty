/*
 * Soundtrack: a floating button that opens a small YouTube player.
 * The player is only created when the guest taps (phones block sound before a tap),
 * and closing it removes the player, which stops the song.
 */
(function () {
  var song = (window.INVITE_CONFIG || {}).song;
  if (!song || !song.youtubeId) return;

  var id = encodeURIComponent(song.youtubeId);
  var label = song.title + ' · ' + song.artist;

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
    '<a class="music-player__link" href="https://www.youtube.com/watch?v=' + id + '" target="_blank" rel="noopener">Not playing? Open on YouTube</a>';
  panel.querySelector('.music-player__title').textContent = label;

  function open() {
    var frame = panel.querySelector('.music-player__frame');
    frame.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1&rel=0" ' +
      'title="' + label.replace(/"/g, '&quot;') + '" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
    panel.hidden = false;
    btn.hidden = true;
    btn.setAttribute('aria-expanded', 'true');
    panel.querySelector('.music-player__close').focus();
  }
  function close() {
    panel.querySelector('.music-player__frame').innerHTML = ''; // removing the iframe stops the song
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
