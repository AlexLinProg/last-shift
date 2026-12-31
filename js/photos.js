// Фотки рисую в SVG, чтобы не таскать картинки и чтобы мелкие детали было видно при увеличении.
(function (root) {
  function svg(w, h, body) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg" ' +
      'font-family="Arial, sans-serif">' + body + '</svg>';
  }

  function text(x, y, size, color, s, extra) {
    return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" fill="' + color + '" ' + (extra || '') + '>' + s + '</text>';
  }

  function rack(x, label, on, clock) {
    var leds = '';
    for (var i = 0; i < 9; i++) {
      var y = 46 + i * 24;
      leds += '<rect x="' + (x + 10) + '" y="' + y + '" width="80" height="18" rx="2" fill="#20242c" stroke="#2c313b"/>';
      leds += '<circle cx="' + (x + 80) + '" cy="' + (y + 9) + '" r="2.6" fill="' + (on ? '#3ee07a' : '#4a1d1d') + '"/>';
    }
    return '<rect x="' + x + '" y="20" width="100" height="270" rx="4" fill="#15181e" stroke="#30353f"/>' +
      text(x + 30, 38, 13, '#c8ccd4', label, 'font-weight="bold"') + leds +
      '<rect x="' + (x + 18) + '" y="266" width="64" height="16" rx="2" fill="#0b0d10"/>' +
      text(x + 31, 278, 11, on ? '#3ee07a' : '#e04a3a', clock, 'font-family="monospace"');
  }

  var draw = {
    ups: function () {
      return svg(300, 300,
        '<rect width="300" height="300" fill="#4d525a"/>' +
        '<rect x="30" y="30" width="240" height="240" rx="8" fill="#d7d9dc"/>' +
        text(48, 58, 14, '#333', 'ИБП-2  ·  зал 2', 'font-weight="bold"') +
        '<rect x="48" y="72" width="204" height="120" rx="4" fill="#123a5c"/>' +
        text(60, 100, 22, '#e8f2ff', 'НАГРУЗКА 62%') +
        text(60, 128, 14, '#a9c6e6', 'СЕТЬ 228 В   50 Гц') +
        text(60, 150, 14, '#a9c6e6', 'БАТ. 100%') +
        text(178, 182, 9, '#ffd35a', 'BYPASS', 'font-weight="bold"') +
        text(60, 182, 9, '#a9c6e6', '22:43') +
        '<circle cx="70" cy="222" r="9" fill="#3a3"/><circle cx="110" cy="222" r="9" fill="#e9b627"/><circle cx="150" cy="222" r="9" fill="#555"/>' +
        text(60, 250, 9, '#555', 'норма     байпас     авария') +
        '<path d="M250 285 q-40 -30 -10 -70 l20 10 q-15 25 10 50z" fill="#c49a7a" opacity=".85"/>'
      );
    },

    'racks-ira': function () {
      return svg(300, 300,
        '<rect width="300" height="300" fill="#0c0e12"/>' +
        rack(35, 'B-14', false, '03:16') + rack(165, 'B-15', false, '03:16') +
        '<rect width="300" height="300" fill="#ff2a1a" opacity=".07"/>' +
        '<circle cx="150" cy="10" r="60" fill="#ff3020" opacity=".12"/>'
      );
    },

    'racks-kostya': function () {
      return svg(300, 300,
        '<rect width="300" height="300" fill="#101318"/>' +
        rack(100, 'B-14', false, '03:33') +
        '<rect x="214" y="150" width="70" height="120" fill="#1e2129"/>' +
        text(222, 170, 10, '#999', 'QF-14  QF-15') +
        '<rect x="226" y="182" width="12" height="26" fill="#333"/><rect x="254" y="182" width="12" height="26" fill="#333"/>' +
        // QF-14 рычаг вверху (включён), QF-15 внизу (выключен)
        '<rect x="226" y="182" width="12" height="12" fill="#ccc"/><rect x="254" y="196" width="12" height="12" fill="#ccc"/>'
      );
    },

    receipt: function () {
      var lines = [
        [16, 'bold', 'АПТЕКА 24'],
        [11, '', 'ул. Лесная, 8 · круглосуточно'],
        [11, '', 'КАССОВЫЙ ЧЕК · ПРИХОД'],
        [11, '', '14.03  03:06'],
        [11, '', '--------------------------'],
        [12, '', 'Сироп жаропониж. детск.'],
        [12, '', '100 мл    1 х 389.00'],
        [11, '', '--------------------------'],
        [14, 'bold', 'ИТОГО          389.00'],
        [11, '', 'Безналичными     389.00'],
        [11, '', 'Спасибо за покупку!']
      ];
      // рваный низ чека
      var edge = '';
      for (var i = 0; i < 12; i++) edge += ' l-10 -6 l-10 6';
      var body = '<rect width="300" height="320" fill="#3b3f46"/>' +
        '<path d="M30 10 h240 v300' + edge + ' z" fill="#f2efe6"/>';
      lines.forEach(function (l, i) {
        body += text(46, 40 + i * 24, l[0], '#2a2a2a', l[2], 'font-family="monospace"' + (l[1] ? ' font-weight="bold"' : ''));
      });
      return svg(300, 320, body);
    },

    instruction: function () {
      return svg(300, 360,
        '<rect width="300" height="360" fill="#5a5f66"/>' +
        '<rect x="30" y="20" width="240" height="320" fill="#fbfaf5"/>' +
        text(48, 50, 13, '#222', 'ПОРЯДОК ДЕЙСТВИЙ', 'font-weight="bold"') +
        text(48, 68, 13, '#222', 'при отказе ИБП-2', 'font-weight="bold"') +
        text(48, 100, 11, '#333', '1. Сообщить дежурному инженеру') +
        text(48, 124, 11, '#333', '2. Режимы ИБП не переключать!') +
        text(48, 148, 11, '#333', '3. При дыме или перегреве') +
        text(60, 164, 11, '#333', 'обесточить линию автоматом') +
        text(60, 180, 11, '#333', 'QF-14 (стойка B-14)', 'font-weight="bold"') +
        text(48, 204, 11, '#333', '4. Записать время в журнал') +
        '<rect x="70" y="236" width="160" height="80" fill="#e6e3da" stroke="#999"/>' +
        '<rect x="104" y="252" width="22" height="40" fill="#333"/><rect x="174" y="252" width="22" height="40" fill="#333"/>' +
        text(103, 304, 7, '#777', 'QF-14') + text(173, 304, 7, '#777', 'QF-15') +
        '<path d="M230 26 l14 0 l-6 18z" fill="#c9c27a" opacity=".7"/>'
      );
    },

    drawing: function () {
      return svg(300, 300,
        '<rect width="300" height="300" fill="#fffdf6"/>' +
        '<rect x="150" y="80" width="110" height="170" fill="none" stroke="#4466dd" stroke-width="4"/>' +
        '<path d="M165 110 h80 M165 140 h80 M165 170 h80 M165 200 h80" stroke="#4466dd" stroke-width="3"/>' +
        '<circle cx="80" cy="120" r="24" fill="none" stroke="#e05a2a" stroke-width="4"/>' +
        '<path d="M80 144 v60 M80 160 l-30 20 M80 160 l40 -10 M80 204 l-20 40 M80 204 l20 40" stroke="#e05a2a" stroke-width="4" fill="none"/>' +
        '<circle cx="250" cy="40" r="20" fill="#ffd23a"/>' +
        text(30, 285, 20, '#e05a2a', 'ПАПА НА РОБОТЕ', 'font-family="Comic Sans MS, cursive"')
      );
    }
  };

  function photo(key) {
    return draw[key] ? draw[key]() : '';
  }

  if (typeof module === 'object' && module.exports) module.exports = { photo: photo, keys: Object.keys(draw) };
  else root.Photos = { photo: photo, keys: Object.keys(draw) };
})(this);
