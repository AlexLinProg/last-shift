(function () {
  var S = window.STORY;
  var screen = document.getElementById('screen');

  var state = {
    view: 'lock',
    clock: S.startClock
  };

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function statusBar() {
    return '<div class="status">' +
      '<span class="status-time">' + state.clock + '</span>' +
      '<span class="status-icons">LTE <span class="battery"><i style="width:23%"></i></span> 23%</span>' +
      '</div>';
  }

  function lockView() {
    var notes = S.lockNotes.map(function (n) {
      return '<div class="note">' +
        '<div class="note-head"><span>' + esc(n.app) + '</span><span>' + n.time + '</span></div>' +
        '<b>' + esc(n.from) + '</b><div>' + esc(n.text) + '</div>' +
        '</div>';
    }).join('');
    return '<div class="lock">' +
      '<div class="lock-clock">' + state.clock + '</div>' +
      '<div class="lock-date">суббота, 14 марта</div>' +
      '<div class="notes">' + notes + '</div>' +
      '<div class="lock-hint">Проведи вверх, чтобы открыть</div>' +
      '</div>';
  }

  function render() {
    var body = '';
    if (state.view === 'lock') body = lockView();
    screen.innerHTML = statusBar() + '<div class="view">' + body + '</div>';
  }

  render();
})();
