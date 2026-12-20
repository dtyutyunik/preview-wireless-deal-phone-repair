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
