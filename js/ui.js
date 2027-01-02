(function () {
  var S = window.STORY;
  var screen = document.getElementById('screen');

  var state = {
    view: 'intro',
    clock: S.startClock,
    pin: '',
    pinError: false,
    startedAt: 0,
    left: Game.LIMIT,
    opened: {},
    marks: {}
  };
  var timer = null;

  function startTimer() {
    if (timer) return;
    state.startedAt = Date.now();
    timer = setInterval(tick, 1000);
  }

  function tick() {
    var passed = (Date.now() - state.startedAt) / 1000;
    state.left = Game.LIMIT - passed;
    state.clock = Game.clockAt(S.startClock, passed);
    if (state.left <= 0) {
      finish(false);
      render();
      return;
    }
    if (state.left <= 60 && !state.warned) {
      state.warned = true;
      render();
      return;
    }
    // каждую секунду весь экран не перерисовываем, только статус-бар
    var el = document.getElementById('status');
    if (el) el.innerHTML = statusInner();
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function btn(act, arg, cls, inner) {
    return '<button class="' + cls + '" data-act="' + act + '"' +
      (arg != null ? ' data-arg="' + esc(arg) + '"' : '') + '>' + inner + '</button>';
  }

  function statusInner() {
    var pill = timer
      ? '<span class="countdown' + (state.left < 60 ? ' hurry' : '') + '">' + Game.formatLeft(state.left) + '</span>'
      : '';
    return '<span class="status-time">' + state.clock + '</span>' + pill +
      '<span class="status-icons">LTE <span class="battery"><i style="width:23%"></i></span> 23%</span>';
  }

  function statusBar() {
    return '<div class="status" id="status">' + statusInner() + '</div>';
  }

  function finish(early) {
    clearInterval(timer);
    state.view = 'taken';
    state.early = early;
  }

  function takenView() {
    var text = state.early
      ? 'Я выхожу в коридор и отдаю Косте телефон. Он не спрашивает, что я нашёл.'
      : 'Костя возвращается раньше, чем я успеваю дочитать. Молча забирает телефон и уходит.';
    return '<div class="taken"><p>' + text + '</p>' +
      '<p class="muted">До отправки отчёта клиенту меньше трёх часов.</p>' +
      btn('report', null, 'big-btn', 'Писать отчёт') + '</div>';
  }

  // уведомление поверх всего, когда осталась минута
  function banner() {
    if (!state.warned || state.view === 'taken' || state.view === 'report') return '';
    return '<div class="banner"><b>Костя</b> мне пора. давай телефон</div>';
  }

  function introView() {
    return '<div class="intro">' + S.intro.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
      '<p class="muted">' + esc(S.introHint) + '</p>' +
      btn('take', null, 'big-btn', 'Взять телефон') + '</div>';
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
      btn('unlock', null, 'lock-hint', 'Нажми, чтобы открыть') +
      '</div>';
  }

  function pinView() {
    var dots = '';
    for (var i = 0; i < 4; i++) dots += '<i class="' + (i < state.pin.length ? 'on' : '') + '"></i>';
    var keys = '';
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].forEach(function (k) {
      if (!k) { keys += '<span></span>'; return; }
      keys += btn(k === '⌫' ? 'pin-del' : 'pin-key', k === '⌫' ? null : k, 'key', k);
    });
    return '<div class="pin">' +
      '<div class="pin-title">' + (state.pinError ? 'Неверный код' : 'Введите код') + '</div>' +
      '<div class="pin-dots' + (state.pinError ? ' shake' : '') + '">' + dots + '</div>' +
      '<div class="keys">' + keys + '</div>' +
      '</div>';
  }

  function nl(s) {
    return esc(s).replace(/\n/g, '<br>');
  }

  function header(title) {
    return '<div class="app-head">' + btn('back', null, 'back', '‹') +
      '<span class="app-title">' + esc(title) + '</span></div>';
  }

  function listItem(act, arg, title, sub, right) {
    return btn(act, arg, 'row',
      '<span class="row-main"><b>' + esc(title) + '</b><span>' + esc(sub) + '</span></span>' +
      (right ? '<span class="row-right">' + esc(right) + '</span>' : ''));
  }

  function find(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function seen(id) {
    if (id) state.opened[id] = true;
  }

  // 📌 пометка улики, потом эти пометки видно в отчёте
  function mark(id) {
    return btn('mark', id, 'mark' + (state.marks[id] ? ' on' : ''), '📌');
  }

  function bubble(m) {
    if (m.day) return '<div class="day">' + esc(m.day) + '</div>';
    if (m.read) return '<div class="read">' + esc(m.read) + '</div>';
    var inner = '';
    if (m.voice) {
      inner = '<span class="voice"><span class="play">▶</span><span class="wave"></span>' + m.voice + '</span>';
      if (state.opened[m.id]) inner += '<div class="transcript">' + esc(m.text) + '</div>';
      else inner += btn('transcribe', m.id, 'link', 'Расшифровать');
    } else if (m.photo) {
      inner = btn('photo', 'ph-' + m.photo, 'thumb in-chat', Photos.photo(m.photo)) +
        (m.text ? '<div>' + esc(m.text) + '</div>' : '');
      seen(m.id);
    } else {
      inner = esc(m.text);
      seen(m.id);
    }
    return '<div class="msg' + (m.me ? ' me' : '') + '"><div class="bubble">' + inner +
      '<span class="time">' + (m.id ? mark(m.id) : '') + m.time + '</span></div></div>';
  }

  function lastMsg(chat) {
    for (var i = chat.messages.length - 1; i >= 0; i--) if (chat.messages[i].time) return chat.messages[i];
    return {};
  }

  var apps = {
    messages: {
      name: 'Сообщения', icon: '✉', color: '#2f9e5b',
      render: function (sub) {
        if (sub) {
          var chat = find(S.chats, sub);
          return header(chat.name) + '<div class="chat">' + chat.messages.map(bubble).join('') + '</div>';
        }
        return header('Сообщения') + S.chats.map(function (c) {
          var m = lastMsg(c);
          var preview = m.voice ? 'Голосовое ' + m.voice : m.photo ? 'Фото' : m.text;
          return listItem('open', c.id, c.name, (m.me ? 'Вы: ' : '') + preview, m.time);
        }).join('');
      }
    },
    gallery: {
      name: 'Галерея', icon: '▣', color: '#c2417a',
      render: function (sub) {
        if (sub) {
          var p = find(S.gallery, sub);
          seen(p.id);
          var info = state.info
            ? '<div class="exif"><div><span>Снято</span>' + esc(p.taken) + '</div>' +
              '<div><span>Источник</span>' + esc(p.device) + '</div>' +
              '<div><span>Место</span>' + esc(p.where) + '</div></div>'
            : '';
          return header('Фото') + '<div class="viewer">' + Photos.photo(p.photo) + '</div>' +
            '<div class="tools">' + btn('info', null, 'info-btn', state.info ? 'Скрыть сведения' : 'ⓘ Сведения') +
            mark(p.id) + '</div>' + info;
        }
        return header('Галерея') + '<div class="thumbs">' + S.gallery.map(function (p) {
          return btn('open', p.id, 'thumb', Photos.photo(p.photo));
        }).join('') + '</div>';
      }
    },
    calls: {
      name: 'Телефон', icon: '☎', color: '#3478f6',
      render: function () {
        var arrows = { 'in': '↙', out: '↗', missed: '↙' };
        return header('Недавние') + S.calls.map(function (c) {
          seen(c.id);
          return '<div class="row call ' + c.dir + '"><span class="call-dir">' + arrows[c.dir] + '</span>' +
            '<span class="row-main"><b>' + esc(c.name) + '</b><span>' + esc(c.dur) + '</span></span>' +
            '<span class="row-right">' + c.time + '</span>' + mark(c.id) + '</div>';
        }).join('');
      }
    },
    notes: {
      name: 'Заметки', icon: '✎', color: '#d9a821',
      render: function (sub) {
        if (sub) {
          var n = find(S.notes, sub);
          seen(n.id);
          return header(n.title) + '<div class="paper"><div class="muted">' + esc(n.date) + ' ' + mark(n.id) + '</div>' +
            '<p>' + nl(n.text) + '</p></div>';
        }
        return header('Заметки') + S.notes.map(function (n) {
          return listItem('open', n.id, n.title, n.text.split('\n')[0], n.date);
        }).join('');
      }
    },
    mail: {
      name: 'Почта', icon: '@', color: '#2a7fc4',
      render: function (sub) {
        if (sub) {
          var m = find(S.mail, sub);
          seen(m.id);
          return header('Письмо') + '<div class="paper">' +
            '<div class="mail-subject">' + esc(m.subject) + '</div>' +
            '<div class="muted">' + esc(m.from) + ' · ' + esc(m.date) + ', ' + m.time + ' ' + mark(m.id) + '</div>' +
            '<pre class="mail-text">' + esc(m.text) + '</pre></div>';
        }
        return header('Входящие') + S.mail.map(function (m) {
          return listItem('open', m.id, m.from, m.subject, m.time);
        }).join('');
      }
    },
    recorder: {
      name: 'Диктофон', icon: '●', color: '#d0453a',
      render: function () {
        return header('Записи') + S.recordings.map(function (r) {
          var body = state.opened[r.id]
            ? '<div class="transcript">' + esc(r.text) + '</div>'
            : btn('transcribe', r.id, 'link', 'Расшифровать');
          return '<div class="rec"><div class="rec-top"><span class="play">▶</span>' +
            '<span class="row-main"><b>' + esc(r.name) + '</b><span>' + esc(r.created) + '</span></span>' +
            '<span class="row-right">' + r.dur + '</span>' + mark(r.id) + '</div>' + body + '</div>';
        }).join('');
      }
    },
    pass: {
      name: 'Пропуск', icon: '⌂', color: '#5b6b84',
      render: function () {
        var day = '';
        var rows = S.pass.events.map(function (e) {
          seen(e.id);
          var head = e.date !== day ? '<div class="pass-day">' + esc(e.date) + '</div>' : '';
          day = e.date;
          return head + '<div class="row"><span class="pass-dir ' + (e.dir === 'Вход' ? 'in' : 'out') + '">' +
            (e.dir === 'Вход' ? '→' : '←') + '</span>' +
            '<span class="row-main"><b>' + esc(e.dir) + '</b><span>' + esc(e.point) + '</span></span>' +
            '<span class="row-right">' + e.time + '</span>' + (e.id ? mark(e.id) : '') + '</div>';
        }).join('');
        return header('Кварц.Доступ') +
          '<div class="pass-card"><span class="muted">' + esc(S.pass.card) + '</span><b>' + esc(S.owner) + '</b></div>' +
          '<div class="muted pass-title">История проходов</div>' + rows;
      }
    }
  };

  function homeView() {
    var icons = Object.keys(apps).map(function (id) {
      var a = apps[id];
      return btn('app', id, 'icon',
        '<span class="icon-img" style="background:' + a.color + '">' + a.icon + '</span>' +
        '<span class="icon-name">' + esc(a.name) + '</span>');
    }).join('');
    return '<div class="home"><div class="grid">' + icons + '</div>' +
      btn('giveback', null, 'giveback', 'Вернуть телефон Косте') + '</div>';
  }

  var actions = {
    mark: function (id) {
      if (state.marks[id]) delete state.marks[id];
      else state.marks[id] = true;
    },
    giveback: function () { finish(true); },
    report: function () { state.view = 'report'; },
    take: function () { state.view = 'lock'; startTimer(); },
    unlock: function () { state.view = 'pin'; state.pin = ''; },
    'pin-key': function (k) {
      if (state.pin.length >= 4) return;
      state.pinError = false;
      state.pin += k;
      if (state.pin.length === 4) {
        if (state.pin === S.pin) state.view = 'home';
        else { state.pinError = true; state.pin = ''; }
      }
    },
    'pin-del': function () { state.pin = state.pin.slice(0, -1); },
    app: function (id) { state.view = 'app'; state.app = id; state.sub = null; state.prev = null; },
    open: function (id) { state.sub = id; state.info = false; },
    transcribe: function (id) { seen(id); },
    info: function () { state.info = !state.info; },
    // фото из чата открываю в галерее, а назад возвращаю в чат
    photo: function (id) {
      state.prev = { app: state.app, sub: state.sub };
      state.app = 'gallery';
      state.sub = id;
      state.info = false;
    },
    back: function () {
      if (state.prev) {
        state.app = state.prev.app;
        state.sub = state.prev.sub;
        state.prev = null;
      } else if (state.sub) state.sub = null;
      else state.view = 'home';
    },
    home: function () { state.view = 'home'; state.sub = null; state.prev = null; }
  };

  function render() {
    var body = '';
    if (state.view === 'intro') body = introView();
    else if (state.view === 'lock') body = lockView();
    else if (state.view === 'pin') body = pinView();
    else if (state.view === 'taken') body = takenView();
    else if (state.view === 'report') body = '<div class="taken"><p>Тут будет отчёт.</p></div>';
    else if (state.view === 'app') body = '<div class="app">' + apps[state.app].render(state.sub) + '</div>';
    else body = homeView();
    var bar = state.view === 'app' || state.view === 'home'
      ? '<div class="navbar">' + btn('home', null, 'home-btn', '') + '</div>' : '';
    var noBar = { intro: 1, taken: 1, report: 1 };
    var top = noBar[state.view] ? '' : statusBar();
    screen.innerHTML = top + banner() + '<div class="view">' + body + '</div>' + bar;
  }

  screen.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var fn = actions[el.getAttribute('data-act')];
    if (!fn) return;
    fn(el.getAttribute('data-arg'));
    render();
  });

  render();
})();
