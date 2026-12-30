// Логика без DOM: время, подсчёт ответов, финалы. Чтобы можно было гонять тесты в node.
(function (root) {
  var LIMIT = 7 * 60;

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function toMin(hhmm) {
    var p = hhmm.split(':');
    return +p[0] * 60 + +p[1];
  }

  // часы в статус-баре: старт + сколько прошло
  function clockAt(start, seconds) {
    var m = (toMin(start) + Math.floor(seconds / 60)) % (24 * 60);
    return pad(Math.floor(m / 60)) + ':' + pad(m % 60);
  }

  function formatLeft(seconds) {
    var s = Math.max(0, Math.ceil(seconds));
    return Math.floor(s / 60) + ':' + pad(s % 60);
  }

  var Game = {
    LIMIT: LIMIT,
    toMin: toMin,
    clockAt: clockAt,
    formatLeft: formatLeft
  };

  if (typeof module === 'object' && module.exports) module.exports = Game;
  else root.Game = Game;
})(this);
