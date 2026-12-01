const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function design() {
  const base = path.join(__dirname, '..');
  const React = {
    createRef: () => ({current: null}), Fragment: Symbol.for('react.fragment'),
    createElement: (type, props, ...children) => ({$$typeof: Symbol.for('react.element'), type, props: {...props, children}}),
  };
  const document = {documentElement: {lang: 'en'}, title: ''};
  const window = {React, scrollTo() {}};
  const context = vm.createContext({window, document, React, console, DCLogic: class {
    props = {};
    setState(update) { this.state = {...this.state, ...(typeof update === 'function' ? update(this.state) : update)}; }
  }});
  for (const file of ['site-config.js', 'copy.js', 'i18n.js', 'icons.js', 'packages.js', 'media.js']) vm.runInContext(fs.readFileSync(path.join(base,file),'utf8'),context);
  const source = fs.readFileSync(path.join(base,'index.html'),'utf8').match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/)[1];
  const Component = vm.runInContext(`(${source})`,context);
  return {component: new Component(), window, document};
}

test('the actual component translates static copy, services and package details together', () => {
  const {component} = design();
  component.state.lang = 'uk';
  component.state.modal = 'package';
  component.state.packageId = 'holiday';
  const values = component.renderVals();
  assert.equal(values.visibleCats[0].id, 'Manicures');
  assert.equal(values.visibleCats[0].title, 'Манікюр');
  assert.match(values.visibleCats[0].items[0].desc, /європейській/);
  assert.ok(Object.values(values.copy).includes('Правила'));
  assert.equal(values.packages.length, 3);
  assert.deepEqual(Array.from(values.packages, pack=>pack.priceLabel), ['$235','$330','$650']);
  assert.equal(values.modalTitle, 'Святковий пакет');
  assert.equal(values.selectedPackage.validityLabel, 'Термін дії — 3 місяці');
  assert.equal(values.packages[0].validityLabel, 'Термін дії — 6 місяців');
  assert.equal(values.preOpening, true);
});

test('language switching updates document metadata and preserves service filter behavior', () => {
  const {component, document} = design();
  component.changeLanguage('ru');
  assert.equal(document.documentElement.lang, 'ru');
  assert.match(document.title, /Предпросмотр/);
  const initial = component.renderVals();
  initial.catChips.find(chip=>chip.label === 'Педикюр').onClick();
  const filtered = component.renderVals();
  assert.equal(filtered.visibleCats.length, 1);
  assert.equal(filtered.visibleCats[0].id, 'Pedicures');
  assert.equal(filtered.visibleCats[0].title, 'Педикюр');
  filtered.navItems[1].onClick();
  assert.equal(component.state.page, 'about');
  assert.equal(component.state.lang, 'ru');
  assert.equal(component.renderVals().isAbout, true);
});

test('package listings are separate from filters and service-category loops', () => {
  const html = fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').split('<x-dc>')[1].split('</x-dc>')[0];
  const stack = [];
  const voidTags = new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);
  let packageSections = 0;
  for (const match of html.matchAll(/<(\/?)([a-z][a-z0-9-]*)(\s[^>]*?)?>/gi)) {
    const [,closing,name,attributes=''] = match;
    if (closing) {
      const index = stack.map(tag=>tag.name).lastIndexOf(name);
      if (index >= 0) stack.splice(index);
    } else if (!voidTags.has(name)) {
      if (name === 'section' && attributes.includes('class="almond-packages"')) {
        packageSections++;
        assert.ok(!stack.some(tag=>tag.attributes.includes('role="tablist"') || (tag.name==='sc-for' && /visibleCats|catChips/.test(tag.attributes))), 'Package cards must not be nested in a filter control or repeated for each service category');
      }
      stack.push({name,attributes});
    }
  }
  assert.equal(packageSections, 2, 'Home and Services each need one shared package listing');
});

test('both map actions use the corrected full address in every language', () => {
  const {component, window} = design();
  for (const lang of ['en', 'uk', 'ru']) {
    component.changeLanguage(lang);
    const values = component.renderVals();
    assert.equal(new URL(values.mapUrl).searchParams.get('q'), window.AlmondSite.address);
    assert.equal(new URL(values.mapUrl).searchParams.get('hl'), lang);
    assert.equal(new URL(values.directionsUrl).searchParams.get('destination'), window.AlmondSite.address);
    assert.equal(values.copy.k049, '2629 Connecticut Ave NW, Suite 200');
    assert.equal(values.team[1].name, 'Olesia Karpets');
  }
});

test('Fresha links stay hidden until configured and do not announce an unconfirmed opening', () => {
  const {component, window} = design();
  component.renderVals().primaryAction();
  let values = component.renderVals();
  assert.equal(values.showBookingLink, false);
  assert.equal(values.modalTitle, 'Booking connection pending');
  assert.equal(values.bookingUrl, null);

  const fixtureUrl = 'https://www.fresha.com/book-now/almond-test-fixture';
  window.AlmondSite = {...window.AlmondSite, freshaBookingUrl: fixtureUrl};
  for (const lang of ['en', 'uk', 'ru']) {
    component.changeLanguage(lang);
    values = component.renderVals();
    assert.equal(values.showBookingLink, true);
    assert.equal(values.bookingUrl, fixtureUrl);
    assert.equal(values.preOpening, true);
    assert.doesNotMatch(values.promo, /Now open|Ми відкрилися|Мы открылись/);
  }
});

test('the owner-supplied video is silent and avoids autoplay for reduced motion', () => {
  const {component} = design();
  component.reduce = true;
  const values = component.renderVals();
  assert.equal(values.heroMedia.type, 'video');
  assert.equal(values.heroMedia.props.autoPlay, false);
  assert.equal(values.heroMedia.props.muted, true);
  assert.equal(values.heroMedia.props.playsInline, true);
  assert.equal(values.videoToggleLabel, 'Play video');
  assert.equal(values.heroMedia.props.src, './assets/almond-home-loop-blue-first.mp4');
  assert.equal(values.heroMedia.props.loop, true);
});

test('portfolio filters retain all supplied manicure work and avoid using it as pedicure photos', () => {
  const {component} = design();
  for (const lang of ['en', 'uk', 'ru']) {
    component.changeLanguage(lang);
    component.state.gal = 'All';
    let values = component.renderVals();
    assert.equal(values.galleryItems.length, 6);
    assert.equal(values.homeGallery.length, 6);
    assert.equal(values.portfolioVideos.length, 2);
    assert.ok(values.team.every(person=>person.photo && fs.existsSync(path.join(__dirname,'..',person.photo))));
    for (const item of values.galleryItems) assert.ok(fs.existsSync(path.join(__dirname,'..',item.src)));
    component.state.gal = 'Manicure';
    assert.equal(component.renderVals().galleryItems.length, 6);
    component.state.gal = 'Design';
    values = component.renderVals();
    assert.equal(values.galleryItems.length, 4);
    assert.ok(values.galleryItems.some(photo=>photo.id === 'white-french'));
    values.svcTabs[1].onClick();
    values = component.renderVals();
    assert.ok(values.svcFrames.every(frame=>frame.isPlaceholder && !frame.src));
    assert.equal(values.visibleCats.find(category=>category.id === 'Pedicures').hasPhoto, false);
  }
});
