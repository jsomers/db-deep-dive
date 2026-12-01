// HTML figures (figure.uimock): each holds a fixed-size .um-stage that is
// scaled down to fit its column (never up), plus .um-lab callouts whose
// arrows are drawn here in SVG.
//
// A callout says where its arrow goes with
//   data-to   a selector inside the figure; every match gets an arrow
//   data-at   where on the target: bottom | bottom-left | left | right | end
//             (end = right edge of the target's last-reaching line box)
//   data-from where on the label: top | top-left | left | right | bottom
(function () {
  var NS = 'http://www.w3.org/2000/svg';

  function setup(fig) {
    var fit = fig.querySelector('.um-fit'), stage = fig.querySelector('.um-stage');
    var W = stage.offsetWidth;
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'um-arrows');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<defs><marker id="' + fig.id + '-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>';
    stage.appendChild(svg);

    function draw() {
      var s = Math.min(1, fit.clientWidth / W);
      stage.style.transform = s < 1 ? 'scale(' + s + ')' : '';
      fit.style.height = stage.offsetHeight * s + 'px';
      var base = stage.getBoundingClientRect();
      var pt = function (x, y) { return [(x - base.left) / s, (y - base.top) / s]; };
      while (svg.childNodes.length > 1) svg.removeChild(svg.lastChild);

      fig.querySelectorAll('.um-lab').forEach(function (lab) {
        var b = lab.getBoundingClientRect(), at = lab.getAttribute('data-at') || 'bottom', from = lab.getAttribute('data-from') || 'top';
        var start = {
          top: [b.left + b.width / 2, b.top], 'top-left': [b.left + 14, b.top], left: [b.left, b.top + b.height / 2],
          right: [b.right, b.top + b.height / 2], bottom: [b.left + b.width / 2, b.bottom], 'bottom-left': [b.left + 14, b.bottom]
        }[from];
        fig.querySelectorAll(lab.getAttribute('data-to')).forEach(function (t) {
          var r = t.getBoundingClientRect(), tip;
          if (at === 'end') {
            var rs = Array.prototype.slice.call(t.getClientRects());
            var e = rs.reduce(function (a, x) { return x.right > a.right + 1 ? x : a; }, rs[0]);
            tip = [e.right + 5, e.top + e.height / 2];
          } else if (at === 'bottom-left') tip = [r.left + 14, r.bottom + 3];
          else if (at === 'left') tip = [r.left - 4, r.top + r.height / 2];
          else if (at === 'right') tip = [r.right + 4, r.top + r.height / 2];
          else tip = [r.left + r.width / 2, r.bottom + 3];
          var a = pt(start[0], start[1]), z = pt(tip[0], tip[1]);
          var p = document.createElementNS(NS, 'path');
          p.setAttribute('d', 'M' + a[0] + ',' + a[1] + ' L' + z[0] + ',' + z[1]);
          p.setAttribute('marker-end', 'url(#' + fig.id + '-head)');
          svg.appendChild(p);
        });
      });
    }
    draw();
    if (document.fonts) document.fonts.ready.then(draw);
    if (window.ResizeObserver) new ResizeObserver(draw).observe(fit);
    else window.addEventListener('resize', draw);
  }

  document.querySelectorAll('figure.uimock').forEach(setup);
})();

// Moments: a mini week calendar in the corner (drawn by build.py) gets a
// playhead at the time of the edit on screen.
(function () {
  var TZ = 'America/Chicago', WEEK0 = Date.UTC(2025, 10, 2);
  var parts = new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' });
  document.querySelectorAll('.dd-mini').forEach(function (mini) {
    var root = mini.closest('.draftback-moment'), cols = mini.querySelectorAll('.mn-col');
    var now = document.createElement('b');
    now.className = 'mn-now';
    root.ddAfter = function () {
      var P = root.ddPlayer;
      if (!P) return;
      var d = P.data(), t = d.ts[Math.max(0, Math.min(P.frame(), d.n - 1))], o = {};
      parts.formatToParts(new Date(t)).forEach(function (x) { o[x.type] = +x.value; });
      var day = Math.round((Date.UTC(o.year, o.month - 1, o.day) - WEEK0) / 864e5);
      if (day < 0 || day > 6) { now.remove(); return; }
      cols[day].appendChild(now);
      now.style.top = ((o.hour + o.minute / 60) / 24 * 100).toFixed(2) + '%';
    };
    root.ddAfter();
  });
})();
