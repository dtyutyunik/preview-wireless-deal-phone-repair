/* Wireless Deal concept preview. Everything important is already in the HTML;
   this file adds the open-now badge, the sticky bits and the repair bench. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var desktop = window.matchMedia("(min-width: 900px)");

  /* Open now, in New York time. Hours: every day, 10am to 7pm. */
  function nyNow() {
    var parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York", hour: "numeric", minute: "numeric", hour12: false
    }).formatToParts(new Date());
    var h = 0, m = 0;
    parts.forEach(function (p) {
      if (p.type === "hour") h = parseInt(p.value, 10) % 24;
      if (p.type === "minute") m = parseInt(p.value, 10);
    });
    return h * 60 + m;
  }
  function paintStatus() {
    var t = nyNow(), open = t >= 600 && t < 1140;
    var text = open ? "Open now, until 7pm" : (t < 600 ? "Closed now, opens 10am today" : "Closed now, opens 10am tomorrow");
    document.querySelectorAll("[data-status]").forEach(function (el) {
      el.classList.toggle("is-closed", !open);
      var s = el.querySelector("[data-status-text]");
      if (s) s.textContent = text;
    });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* Header shadow and the mobile call dock. */
  var top = document.querySelector("[data-top]");
  var dock = document.querySelector("[data-dock]");
  var heroCta = document.querySelector(".hero__cta");
  if ("IntersectionObserver" in window && heroCta) {
    new IntersectionObserver(function (e) {
      var gone = !e[0].isIntersecting;
      if (dock) dock.classList.toggle("is-on", gone);
      if (top) top.classList.toggle("is-stuck", gone);
    }).observe(heroCta);
  }

  /* Quote helper: builds the sentence to say on the phone. */
  var say = document.querySelector("[data-say]");
  var problem = document.querySelector("[data-problem]");
  function paintSay() {
    var b = document.querySelector('input[name="brand"]:checked');
    var brand = b ? b.value : "phone";
    var mine = brand === "phone" ? "my phone" : "my " + brand;
    var p = problem.value;
    var line = p === "water damage" ? "My " + (brand === "phone" ? "phone" : brand) + " has water damage."
      : p === "a checkup" ? "Something is wrong with " + mine + ". Can you take a look?"
      : "I need " + p + " on " + mine + ".";
    say.textContent = "\u201C" + line + "\u201D";
  }
  if (say && problem) {
    problem.addEventListener("change", paintSay);
    document.querySelectorAll('input[name="brand"]').forEach(function (r) { r.addEventListener("change", paintSay); });
    paintSay();
  }

  /* Tabs for the bench (work without GSAP too). */
  var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-step]"));
  var current = -1;
  function selectTab(i) {
    if (i === current) return;
    current = i;
    tabs.forEach(function (t, k) {
      var on = k === i;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !on;
    });
  }
  selectTab(0);

  window.addEventListener("load", function () {
    var gsap = window.gsap, ST = window.ScrollTrigger;
    var stage = document.querySelector("[data-stage-inner]");
    if (!gsap || !ST || !stage) {
      tabs.forEach(function (t, k) { t.addEventListener("click", function () { selectTab(k); }); });
      return;
    }
    gsap.registerPlugin(ST);

    /* Smooth scroll on desktop only. */
    var lenis = null;
    if (!reduce && desktop.matches && window.Lenis) {
      lenis = new window.Lenis({ lerp: 0.12 });
      lenis.on("scroll", ST.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
      document.querySelectorAll('a[href^="#"]').forEach(function (a) {
        a.addEventListener("click", function (ev) {
          var id = a.getAttribute("href");
          if (id.length < 2) return;
          var el = document.querySelector(id);
          if (!el) return;
          ev.preventDefault();
          lenis.scrollTo(el, { offset: -64 });
        });
      });
    }

    /* Hero: one entrance for the photo. */
    if (!reduce) {
      gsap.from(".hero__photo img", { scale: 1.08, duration: 1.4, ease: "power3.out" });
    }

    /* The bench. Source photo is 1600 x 1066; parts start inside the phone
       housing and end where they lie in the real teardown photo. */
    var W = function () { return stage.clientWidth / 1600; };
    function from(sel, sx, sy, fx, fy) {
      return { x: function () { return (sx - fx) * W(); }, y: function () { return (sy - fy) * W(); } };
    }
    var q = function (n) { return stage.querySelector('[data-pc="' + n + '"]'); };
    var front = q("front"), display = q("display"), battery = q("battery"), board = q("board"), camera = q("camera"), speaker = q("speaker");
    var tag = function (n) { return stage.querySelector('[data-tag="' + n + '"]'); };

    gsap.set(battery, Object.assign(from(0, 835, 410, 188, 420), { zIndex: 1 }));
    gsap.set(board, Object.assign(from(0, 1000, 300, 548, 415), { zIndex: 2 }));
    gsap.set(camera, Object.assign(from(0, 812, 268, 381, 221), { zIndex: 2 }));
    gsap.set(speaker, Object.assign(from(0, 868, 270, 597, 235), { zIndex: 2 }));
    gsap.set(display, Object.assign(from(0, 987, 250, 1169, 272), { scaleX: 0, zIndex: 6 }));
    gsap.set(front, { zIndex: 7 });

    var lift = "drop-shadow(0 26px 22px rgba(8, 30, 60, .45))";
    var rest = "drop-shadow(0 2px 2px rgba(10, 40, 70, .35))";
    var tl = gsap.timeline({ paused: true, defaults: { ease: "power2.inOut" } });

    // 0 to 1: the cracked screen lifts, flips over and lands face down.
    tl.addLabel("s0", 0)
      .to(front, { scale: 1.07, y: function () { return -18 * W(); }, filter: lift, duration: .25, ease: "power2.out" }, 0)
      .to(front, { x: function () { return (987 - 805) * W(); }, y: function () { return -12 * W(); }, scaleX: 0, duration: .3, ease: "power2.in" }, .25)
      .to(display, { scaleX: 1.07, scaleY: 1.07, filter: lift, duration: .2, ease: "power2.out" }, .55)
      .to(display, { x: 0, y: 0, scaleX: 1, scaleY: 1, filter: rest, duration: .25 }, .72)
      .to(tag("screen"), { opacity: 1, duration: .1 }, .9)
      .addLabel("s1", 1);

    // 1 to 2: the battery comes out.
    tl.to(battery, { scale: 1.08, filter: lift, zIndex: 8, duration: .2, ease: "power2.out" }, 1)
      .to(battery, { x: 0, y: 0, duration: .6 }, 1.2)
      .to(battery, { scale: 1, filter: rest, duration: .2 }, 1.8)
      .to(tag("battery"), { opacity: 1, duration: .1 }, 1.9)
      .addLabel("s2", 2);

    // 2 to 3: won't charge. The board and earpiece come out (the port sits on the board).
    [board, speaker].forEach(function (el, k) {
      var t0 = 2 + k * .08;
      tl.to(el, { scale: 1.1, filter: lift, zIndex: 8, duration: .18, ease: "power2.out" }, t0)
        .to(el, { x: 0, y: 0, duration: .55 }, t0 + .18)
        .to(el, { scale: 1, filter: rest, duration: .18 }, t0 + .73);
    });
    tl.to(tag("board"), { opacity: 1, duration: .1 }, 2.88)
      .addLabel("s3", 3);

    // 3 to 4: camera problems. The front camera comes out.
    tl.to(camera, { scale: 1.1, filter: lift, zIndex: 8, duration: .2, ease: "power2.out" }, 3)
      .to(camera, { x: 0, y: 0, duration: .55 }, 3.2)
      .to(camera, { scale: 1, filter: rest, duration: .2 }, 3.75)
      .to(tag("camera"), { opacity: 1, duration: .1 }, 3.88)
      .addLabel("s4", 4);

    // 4 to 5: water damage. Every part is out on the mat; they lift together for a check.
    var parts = [display, battery, board, camera, speaker];
    tl.to(parts, { scale: 1.06, filter: lift, duration: .35, ease: "power2.out", stagger: .05 }, 4.1)
      .to(parts, { scale: 1, filter: rest, duration: .35, stagger: .05 }, 4.55)
      .addLabel("s5", 5);
    var STEPS = tabs.length; // tab k shows the bench at time k + 1

    var pin = document.querySelector("[data-pin]");
    var st = null;

    function setup() {
      if (st) { st.kill(); st = null; }
      if (desktop.matches && !reduce) {
        st = ST.create({
          trigger: pin,
          start: "top 64px",
          end: "+=3000",
          pin: true,
          scrub: 0.7,
          animation: tl,
          invalidateOnRefresh: true,
          onUpdate: function (self) { selectTab(Math.max(0, Math.min(STEPS - 1, Math.round(self.progress * STEPS) - 1))); }
        });
      } else {
        tl.progress(0);
      }
    }
    setup();
    desktop.addEventListener("change", function () { setup(); ST.refresh(); });

    tabs.forEach(function (t, k) {
      t.addEventListener("click", function () {
        selectTab(k);
        if (st) {
          var y = st.start + (st.end - st.start) * ((k + 1) / STEPS) - 2;
          if (lenis) lenis.scrollTo(y, { duration: 1.2 }); else window.scrollTo({ top: y, behavior: "smooth" });
        } else if (reduce) {
          tl.progress((k + 1) / STEPS);
        } else {
          gsap.killTweensOf(tl);
          gsap.to(tl, { time: k + 1, duration: Math.max(.5, Math.abs(tl.time() - k - 1) * .9), ease: "power1.inOut" });
        }
      });
      t.addEventListener("keydown", function (ev) {
        var d = ev.key === "ArrowDown" || ev.key === "ArrowRight" ? 1 : ev.key === "ArrowUp" || ev.key === "ArrowLeft" ? -1 : 0;
        if (!d) return;
        ev.preventDefault();
        var n = (k + d + tabs.length) % tabs.length;
        tabs[n].focus();
        tabs[n].click();
      });
    });
  });
})();
