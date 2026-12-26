// Весь текст эпизода. Время везде строкой "ЧЧ:ММ", чтобы было удобно сравнивать.
(function (root) {
  var story = {
    owner: 'Костя',
    pin: '1403',
    startClock: '06:01',

    lockNotes: [
      { app: 'Сообщения', from: 'Лена', text: 'Скорая забирает в больницу, приезжай', time: '05:50' },
      { app: 'Сообщения', from: 'Сан Саныч', text: 'Понял. Пиши в отчёте: ошибка дежурного...', time: '05:10' },
      { app: 'Почта', from: 'Мониторинг ДЦ', text: 'Сводка за ночь: 2 отказа, зал №2', time: '04:00' }
    ]
  };

  if (typeof module === 'object' && module.exports) module.exports = story;
  else root.STORY = story;
})(this);
