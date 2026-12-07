// Keep RL Open - game window part: a short note in the Setup tab.
(function () {
  var ID = "keep-rl-open";
  function on() { return !window.__hubPlusOn || window.__hubPlusOn(ID); }

  var origDoctor = doctorHtml;
  doctorHtml = function () {
    var html = origDoctor.apply(this, arguments);
    if (!(S && S.career && S.keepRlOpen) || !on()) return html;
    try {
      var add = '<section class="doc-section krl-section">' +
        '<h2 class="doc-section-title">' + esc(tl("Keep Rocket League open")) + "</h2>" +
        '<p class="doc-intro">' + esc(tl("After a series, Rocket League stays open where the last game ended instead of closing, and the next match starts in the open game, just like between the games of a series.")) + "</p>" +
        '<p class="doc-intro">' + esc(tl("After training, Rocket League stays open too: the hub comes back straight away and the game stays where the drill ended, ready for the next drill or match.")) + "</p>" +
        '<p class="doc-intro">' + esc(tl("The hub still restarts the game when it has to, for example to put up or take down an event poster in the arena.")) + "</p>" +
        "</section>";
      var dark = html.indexOf('data-action="toggle-career-dark"');
      var end = html.indexOf("</section>", dark >= 0 ? dark : 0);
      if (end < 0) return html + add;
      end += "</section>".length;
      return html.slice(0, end) + add + html.slice(end);
    } catch (e) {
      console.error("[keep-rl-open]", e);
      return html;
    }
  };
})();
