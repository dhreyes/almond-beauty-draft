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
  assert.equal(i18n.translate('2629 Connecticut Ave NW, Suite 200', 'ru'), '2629 Connecticut Ave NW, Suite 200');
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

test('new palette, booking and video feedback translates while corrected names and address stay exact', () => {
  const updatedCopy = [
    'Color: ivory, deep blue, and warm gold from the ALMOND logo.',
    'Book with Fresha',
    'Choose your service, technician, and appointment time on Fresha.',
    'ALMOND’s booking link is being connected. Please contact us to arrange your visit.',
    'Booking connection pending',
    'Online booking',
    'Watch the salon preview',
    'Pause video',
    'Play video',
    'Illustrative nail-care film',
    'Stock footage · salon photos coming soon',
    'Design preview · Photos and reviews pending · Form and chat are demonstrations',
    'Opening soon. Contact us for opening details.',
    'Call, text, WhatsApp, or email.',
    'Review draft. Explore the pages, service filters, language options, package and gift-card previews. Form and chat interactions are demonstrations only. Phone, text, WhatsApp, and email links open your device’s usual apps.',
    'Salon, nail-work, and technician photos from Lillia (timing TBD). Striped boxes are placeholders; the hero film is illustrative stock footage.',
    'The booking button opens ALMOND’s Fresha page once its verified direct link is configured. Opening status is managed separately.',
    'Logo: almond and leaf design from the latest owner reference.',
  ];
  for (const lang of ['uk', 'ru']) {
    for (const text of updatedCopy) assert.notEqual(i18n.translate(text, lang), text);
    for (const proper of ['Olesia Karpets','2629 Connecticut Ave NW, Suite 200','Washington, DC 20008']) {
      assert.equal(i18n.translate(proper, lang), proper);
    }
  }
  assert.ok(!JSON.stringify(i18n.catalog).includes('2639 Connecticut'));
  assert.ok(!JSON.stringify(i18n.catalog).includes('Olisia Karpets'));
  const palette = 'Color: ivory, deep blue, and warm gold from the ALMOND logo.';
  assert.equal(readBrowserData('copy.js', 'AlmondCopy').k157, palette);
  assert.equal(i18n.translate(palette, 'uk'), 'Кольори: слонова кістка, глибокий синій і тепле золото з логотипа ALMOND.');
  assert.equal(i18n.translate(palette, 'ru'), 'Цвета: слоновая кость, глубокий синий и тёплое золото из логотипа ALMOND.');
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

test('supplied photo captions and updated material notes translate without product claims', () => {
  const captions = [
    'Pearl nude manicure', 'Classic red manicure', 'Pink French tips',
    'Red manicure detail', 'Soft shimmer manicure', 'White French tips',
  ];
  const photoNotes = [
    'Selected manicure work',
    'Design preview · Reviews and salon photos pending · Form and chat are demonstrations',
    'Five nail-work photos and portraits of Lillia, Olesia, and Nataliia are supplied. Salon and pedicure photos are still pending. The hero film is illustrative stock footage.',
    'Stock footage · salon film coming soon',
    'Nail-care close-up',
    'From our portfolio',
    'Six nail-work photos, three technician portraits, and a nail-care video are supplied. Salon and pedicure photos are still pending.',
    'Nail-care videos',
    'Manicure video 1',
    'Manicure video 2',
    'Six nail-work photos, three technician portraits, and two nail-care videos are supplied. Salon and pedicure photos are still pending.',
  ];
  for (const lang of ['uk', 'ru']) {
    for (const text of [...captions, ...photoNotes]) assert.notEqual(i18n.translate(text, lang), text);
    for (const text of captions) assert.doesNotMatch(i18n.translate(text, lang), /gel|гель|акрил/i);
    assert.equal(i18n.translate('Lillia Bright', lang), 'Lillia Bright');
    assert.equal(i18n.translate('Nataliia', lang), 'Nataliia');
    const note = i18n.translate(photoNotes[2], lang);
    for (const name of ['Lillia', 'Olesia', 'Nataliia']) assert.ok(note.includes(name));
  }
});

test('all static website copy translates except intentional proper names and contact details', () => {
  const copy = readBrowserData('copy.js', 'AlmondCopy');
  const preserve = /^(?:ALMOND(?: Beauty Salon)?|Beauty Salon|Olesia Karpets|2629 Connecticut Ave NW, Suite 200|Washington, DC 20008|almondubs@gmail\.com|202-373-8695|WhatsApp|© 2026 ALMOND Beauty Salon|[\d$%·., –—]+)$/;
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

test('all supplied portfolio captions translate while media paths and technician names stay exact', () => {
  const media = readBrowserData('media.js', 'AlmondMedia');
  for (const lang of ['uk', 'ru']) {
    const translated = i18n.translateTree(media, lang);
    media.photos.forEach((source, index) => {
      const result = translated.photos[index];
      assert.notEqual(result.caption, source.caption, `${lang} photo caption: ${source.id}`);
      assert.equal(result.id, source.id);
      assert.equal(result.src, source.src);
      assert.equal(result.width, source.width);
      assert.equal(result.height, source.height);
    });
    media.team.forEach((source, index) => {
      assert.equal(translated.team[index].name, source.name);
      assert.equal(translated.team[index].photo, source.photo);
    });
    media.videos.forEach((source, index) => {
      const result = translated.videos[index];
      assert.notEqual(result.caption, source.caption, `${lang} video caption: ${source.src}`);
      assert.equal(result.src, source.src);
      assert.equal(result.poster, source.poster);
    });
  }
});
