const assert = require('node:assert/strict');
const test = require('node:test');
const i18n = require('../i18n.js');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function readBrowserData(filename, exportName) {
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', filename), 'utf8'), context);
  return context.window[exportName];
}

test('all catalog entries have both complete translations', () => {
  assert.ok(Object.keys(i18n.catalog).length > 150);
  for (const [source, entry] of Object.entries(i18n.catalog)) {
    assert.ok(entry.uk && entry.uk.trim(), `Missing Ukrainian: ${source}`);
    assert.ok(entry.ru && entry.ru.trim(), `Missing Russian: ${source}`);
  }
});

test('language normalization, fallback, and surrounding whitespace are preserved', () => {
  assert.equal(i18n.translate('  Services & Prices\n', 'uk'), '  Послуги та ціни\n');
  assert.equal(i18n.translate('Services & Prices', 'ua'), 'Послуги та ціни');
  assert.equal(i18n.translate('Services & Prices', 'de'), 'Services & Prices');
  assert.equal(i18n.translate('2639 Connecticut Ave NW', 'ru'), '2639 Connecticut Ave NW');
  assert.equal(i18n.translate('Phone', 'uk'), 'Телефон');
  assert.equal(i18n.translate('Phone', 'ru'), 'Телефон');
  assert.equal(i18n.translate('SMS', 'uk'), 'SMS');
  assert.equal(i18n.translate('SMS', 'ru'), 'SMS');
});

test('composed photo labels and gift-card dialogs translate all surrounding text', () => {
  assert.equal(i18n.translate('European gel manicure, short nails · photo 2 pending', 'uk'), 'Європейський гель-манікюр, короткі нігті · фото 2 очікується');
  assert.equal(i18n.translate('Photo pending · Chrome finish', 'ru'), 'Фото ожидается · Хромовое покрытие');
  const value = i18n.translate('Gift cards in any amount will be available online and in the salon. Contact us about a $175 gift card.', 'uk');
  assert.ok(value.includes('$175'));
  assert.ok(!value.includes('Contact us'));
  assert.ok(!i18n.translate('Gift cards in any amount will be available online and in the salon. Contact us about a $ — gift card.', 'ru').includes('Contact us'));
});

test('translated display trees preserve behavior, structural keys, refs and user text', () => {
  const onClick = () => 'clicked';
  const reactElement = { $$typeof: Symbol.for('react.element'), props: { children: 'Gallery' } };
  const ref = { current: null };
  const source = {
    title: 'Gallery', id: 'Gallery', fName: 'Gallery', chatLog: [{text:'Gallery'}],
    button: { label: 'Contact us', onClick }, element: reactElement, ref,
    list: [{ caption: 'Gel manicure', cat: 'Manicure' }],
  };
  const output = i18n.translateTree(source, 'ru');
  assert.equal(output.title, 'Галерея');
  assert.equal(output.button.label, 'Связаться');
  assert.equal(output.list[0].caption, 'Гель-маникюр');
  assert.equal(output.id, 'Gallery');
  assert.equal(output.list[0].cat, 'Manicure');
  assert.equal(output.fName, 'Gallery');
  assert.equal(output.chatLog, source.chatLog);
  assert.equal(output.button.onClick, onClick);
  assert.equal(output.element, reactElement);
  assert.equal(output.ref, ref);
  assert.equal(source.title, 'Gallery');
});

test('all static website copy translates except intentional proper names and contact details', () => {
  const copy = readBrowserData('copy.js', 'AlmondCopy');
  const preserve = /^(?:ALMOND(?: Beauty Salon)?|Beauty Salon|2639 Connecticut Ave NW|Washington, DC 20008|almondubs@gmail\.com|202-373-8695|WhatsApp|© 2026 ALMOND Beauty Salon|[\d$%·., –—]+)$/;
  for (const [key, text] of Object.entries(copy)) {
    if (preserve.test(text.trim())) continue;
    for (const lang of ['uk', 'ru']) {
      assert.notEqual(i18n.translate(text, lang), text, `Missing ${lang} ${key}: ${text}`);
    }
  }
});

test('all confirmed package display fields translate without changing IDs or prices', () => {
  const packages = readBrowserData('packages.js', 'AlmondPackages');
  for (const lang of ['uk', 'ru']) {
    const translated = i18n.translateTree(packages, lang);
    packages.forEach((source, index) => {
      const result = translated[index];
      assert.equal(result.id, source.id);
      assert.equal(result.price, source.price);
      for (const field of ['name','visitsLabel','description','validityLabel','note']) {
        if (source[field]) assert.notEqual(result[field], source[field], `${lang} package ${source.id}: ${field}`);
      }
      source.items.forEach((text, item) => assert.notEqual(result.items[item], text));
    });
  }
});
