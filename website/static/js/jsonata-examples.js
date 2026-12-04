// Turn off ESLint for this file because it's sent down to users as-is.
/* eslint-disable */
window.addEventListener('load', function() {
    const copyIcon =
      '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">' +
      '<path fill="currentColor" d="M5 1h8a2 2 0 0 1 2 2v8h-1.5V3a.5.5 0 0 0-.5-.5H5z"/>' +
      '<path fill="currentColor" d="M3 4h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm0 1.5a.5.5 0 0 0-.5.5v7a.5.5 0 0 0 .5.5h7a.5.5 0 0 0 .5-.5V6a.5.5 0 0 0-.5-.5z"/>' +
      '</svg>';
    const copiedIcon =
      '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">' +
      '<path fill="currentColor" d="M6.2 11.6 2.6 8l1.1-1.1 2.5 2.5 6.1-6.1 1.1 1.1z"/>' +
      '</svg>';

    function writeToClipboard(text) {
      if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text);
      }
      return new Promise(function(resolve, reject) {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.top = '-1000px';
        document.body.appendChild(area);
        area.select();
        const copied = document.execCommand('copy');
        document.body.removeChild(area);
        copied ? resolve() : reject();
      });
    }

    function copyButton(label, getText) {
      const btn = document.createElement('button');
      btn.className = 'copyButton';
      btn.setAttribute('type', 'button');
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
      btn.innerHTML = copyIcon;
      btn.addEventListener('click', function() {
        writeToClipboard(getText()).then(function() {
          btn.classList.add('copied');
          btn.innerHTML = copiedIcon;
          btn.setAttribute('aria-label', 'Copied');
          btn.setAttribute('title', 'Copied');
          setTimeout(function() {
            btn.classList.remove('copied');
            btn.innerHTML = copyIcon;
            btn.setAttribute('aria-label', label);
            btn.setAttribute('title', label);
          }, 1500);
        }, function() {});
      });
      return btn;
    }

    function table() {
        const tbl = document.createElement('table');
        tbl.classList.add('jsonata-example');
        tbl.innerHTML =
          '<tr><td>JSONata</td><td><pre><code></code></pre></td></tr>' +
          '<tr><td>Result</td><td><pre><code></code></pre></td></tr>';
        return tbl;
    }

    function addTables(codeBlockSelector, tbl) {
      document.querySelectorAll(codeBlockSelector).forEach(function(code) {
        const tblCpy = tbl.cloneNode(true);
        const expression = code.children[0].textContent;
        //       tbody         tr             td            pre           code
        tblCpy.childNodes[0].childNodes[0].childNodes[1].childNodes[0].childNodes[0].innerText = expression;
        tblCpy.childNodes[0].childNodes[1].childNodes[1].childNodes[0].childNodes[0].innerText = code.children[1].textContent;
        const cell = tblCpy.childNodes[0].childNodes[0].childNodes[1];
        cell.classList.add('copyable');
        cell.appendChild(copyButton('Copy the JSONata expression', function() { return expression; }));
        code.parentNode.insertBefore(tblCpy, code);
      });
    }

    function addCodeBlockButtons() {
      document.querySelectorAll('pre > code').forEach(function(code) {
        const pre = code.parentNode;
        if (pre.closest('.jsonata-example')) {
          return;
        }
        const wrapper = document.createElement('div');
        wrapper.className = 'copyable';
        pre.parentNode.insertBefore(wrapper, pre);
        wrapper.appendChild(pre);
        wrapper.appendChild(copyButton('Copy', function() { return code.textContent.replace(/\n$/, ''); }));
      });
    }

    addTables(
      '.jsonata-ex',
      table(),
    );
    addCodeBlockButtons();
  });
