const assert = require('node:assert/strict');
const { readFileSync, readdirSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const { Script } = require('node:vm');

const templates = join(__dirname, '..', 'v4');
const readPage = name => readFileSync(join(templates, name + '.html'), 'utf8');
const inlineScripts = html => [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];

test('templates keep their edge tokens and ship without a runtime fetch', () => {
  const challengeTokens = {
    'captcha.html': '::CF_WIDGET_BOX::',
    'ip_challenge.html': '::CF_WIDGET_BOX::',
    'managed.html': '::CF_WIDGET_BOX::',
    'javascript.html': '::IM_UNDER_ATTACK_BOX::'
  };
  for (const name of readdirSync(templates).filter(name => name.endsWith('.html'))) {
    const html = readFileSync(join(templates, name), 'utf8');
    assert.doesNotMatch(html, /fetch\s*\(|<script\b[^>]+\bsrc\s*=/, name);
    assert.equal([...html.matchAll(/::RAY_ID::/g)].length, 1, name);
    const body = html.split('<body>')[1];
    const expected = challengeTokens[name];
    const actual = body.match(/::(?:CF_WIDGET_BOX|CAPTCHA_BOX|IM_UNDER_ATTACK_BOX)::/g) || [];
    assert.deepEqual(actual, expected ? [expected] : [], name);
    for (const [, source] of inlineScripts(html)) new Script(source, { filename: name });
  }
});

test('challenge pages show one set of prompts and one support link', () => {
  const javascript = readPage('javascript');
  assert.match(javascript, /<div style="display:none">::IM_UNDER_ATTACK_BOX::<\/div>/);
  assert.match(javascript, /id="cf-spinner-allow-5-secs" data-i18n="desc"/);
  assert.match(javascript, /id="cf-spinner-redirecting"[^>]*style="display:none"/);
  for (const name of ['captcha', 'ip_challenge', 'managed']) {
    const html = readPage(name);
    const markup = html.split('<body>')[1].split('<script>')[0];
    assert.doesNotMatch(markup, /data-i18n="desc"/, name);
    assert.equal([...markup.matchAll(/href="mailto:/g)].length, 1, name);
  }
});

function element(textContent = '') {
  return {
    textContent,
    children: [],
    style: {},
    events: {},
    setAttribute() {},
    classList: { add() {} },
    appendChild(child) { this.children.push(child); },
    addEventListener(type, handler) { this.events[type] = handler; }
  };
}

test('the footer hides missing diagnostics, masks compressed IPv6 and copies the injected Ray ID', async () => {
  const footer = new Script(readFileSync(join(__dirname, 'footer.js'), 'utf8'));

  function render({ ip = '::CLIENT_IP::', ray = '::RAY_ID::', geo = '::GEO::' } = {}) {
    const elements = {
      meta: { style: { display: 'none' } },
      'mi-ip': element(), 'mi-ray': element(), 'mi-geo': element(),
      'm-ip': element(ip), 'm-ray': element(ray), 'm-geo': element(geo)
    };
    const copied = [];
    footer.runInNewContext({
      document: {
        documentElement: { lang: 'en' },
        getElementById: id => elements[id],
        createElement: () => element()
      },
      navigator: { clipboard: { writeText: async value => copied.push(value) } },
      clearTimeout() {},
      setTimeout() {}
    });
    return { elements, copied };
  }

  const missing = render().elements;
  assert.equal(missing.meta.style.display, 'none');
  assert.equal(missing['mi-ray'].children.length, 0);
  assert.equal(missing['m-ray'].textContent, '');

  const { elements, copied } = render({ ip: '2001:db8::42', ray: '0123456789abcdef-NRT' });
  assert.equal(elements.meta.style.display, '');
  assert.equal(elements['mi-geo'].style.display, 'none');
  const ip = elements['m-ip'];
  assert.equal(ip.textContent, '2001:db8:xxxx:xxxx');
  ip.events.keydown({ key: 'Enter', preventDefault() {} });
  assert.equal(ip.textContent, '2001:db8::42');
  ip.events.click();
  assert.equal(ip.textContent, '2001:db8:xxxx:xxxx');
  await elements['mi-ray'].children[0].events.click();
  assert.deepEqual(copied, ['0123456789abcdef-NRT']);
});

test('5XX and 1XXX expose native details, and TLS errors show contact guidance', () => {
  for (const [name, boxToken] of [['500_errors', '500'], ['1000_errors', '1000']]) {
    assert.match(readPage(name), new RegExp(
      '<details[^>]*>\\s*<summary[^>]*>Technical details</summary>\\s*' +
      '<div id="cfbox">::CLOUDFLARE_ERROR_' + boxToken + 'S_BOX::</div>'
    ));
  }

  const page = new Script(inlineScripts(readPage('500_errors'))[1][1]);
  for (const [message, code, canRetry] of [
    ['Error code 524', '524', true],
    ['Error reference number: 525', '525', false],
    ['Error 526', '526', false],
    ['Ray ID: 526', undefined, true]
  ]) {
    const box = { textContent: message, parentElement: {}, querySelector: () => null };
    const retry = { style: { display: 'none' } };
    const num = { setAttribute: (_, value) => { num.code = value; } };
    const contact = { getAttribute: () => 'contact' };
    const elements = { cfbox: box, retry, num };
    const context = {
      document: {
        documentElement: {},
        getElementById: id => elements[id],
        querySelectorAll: () => [contact]
      },
      navigator: { language: 'en' }
    };
    page.runInNewContext(context);
    assert.equal(num.code, code);
    assert.equal(retry.style.display !== 'none', canRetry);
    const copy = context.i18n.en;
    assert.equal(contact.innerHTML, canRetry ? copy.contact : copy.tlsContact);
  }
});
