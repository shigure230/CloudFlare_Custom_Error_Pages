const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { readFileSync, readdirSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const { Script } = require('node:vm');

const templates = version => join(__dirname, '..', version);
const readPage = (name, version = 'v4') => readFileSync(join(templates(version), name + '.html'), 'utf8');
const inlineScripts = html => [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];

test('templates keep their edge tokens and ship without a runtime fetch', () => {
  const challengeTokens = {
    'captcha.html': '::CF_WIDGET_BOX::',
    'ip_challenge.html': '::CF_WIDGET_BOX::',
    'managed.html': '::CF_WIDGET_BOX::',
    'javascript.html': '::IM_UNDER_ATTACK_BOX::'
  };
  const filenames = readdirSync(templates('v4')).filter(name => name.endsWith('.html'));
  for (const version of ['v4', 'v5']) {
    assert.deepEqual(readdirSync(templates(version)).filter(name => name.endsWith('.html')), filenames);
    for (const name of filenames) {
      const path = join(templates(version), name);
      const html = readFileSync(path, 'utf8');
      assert.doesNotMatch(html, /fetch\s*\(|<script\b[^>]+\bsrc\s*=|<link\b[^>]+\brel=["']stylesheet["']/i, path);
      assert.equal([...html.matchAll(/::RAY_ID::/g)].length, 1, path);
      const expected = version === 'v5' && name === 'javascript.html'
        ? '::CF_WIDGET_BOX::' : challengeTokens[name];
      const actual = html.match(/::(?:CF_WIDGET_BOX|CAPTCHA_BOX|IM_UNDER_ATTACK_BOX)::/g) || [];
      assert.deepEqual(actual, expected ? [expected] : [], path);
      if (expected) assert.ok(html.split('<body>')[1].includes(expected), path);
      const scripts = inlineScripts(html);
      assert.ok(scripts.length > 0, path);
      for (const [, attributes, source] of scripts) {
        if (version === 'v5') assert.match(attributes, /\bdata-cfasync="false"/, path);
        new Script(source, { filename: path });
      }
    }
  }
});

test('challenge pages show one set of prompts and one support link', () => {
  const legacy = readPage('javascript');
  assert.match(legacy, /<div style="display:none">::IM_UNDER_ATTACK_BOX::<\/div>/);
  assert.match(legacy, /id="cf-spinner-allow-5-secs" data-i18n="desc"/);
  const javascript = readPage('javascript', 'v5').split('<body>')[1].split(/<script\b/)[0];
  assert.match(javascript, /<div class="challenge-widget">\s*::CF_WIDGET_BOX::\s*<\/div>/);
  assert.doesNotMatch(javascript, /<h1\b|cf-spinner-|data-i18n="(?:desc|redirecting)"/);
  assert.match(javascript, /id="no-cookie-warning"/);
  assert.equal([...javascript.matchAll(/href="mailto:/g)].length, 1);
  for (const version of ['v4', 'v5']) {
    for (const name of ['captcha', 'ip_challenge', 'managed']) {
      const html = readPage(name, version);
      const markup = html.split('<body>')[1].split(/<script\b/)[0];
      assert.doesNotMatch(markup, /data-i18n="desc"/, name);
      assert.equal([...markup.matchAll(/href="mailto:/g)].length, 1, name);
    }
  }
});

test('v5 inlines the shared footer CSS and script in every template', () => {
  const css = readFileSync(join(__dirname, 'footer.css'), 'utf8').trim();
  for (const name of readdirSync(templates('v5')).filter(name => name.endsWith('.html'))) {
    const html = readFileSync(join(templates('v5'), name), 'utf8').replace(/\r\n/g, '\n');
    const generated = html.match(/<!-- BEGIN GENERATED FOOTER -->\n<style>([\s\S]*?)<\/style>\n<script data-cfasync="false">/);
    assert.equal(generated?.[1].trim(), css.replace(/\r\n/g, '\n'), name);
  }
  execFileSync(process.execPath, [join(__dirname, 'sync-footer.cjs'), '--check']);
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
  for (const version of ['v4', 'v5']) {
    for (const [name, boxToken] of [['500_errors', '500'], ['1000_errors', '1000']]) {
      assert.match(readPage(name, version), new RegExp(
        '<details[^>]*>\\s*<summary[^>]*>Technical details</summary>\\s*' +
        '<div id="cfbox">::CLOUDFLARE_ERROR_' + boxToken + 'S_BOX::</div>'
      ));
    }
  }

  const page = new Script(inlineScripts(readPage('500_errors', 'v5'))[1][2]);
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
