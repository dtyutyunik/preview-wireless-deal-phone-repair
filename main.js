/* Open now badge, today's row, and fitted display lines. The page reads fine without this script. */
(function () {
  // Hours per weekday (0 = Sunday), in minutes from midnight. null = closed.
  var HOURS = { 0: [600, 1140], 1: [600, 1140], 2: [600, 1140], 3: [600, 1140], 4: [600, 1140], 5: [600, 1140], 6: [600, 1140] };
  var DAYS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  function nowInNewYork() {
    var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    var get = function (t) { var p = parts.find(function (x) { return x.type === t; }); return p ? p.value : ''; };
    return { day: DAYS[get('weekday')], minutes: (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10) };
  }

  function update() {
    var n = nowInNewYork();
    var h = HOURS[n.day];
    var open = !!h && n.minutes >= h[0] && n.minutes < h[1];
    document.querySelectorAll('[data-status]').forEach(function (el) {
      el.textContent = open ? 'Open now, until 7pm' : 'Closed now, opens 10am';
      el.classList.toggle('is-open', open);
      el.hidden = false;
    });
    document.querySelectorAll('tr[data-day]').forEach(function (row) {
      var today = Number(row.getAttribute('data-day')) === n.day;
      row.classList.toggle('is-today', today);
      if (today) row.setAttribute('aria-current', 'date'); else row.removeAttribute('aria-current');
    });
  }

  function fit() {
    document.querySelectorAll('.fitted').forEach(function (box) {
      var w = box.clientWidth;
      box.querySelectorAll('.fit').forEach(function (line) {
        line.style.fontSize = '';
        var lw = line.getBoundingClientRect().width;
        if (!lw || !w) return;
        var size = parseFloat(getComputedStyle(line).fontSize);
        line.style.fontSize = (size * w / lw).toFixed(2) + 'px';
      });
    });
  }

  update();
  setInterval(update, 60000);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); else fit();
  var t;
  window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(fit, 120); });
})();

