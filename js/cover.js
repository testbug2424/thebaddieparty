(function () {
  var cfg = window.INVITE_CONFIG;
  var KEY = 'feral-affair-unlocked';
  var form = document.getElementById('gate');
  var input = document.getElementById('pw');
  var error = document.getElementById('pw-error');
  var unlocked = document.getElementById('unlocked');
  var openLink = unlocked.querySelector('a');

  function norm(v) { return String(v || '').replace(/\s+/g, '').toUpperCase(); }

  // Phones only allow sound inside a tap: start the anthem from UNLOCK / OPEN YOUR INVITATION.
  function startAnthem() { if (window.Anthem) window.Anthem.start(); }

  function showUnlocked() {
    form.hidden = true;
    unlocked.hidden = false;
    openLink.focus();
  }

  try { if (sessionStorage.getItem(KEY) === '1') showUnlocked(); } catch (e) {}

  input.addEventListener('input', function () { error.hidden = true; });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = norm(cfg.passcode) !== '' && norm(input.value) === norm(cfg.passcode);
    if (!ok) {
      error.hidden = false;
      form.classList.remove('shake');
      void form.offsetWidth; // restart animation
      form.classList.add('shake');
      input.select();
      return;
    }
    try { sessionStorage.setItem(KEY, '1'); } catch (e2) {}
    startAnthem();
    showUnlocked();
  });

  /* ---------- the invitation opens on top of the cover, so the anthem keeps playing ---------- */
  var stage = null;

  function openStage() {
    if (!stage) {
      stage = document.createElement('iframe');
      stage.className = 'stage';
      stage.title = 'Your invitation';
      stage.addEventListener('load', function () {
        stage.classList.add('is-in');
        try { stage.focus(); } catch (err) {}
      });
      stage.src = openLink.getAttribute('href');
      document.body.appendChild(stage);
    }
    stage.hidden = false;
    document.documentElement.classList.add('stage-open');
    if (!(history.state && history.state.stage)) {
      try { history.pushState({ stage: 1 }, '', '#invitation'); } catch (err) {}
    }
  }

  function closeStage() {
    if (!stage || stage.hidden) return;
    stage.hidden = true; // kept loaded, so reopening is instant and the RSVP form keeps its state
    document.documentElement.classList.remove('stage-open');
    openLink.focus();
  }

  openLink.addEventListener('click', function (e) {
    // Let "open in new tab" clicks through as a normal link.
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    startAnthem();
    openStage();
  });

  // The phone's back button closes the invitation and returns to the cover (the music carries on).
  window.addEventListener('popstate', function () {
    if (history.state && history.state.stage) openStage();
    else closeStage();
  });

  // A reload while the invitation was open lands back on the cover.
  if (location.hash === '#invitation') {
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  }
})();
