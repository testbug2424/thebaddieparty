(function () {
  var cfg = window.INVITE_CONFIG;
  var STORE = 'feral-affair-rsvp-v2';
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- paw icon (gold pads, red claws) ---------- */
  function paw(size) {
    return '<svg aria-hidden="true" width="' + size + '" height="' + size + '" viewBox="0 -1 24 25" style="display:block">' +
      '<g fill="#C8243A"><path d="M3.73 8.22 Q3.0 6.2 2.77 4.47 Q4.2 5.9 5.01 7.64 Z"/><path d="M8.58 3.43 Q8.5 1.4 8.74 -0.43 Q9.8 1.3 9.96 3.23 Z"/>' +
      '<path d="M14.04 3.23 Q14.2 1.3 15.26 -0.43 Q15.5 1.4 15.42 3.43 Z"/><path d="M18.99 7.64 Q19.8 5.9 21.23 4.47 Q21.0 6.2 20.27 8.22 Z"/></g>' +
      '<g fill="#E2C27D"><ellipse cx="12" cy="16.2" rx="5.2" ry="4.3"/><ellipse cx="5.6" cy="10.6" rx="2" ry="2.6" transform="rotate(-25 5.6 10.6)"/>' +
      '<ellipse cx="9.6" cy="6.4" rx="2.1" ry="2.8" transform="rotate(-8 9.6 6.4)"/><ellipse cx="14.4" cy="6.4" rx="2.1" ry="2.8" transform="rotate(8 14.4 6.4)"/>' +
      '<ellipse cx="18.4" cy="10.6" rx="2" ry="2.6" transform="rotate(25 18.4 10.6)"/></g></svg>';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  $$('[data-paw]').forEach(function (el) { el.outerHTML = paw(+el.getAttribute('data-paw')); });

  /* ---------- event details ---------- */
  $$('[data-bind]').forEach(function (el) { el.textContent = cfg.event[el.getAttribute('data-bind')] || ''; });
  var ev = cfg.event;
  var mapsHref = ev.mapsUrl
    || (ev.address ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(ev.venue + ', ' + ev.address) : '');
  if (mapsHref) {
    $('#maps').href = mapsHref;
  } else {
    // No reliable location yet: never send guests to a guessed pin.
    $('#maps').hidden = true;
    $('#maps').parentNode.style.gridTemplateColumns = '1fr';
  }
  if (ev.address) {
    var addr = document.createElement('small');
    addr.textContent = ev.address;
    $('[data-bind="venue"]').parentNode.appendChild(addr);
  }

  /* ---------- baddies of the month ---------- */
  var veiled = !!cfg.surpriseMode;
  var meter = '<div class="baddie__meter-label">BADDIE METER</div>' +
    '<div class="meter" role="img" aria-label="Baddie meter: 5 out of 5">' + [1, 2, 3, 4, 5].map(function () { return paw(20); }).join('') + '</div>';
  $('#baddies').innerHTML = cfg.baddies.map(function (b, i) {
    var names = '<div class="baddie__nick">' + esc(b.nick) + '</div><div class="baddie__name">' + esc(b.name) + '</div>';
    var inner, who;
    if (veiled) {
      // Scratch-off: the photo sits under a canvas foil and only shows once she's revealed.
      inner = (b.photo ? '<img src="' + esc(b.photo) + '" alt="' + esc(b.name) + '" hidden>' : '') +
        '<canvas class="baddie__foil" data-foil="' + i + '" tabindex="0" role="img" ' +
        'aria-label="Classified file. Scratch to reveal who she is, or press Enter."></canvas>';
      who = '<div class="baddie__who" hidden>' + names + '</div><div class="baddie__hint">Scratch the file</div>';
    } else {
      inner = b.photo ? '<img src="' + esc(b.photo) + '" alt="' + esc(b.name) + '" loading="lazy">' : '[Photo]';
      who = names;
    }
    return '<li class="baddie">' +
      '<div class="baddie__photo"><div class="baddie__inner">' + inner + '</div></div>' +
      who + meter +
      '<div class="baddie__role">' + esc(b.role) + '</div></li>';
  }).join('');
  if (veiled) setupFoils();

  /* ---------- scratch-off foil ---------- */
  function setupFoils() {
    var BRUSH = 30;

    function reveal(card) {
      if (card.classList.contains('is-revealed')) return;
      card.classList.add('is-revealed');
      var img = $('img', card); if (img) img.hidden = false;
      $('.baddie__who', card).hidden = false;
      $('.baddie__hint', card).hidden = true;
      var foil = $('.baddie__foil', card);
      foil.setAttribute('tabindex', '-1');
      foil.setAttribute('aria-hidden', 'true');
    }

    function paint(foil) {
      var card = foil.closest('.baddie');
      if (card.classList.contains('is-revealed') || foil._scratched) return;
      var b = cfg.baddies[+foil.getAttribute('data-foil')];
      var w = foil.clientWidth || 160, h = foil.clientHeight || 158;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      foil.width = Math.round(w * dpr); foil.height = Math.round(h * dpr);
      var c = foil.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = '#0D0B0A'; c.fillRect(0, 0, w, h);
      function stamp() {
        var g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)');
        c.fillStyle = g; c.fillRect(0, 0, w, h);
        c.save(); c.translate(w / 2, h / 2); c.rotate(-Math.PI / 4);
        c.font = '600 19px Cinzel, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.shadowColor = 'rgba(0,0,0,0.8)'; c.shadowBlur = 6; c.fillStyle = 'rgba(224,24,47,0.92)';
        if ('letterSpacing' in c) c.letterSpacing = '4px';
        c.fillText('CLASSIFIED', 0, 0); c.restore();
      }
      if (!b.shadow) { stamp(); return; }
      var img = new Image();
      img.onload = function () {
        if (foil._scratched || card.classList.contains('is-revealed')) return;
        var s = Math.max(w / img.naturalWidth, h / img.naturalHeight), dw = img.naturalWidth * s, dh = img.naturalHeight * s;
        c.drawImage(img, (w - dw) / 2, (h - dh) * 0.12, dw, dh); // same crop as the photo: center 12%
        stamp();
      };
      img.onerror = stamp;
      img.src = b.shadow;
    }

    function clearedEnough(foil) {
      try {
        var d = foil.getContext('2d').getImageData(0, 0, foil.width, foil.height).data, n = 0, clear = 0;
        for (var k = 3; k < d.length; k += 64) { n++; if (d[k] < 40) clear++; }
        return clear / n > 0.5;
      } catch (e) { return (foil._moves || 0) > 70; }
    }

    $$('.baddie__foil').forEach(function (foil) {
      var card = foil.closest('.baddie'), last = null, dragging = false;
      function scratch(e) {
        var r = foil.getBoundingClientRect(), p = { x: e.clientX - r.left, y: e.clientY - r.top };
        var c = foil.getContext('2d');
        c.globalCompositeOperation = 'destination-out';
        c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = BRUSH;
        c.beginPath();
        if (last) { c.moveTo(last.x, last.y); c.lineTo(p.x, p.y); c.stroke(); }
        else { c.arc(p.x, p.y, BRUSH / 2, 0, Math.PI * 2); c.fill(); }
        last = p; foil._scratched = true; foil._moves = (foil._moves || 0) + 1;
        if (foil._moves % 8 === 0 && clearedEnough(foil)) reveal(card);
      }
      foil.addEventListener('pointerdown', function (e) {
        dragging = true; last = null;
        try { foil.setPointerCapture(e.pointerId); } catch (err) {}
        scratch(e);
      });
      foil.addEventListener('pointermove', function (e) { if (dragging) { e.preventDefault(); scratch(e); } });
      function end() { if (!dragging) return; dragging = false; last = null; if (clearedEnough(foil)) reveal(card); }
      foil.addEventListener('pointerup', end);
      foil.addEventListener('pointercancel', end);
      // Keyboard and screen-reader users can't scratch: Enter or Space reveals.
      foil.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(card); }
      });
    });

    function paintAll() { $$('.baddie__foil').forEach(paint); }
    paintAll();
    // Repaint once Cinzel has loaded so the stamp uses the real font (only foils nobody has touched).
    if (document.fonts && document.fonts.load) document.fonts.load('600 19px Cinzel').then(paintAll, function () {});
    var resizeTimer;
    window.addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(paintAll, 150); });
  }

  /* ---------- poison copy ---------- */
  $$('.poison').forEach(function (btn) {
    var p = cfg.poisons[btn.getAttribute('data-poison')];
    $('.poison__name', btn).textContent = p.name;
    $('.poison__dish', btn).textContent = p.dish;
    var img = $('.poison__img', btn);
    if (p.photo) { img.src = p.photo; img.alt = p.dish; } else { img.remove(); }
  });

  /* ---------- RSVP ---------- */
  var state = { name: '', rsvp: null, poison: null, locked: false, sending: false };
  var form = $('#rsvp-form');
  var nameInput = $('#agent');
  var err = $('#rsvp-error');
  var submitBtn = $('#rsvp-submit');
  var modal = $('#modal');
  var lastFocus = null;

  try {
    var saved = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (saved && saved.name) { state.name = saved.name; state.rsvp = saved.rsvp; state.poison = saved.poison; state.via = saved.via; state.locked = true; }
  } catch (e) {}

  function setError(msg) { err.textContent = msg || ''; err.hidden = !msg; }

  function render() {
    form.hidden = state.locked;
    $('#sealed').hidden = !state.locked;
    $('#reset').hidden = !(cfg.testMode && state.locked);
    $('#wa-again').hidden = !(state.locked && state.via === 'whatsapp');
    $('#wa-note').hidden = state.via !== 'whatsapp';

    $$('.choice').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-rsvp') === state.rsvp)); });
    $('#poison-group').hidden = state.rsvp !== 'in';
    $$('.poison').forEach(function (b) {
      var on = b.getAttribute('data-poison') === state.poison;
      b.setAttribute('aria-pressed', String(on));
      $('.poison__tag', b).textContent = 'POISON ' + b.getAttribute('data-poison') + (on ? ' · CHOSEN' : '');
    });
    submitBtn.hidden = !state.rsvp;
    submitBtn.disabled = state.sending;
    submitBtn.textContent = state.sending ? 'SEALING…' : 'SUBMIT YOUR FILE';

    var isIn = state.rsvp === 'in';
    var p = cfg.poisons[state.poison];
    var out = {
      title: isIn ? 'Welcome to the Affair' : 'Noted, darling',
      msg: isIn ? 'Welcome to the pack, ' + state.name + '. See you at the table.' : 'Your absence will be felt, ' + state.name + '.',
      letter: state.poison || '',
      pname: p ? p.name : '',
      pdish: p ? p.dish : ''
    };
    $$('[data-out]').forEach(function (el) { el.textContent = out[el.getAttribute('data-out')]; });
    $('#modal-poison').hidden = !(isIn && p);
  }

  nameInput.addEventListener('input', function () { state.name = nameInput.value; setError(''); });
  $$('.choice').forEach(function (b) {
    b.addEventListener('click', function () { state.rsvp = b.getAttribute('data-rsvp'); setError(''); render(); });
  });
  $$('.poison').forEach(function (b) {
    b.addEventListener('click', function () { state.poison = b.getAttribute('data-poison'); setError(''); render(); });
  });

  // Sheet first. A readable "ok" from the Apps Script is the only thing counted as success:
  // anything else (offline, timeout, script error, wrong sharing setting) rejects.
  // Plain fetch (CORS mode) with a text/plain body needs no preflight, and Apps Script
  // replies with Access-Control-Allow-Origin: *, so the reply can be read.
  function send(rec) {
    if (!cfg.rsvpEndpoint) return Promise.reject(new Error('no endpoint'));
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
    return fetch(cfg.rsvpEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(rec),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (res) { return res.text(); }).then(function (txt) {
      clearTimeout(timer);
      if (String(txt).trim() !== 'ok') throw new Error('unexpected reply');
    }, function (err) { clearTimeout(timer); throw err; });
  }

  function waDigits() { return String(cfg.whatsappNumber || '').replace(/\D/g, ''); }

  function whatsappUrl(rec) {
    var lines = ['Feral Affair RSVP', 'Name: ' + rec.name, 'Attending: ' + (rec.rsvp === 'in' ? 'YES' : 'NO')];
    if (rec.rsvp === 'in' && rec.poison) {
      var p = cfg.poisons[rec.poison];
      lines.push('Poison ' + rec.poison + ': ' + p.name + ' (' + p.dish + ')');
    }
    return 'https://wa.me/' + waDigits() + '?text=' + encodeURIComponent(lines.join('\n'));
  }

  function seal(rec) {
    try { localStorage.setItem(STORE, JSON.stringify(rec)); } catch (e2) {}
    state.sending = false;
    state.locked = true;
    state.via = rec.via;
    state.poison = rec.poison;
    pending = null;
    $('#wa-fallback').hidden = true;
    render();
    openModal();
  }

  var pending = null;

  // Fallback: shown only when the sheet didn't confirm. It is a real link the guest taps,
  // so phones don't block it the way they block pop-ups opened after a delay.
  $('#wa-fallback-link').addEventListener('click', function () {
    if (!pending) return;
    pending.via = 'whatsapp';
    seal(pending);
  });

  // Re-open WhatsApp from the sealed box, for guests who went the WhatsApp route.
  $('#wa-again').addEventListener('click', function () {
    try {
      var rec = JSON.parse(localStorage.getItem(STORE) || 'null');
      if (rec) window.open(whatsappUrl(rec), '_blank');
    } catch (e) {}
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (state.locked || state.sending) return;
    var n = nameInput.value.trim();
    if (!n) { setError('Name first, baddie. We don’t do anonymous.'); nameInput.focus(); return; }
    if (!state.rsvp) { setError('In or out? Pick one.'); return; }
    if (state.rsvp === 'in' && !state.poison) { setError('Pick your poison first.'); return; }

    var rec = {
      name: n,
      rsvp: state.rsvp,
      poison: state.rsvp === 'in' ? state.poison : null,
      poisonName: state.rsvp === 'in' ? cfg.poisons[state.poison].name : null,
      submittedAt: new Date().toISOString(),
      userAgent: navigator.userAgent
    };
    state.name = n;
    state.sending = true;
    $('#wa-fallback').hidden = true;
    setError('');
    render();

    send(rec).then(function () {
      rec.via = 'sheet';
      seal(rec);
    }, function () {
      state.sending = false;
      render();
      if (waDigits()) {
        pending = rec;
        $('#wa-fallback-link').href = whatsappUrl(rec);
        $('#wa-fallback').hidden = false;
        $('#wa-fallback-link').focus();
      } else {
        setError('The signal got lost in the jungle. Check your connection and try again.');
      }
    });
  });

  function openModal() {
    lastFocus = document.activeElement;
    modal.hidden = false;
    $('#modal-close').focus();
    document.addEventListener('keydown', onModalKey);
  }
  function closeModal() {
    modal.hidden = true;
    document.removeEventListener('keydown', onModalKey);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  function onModalKey(e) {
    if (e.key === 'Escape') closeModal();
    if (e.key === 'Tab') { e.preventDefault(); $('#modal-close').focus(); } // single focusable element
  }
  $('#modal-close').addEventListener('click', closeModal);

  $('#reset').addEventListener('click', function () {
    try { localStorage.removeItem(STORE); } catch (e) {}
    state = { name: '', rsvp: null, poison: null, locked: false, sending: false, via: null };
    pending = null;
    $('#wa-fallback').hidden = true;
    nameInput.value = '';
    setError('');
    render();
  });

  nameInput.value = state.name;
  render();
})();
