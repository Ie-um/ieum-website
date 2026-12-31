/* Suggests common email domains under the email field as a guest types. */
(function () {
  var domains = ['gmail.com', 'icloud.com', 'outlook.com', 'yahoo.com', 'hotmail.com', 'me.com',
    'live.com', 'aol.com', 'proton.me', 'hotmail.co.uk', 'yahoo.co.uk', 'naver.com', 'msn.com', 'googlemail.com'];
  var css = '.es-list{position:absolute;left:0;right:0;top:100%;z-index:30;margin:4px 0 0;padding:6px 0;list-style:none;' +
    'background:#FCFBF8;color:#23241F;border:1px solid rgba(35,36,31,.12);box-shadow:0 14px 34px rgba(0,0,0,.2);text-align:left}' +
    '.es-list[hidden]{display:none}' +
    '.es-list li{padding:10px 14px;font-size:.9rem;letter-spacing:.02em;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.es-list li b{font-weight:500}' +
    '.es-list li:hover,.es-list li.on{background:#EEF0EB}';
  var style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);

  function wire(input, n) {
    var box = input.parentNode;
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    var list = document.createElement('ul');
    list.className = 'es-list'; list.id = 'es-list-' + n; list.setAttribute('role', 'listbox'); list.hidden = true;
    box.appendChild(list);
    input.setAttribute('role', 'combobox'); input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-controls', list.id); input.setAttribute('aria-expanded', 'false');
    var items = [], active = -1;

    function close() { list.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); active = -1; }
    function mark(i) {
      items.forEach(function (li, k) { li.classList.toggle('on', k === i); li.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      active = i;
      if (i >= 0) input.setAttribute('aria-activedescendant', items[i].id); else input.removeAttribute('aria-activedescendant');
    }
    function pick(i) {
      input.value = items[i].getAttribute('data-v');
      close();
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
    function build() {
      var v = input.value.trim(), at = v.indexOf('@');
      var local = at === -1 ? v : v.slice(0, at), typed = at === -1 ? '' : v.slice(at + 1).toLowerCase();
      list.textContent = ''; items = [];
      if (!local || /\s/.test(local) || v.indexOf('@', at + 1) !== -1) return close();
      domains.filter(function (d) { return d.indexOf(typed) === 0 && d !== typed; }).slice(0, 5).forEach(function (d, k) {
        var li = document.createElement('li');
        li.id = list.id + '-' + k; li.setAttribute('role', 'option'); li.setAttribute('data-v', local + '@' + d);
        li.appendChild(document.createTextNode(local + '@'));
        var b = document.createElement('b'); b.textContent = d; li.appendChild(b);
        li.addEventListener('mousedown', function (e) { e.preventDefault(); pick(k); });
        list.appendChild(li); items.push(li);
      });
      if (!items.length) return close();
      list.hidden = false; input.setAttribute('aria-expanded', 'true'); mark(-1);
    }
    input.addEventListener('input', build);
    input.addEventListener('blur', close);
    input.addEventListener('keydown', function (e) {
      if (list.hidden) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); mark((active + 1) % items.length); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); mark(active <= 0 ? items.length - 1 : active - 1); }
      else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); pick(active); }
      else if (e.key === 'Tab' && active >= 0) { pick(active); }
      else if (e.key === 'Escape') { close(); }
    });
  }
  function init() { Array.prototype.forEach.call(document.querySelectorAll('input[type=email]'), wire); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
