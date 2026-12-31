/* Suggests common email domains as a guest types their address. */
(function () {
  var domains = ['gmail.com', 'icloud.com', 'outlook.com', 'yahoo.com', 'hotmail.com', 'me.com',
    'live.com', 'aol.com', 'proton.me', 'hotmail.co.uk', 'yahoo.co.uk', 'naver.com', 'msn.com', 'googlemail.com'];
  function wire(input, i) {
    if (input.getAttribute('list')) return;
    var list = document.createElement('datalist');
    list.id = 'email-domains-' + i;
    input.parentNode.insertBefore(list, input.nextSibling);
    input.setAttribute('list', list.id);
    input.addEventListener('input', function () {
      var v = input.value.trim(), at = v.indexOf('@');
      var local = at === -1 ? v : v.slice(0, at);
      var typed = at === -1 ? '' : v.slice(at + 1).toLowerCase();
      list.textContent = '';
      if (!local || /\s/.test(local) || v.indexOf('@', at + 1) !== -1) return;
      domains.filter(function (d) { return d.indexOf(typed) === 0 && d !== typed; })
        .slice(0, 5)
        .forEach(function (d) {
          var o = document.createElement('option');
          o.value = local + '@' + d;
          list.appendChild(o);
        });
    });
  }
  function init() { Array.prototype.forEach.call(document.querySelectorAll('input[type=email]'), wire); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
