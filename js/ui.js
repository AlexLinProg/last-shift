(function () {
  var screen = document.getElementById('screen');

  var state = {
    view: 'lock',
    clock: '06:01'
  };

  function statusBar() {
    return '<div class="status">' +
      '<span class="status-time">' + state.clock + '</span>' +
      '<span class="status-icons">LTE <span class="battery"><i style="width:23%"></i></span> 23%</span>' +
      '</div>';
  }

  function render() {
    screen.innerHTML = statusBar() + '<div class="view"></div>';
  }

  render();
})();
