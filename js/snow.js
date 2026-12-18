(function () {
  if (window.__snow) return;
  window.__snow = true;

  function measureHero() {
    var content = document.querySelector(".hero-content");
    var title = document.getElementById("heroTitle");
    if (!content || !title) return;
    content.style.setProperty("--snow-x", title.offsetLeft + "px");
    content.style.setProperty("--snow-w", title.offsetWidth + "px");
    content.style.setProperty(
      "--snow-fs",
      parseFloat(getComputedStyle(title).fontSize) + "px",
    );
  }

  var heroTitle = document.getElementById("heroTitle");
  if (heroTitle) {
    var measureTimer = null;
    var queueMeasure = function () {
      clearTimeout(measureTimer);
      measureTimer = setTimeout(measureHero, 120);
    };
    new MutationObserver(queueMeasure).observe(heroTitle, {
      childList: true,
      characterData: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["style", "class"],
    });
    window.addEventListener("resize", queueMeasure);
    if (document.fonts) document.fonts.ready.then(queueMeasure);
    measureHero();
  }

  var canvas = document.createElement("canvas");
  canvas.className = "snow-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  var ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    return;
  }

  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var w = 0;
  var h = 0;
  var flakes = [];
  var wind = 0;
  var windTarget = 0;
  var lastX = null;
  var raf = null;
  var last = 0;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function makeFlake(top) {
    var r = 0.8 + Math.random() * 2.4;
    return {
      x: Math.random() * w,
      y: top ? -6 - Math.random() * 40 : Math.random() * h,
      r: r,
      s: 18 + r * 26,
      a: Math.random() * Math.PI * 2,
      f: 0.4 + Math.random() * 0.9,
      m: 6 + Math.random() * 18,
    };
  }

  function seed() {
    var count = Math.max(36, Math.min(150, Math.round((w * h) / 16000)));
    flakes = [];
    for (var i = 0; i < count; i++) flakes.push(makeFlake(false));
  }

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
    if (reduced) draw(0);
  }

  function draw(dt) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#D5D5D5";
    wind += (windTarget - wind) * 0.04;
    windTarget *= 0.96;
    for (var i = 0; i < flakes.length; i++) {
      var p = flakes[i];
      if (dt) {
        p.a += p.f * dt;
        p.y += p.s * dt;
        p.x += (Math.sin(p.a) * p.m + wind * (p.r * 0.6 + 0.4)) * dt;
        if (p.y > h + 8) {
          flakes[i] = makeFlake(true);
          continue;
        }
        if (p.x > w + 10) p.x = -10;
        else if (p.x < -10) p.x = w + 10;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, 6.2832);
      ctx.fill();
    }
  }

  function loop(t) {
    raf = requestAnimationFrame(loop);
    var dt = Math.min(0.05, (t - last) / 1000 || 0);
    last = t;
    draw(dt);
  }

  function start() {
    if (reduced || raf !== null || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }

  function stop() {
    if (raf !== null) {
      cancelAnimationFrame(raf);
      raf = null;
    }
  }

  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else start();
  });
  window.addEventListener(
    "pointermove",
    function (e) {
      if (lastX !== null) {
        windTarget = Math.max(
          -60,
          Math.min(60, windTarget + (e.clientX - lastX) * 0.6),
        );
      }
      lastX = e.clientX;
    },
    { passive: true },
  );

  resize();
  start();
})();