/* Signature: scroll-driven exploded phone (an illustration), plus odometer and checkmark micro-interactions.
   Without this script the diagram shows fully exploded and the numbers read as plain text. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var wide = window.matchMedia('(min-width: 60.0625rem) and (min-height: 640px)');

  /* ---- exploded phone ---- */
  var sec = document.querySelector('.xp');
  var svg = sec && sec.querySelector('.xp-svg');
  if (svg) {
    var M = svg.getAttribute('data-m').split(' ').map(Number);
    var CX = +svg.getAttribute('data-cx'), BASE = +svg.getAttribute('data-base'), GAP = +svg.getAttribute('data-gap'), SHIFT = +svg.getAttribute('data-shift');
    var layers = [].slice.call(svg.querySelectorAll('.xp-layer'));
    var labels = [].slice.call(svg.querySelectorAll('.xp-label'));
    var anchors = layers.map(function (g) {
      var ax = +g.getAttribute('data-ax'), ay = +g.getAttribute('data-ay');
      return [M[0] * ax + M[2] * ay, M[1] * ax + M[3] * ay];
    });
    var shown = -1;
    var ease = function (t) { return 1 - Math.pow(1 - t, 3); };
    var draw = function (p) {
      if (Math.abs(p - shown) < 0.001) return;
      shown = p;
      layers.forEach(function (g, i) {
        var oy = BASE - i * GAP * p - (1 - p) * SHIFT;
        g.setAttribute('transform', 'translate(' + CX + ' ' + oy.toFixed(1) + ')');
        var lab = labels[i];
        var x1 = CX + anchors[i][0], y1 = oy + anchors[i][1];
        var ln = lab.querySelector('.xp-lead'), dot = lab.querySelector('.xp-dot');
        ln.setAttribute('x1', x1.toFixed(1)); ln.setAttribute('y1', y1.toFixed(1));
        dot.setAttribute('cx', x1.toFixed(1)); dot.setAttribute('cy', y1.toFixed(1));
        // each label arrives as its layer clears the one below
        var on = Math.min(1, Math.max(0, p * 7 - (6 - i) * 0.7));
        lab.style.opacity = (0.15 + 0.85 * on).toFixed(2);
      });
    };
    var scrub = function () {
      var r = sec.getBoundingClientRect();
      var span = r.height - window.innerHeight;
      var t = span > 0 ? Math.min(1, Math.max(0, (-r.top) / span)) : 1;
      draw(ease(Math.min(1, t / 0.8)));
    };
    var ticking = false;
    var onScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; scrub(); }); } };
    var playOnce = function () {
      // small screens: one gentle take-apart when the diagram comes into view
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        io.disconnect();
        var t0 = null;
        var step = function (ts) { if (t0 === null) t0 = ts; var t = Math.min(1, (ts - t0) / 1800); draw(ease(t)); if (t < 1) requestAnimationFrame(step); };
        draw(0); requestAnimationFrame(step);
      }, { threshold: 0.35 });
      io.observe(svg);
    };
    var setView = function () {
      // crop the empty margins on narrow screens so the numbers stay readable
      svg.setAttribute('viewBox', wide.matches || window.innerWidth > 960 ? '0 0 1000 1000' : '250 30 560 950');
    };
    var mode = function () {
      window.removeEventListener('scroll', onScroll);
      sec.classList.remove('is-scrub');
      setView();
      if (reduce.matches) { draw(1); return; }
      if (wide.matches) {
        sec.classList.add('is-scrub');
        window.addEventListener('scroll', onScroll, { passive: true });
        scrub();
      } else if ('IntersectionObserver' in window) {
        playOnce();
      } else { draw(1); }
    };
    mode();
    [reduce, wide].forEach(function (mq) { if (mq.addEventListener) mq.addEventListener('change', mode); });

    // light a part from the key
    var light = function (part) {
      svg.classList.toggle('is-lit', !!part);
      [].forEach.call(sec.querySelectorAll('[data-part]'), function (el) { el.classList.toggle('is-lit', el.getAttribute('data-part') === part); });
    };
    [].forEach.call(sec.querySelectorAll('.xp__key li'), function (li) {
      var part = li.getAttribute('data-part');
      li.addEventListener('mouseenter', function () { light(part); });
      li.addEventListener('mouseleave', function () { light(null); });
      li.addEventListener('focusin', function () { light(part); });
      li.addEventListener('focusout', function () { light(null); });
    });
  }

  /* ---- odometer: digits roll into place once, when visible ---- */
  var odos = [].slice.call(document.querySelectorAll('[data-odo]'));
  if (odos.length && !reduce.matches && 'IntersectionObserver' in window) {
    odos.forEach(function (el) {
      var txt = el.textContent.trim();
      var sr = document.createElement('span'); sr.className = 'visually-hidden'; sr.textContent = txt;
      var box = document.createElement('span'); box.className = 'odo'; box.setAttribute('aria-hidden', 'true');
      txt.split('').forEach(function (ch, k) {
        if (!/\d/.test(ch)) { var c = document.createElement('span'); c.className = 'odo__c'; c.textContent = ch; box.appendChild(c); return; }
        var s = document.createElement('span'); s.className = 'odo__s';
        for (var n = 0; n < 20; n++) { var d = document.createElement('span'); d.textContent = n % 10; s.appendChild(d); }
        s.setAttribute('data-to', 10 + Number(ch));
        s.style.transitionDelay = (k * 90) + 'ms';
        box.appendChild(s);
      });
      el.textContent = ''; el.appendChild(sr); el.appendChild(box);
    });
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io2.unobserve(e.target);
        [].forEach.call(e.target.querySelectorAll('.odo__s'), function (s) {
          s.style.transform = 'translateY(-' + (s.getAttribute('data-to') * 1.15) + 'em)';
        });
      });
    }, { threshold: 0.6 });
    odos.forEach(function (el) { io2.observe(el); });
  }

  /* ---- checkmark draw on the placeholder booking button ---- */
  [].forEach.call(document.querySelectorAll('[data-check]'), function (btn) {
    var say = btn.parentNode.querySelector('.check__say');
    var timer;
    btn.addEventListener('click', function (ev) {
      ev.preventDefault();
      btn.classList.remove('is-done');
      void btn.offsetWidth;
      btn.classList.add('is-done');
      if (say) say.textContent = 'Example only. The real button opens your booking app.';
      clearTimeout(timer);
      timer = setTimeout(function () { btn.classList.remove('is-done'); if (say) say.textContent = ''; }, 4000);
    });
  });
})();
