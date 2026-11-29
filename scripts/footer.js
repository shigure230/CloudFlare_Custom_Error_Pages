(function () {
  'use strict';

  const meta = document.getElementById('meta');
  const values = {};
  for (const field of ['ip', 'ray', 'geo']) {
    const item = document.getElementById('mi-' + field);
    const element = document.getElementById('m-' + field);
    const text = element.textContent.trim();
    const value = /^::[A-Z_]+::$/.test(text) ? '' : text;
    if (!value) item.style.display = 'none';
    element.textContent = value;
    values[field] = value;
  }

  const labels = {
    en: { showIp: 'Show full IP', hideIp: 'Hide IP', copy: 'Copy Ray ID', copied: 'Copied' },
    zh: { showIp: '显示完整 IP', hideIp: '隐藏 IP', copy: '复制 Ray ID', copied: '已复制' },
    ja: { showIp: 'IP を表示', hideIp: 'IP を隠す', copy: 'Ray ID をコピー', copied: 'コピーしました' }
  };
  const lang = document.documentElement.lang.toLowerCase().slice(0, 2);
  const t = labels[lang] || labels.en;

  if (values.ip) {
    const ip = document.getElementById('m-ip');
    const full = values.ip;
    let masked;
    if (full.includes(':')) {
      const prefix = full.split(':').slice(0, -2).join(':').replace(/:+$/, '');
      masked = prefix ? prefix + ':xxxx:xxxx' : 'xxxx:xxxx';
    } else {
      const prefix = full.match(/^\d{1,3}\.\d{1,3}(?=\.\d{1,3}\.\d{1,3}$)/);
      masked = prefix ? prefix[0] + '.xxx.xxx' : 'xxx.xxx.xxx.xxx';
    }

    let expanded = false;
    function renderIp() {
      ip.textContent = expanded ? full : masked;
      ip.title = expanded ? t.hideIp : t.showIp;
    }
    function toggleIp() {
      expanded = !expanded;
      renderIp();
    }

    ip.classList.add('ip-mask');
    ip.setAttribute('role', 'button');
    ip.tabIndex = 0;
    ip.addEventListener('click', toggleIp);
    ip.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggleIp();
      }
    });
    renderIp();
  }

  if (values.ray) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy-id';
    button.setAttribute('aria-label', t.copy);
    button.title = t.copy;
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' +
      '<rect x="9" y="9" width="11" height="11" rx="2"></rect>' +
      '<path d="M6 15H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1"></path>' +
      '</svg><span class="copy-ok" aria-hidden="true">✓</span>';

    function fallbackCopy() {
      const input = document.createElement('textarea');
      input.value = values.ray;
      input.readOnly = true;
      input.style.position = 'fixed';
      input.style.top = '-1000px';
      document.body.appendChild(input);
      try {
        input.select();
        return document.execCommand('copy');
      } catch (error) {
        return false;
      } finally {
        input.remove();
      }
    }

    let resetCopy;
    button.addEventListener('click', async function () {
      try {
        await navigator.clipboard.writeText(values.ray);
      } catch (error) {
        if (!fallbackCopy()) return;
      }
      button.classList.add('copied');
      button.title = t.copied;
      clearTimeout(resetCopy);
      resetCopy = setTimeout(function () {
        button.classList.remove('copied');
        button.title = t.copy;
      }, 1400);
    });

    document.getElementById('mi-ray').appendChild(button);
  }

  if (values.ip || values.ray || values.geo) meta.style.display = '';
})();
