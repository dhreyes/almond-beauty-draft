const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function loadDesign() {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const source = html.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/)[1];
  const scheduled = [];
  const Component = vm.runInNewContext(`(${source})`, {
    DCLogic: class {},
    React: { createRef: () => ({ current: null }) },
    setTimeout: (callback) => scheduled.push(callback),
  });
  return { component: new Component(), scheduled };
}

test('export update hook works when runtime passes only previous props', () => {
  const { component } = loadDesign();
  assert.doesNotThrow(() => component.componentDidUpdate({}));
});

test('page navigation reveals new content without re-running on animation ticks', () => {
  const { component, scheduled } = loadDesign();
  let reveals = 0;
  component.reveal = () => reveals++;
  component.state.page = 'services';
  component.componentDidUpdate({});
  for (const callback of scheduled.splice(0)) callback();
  assert.equal(reveals, 1);

  component.state.heroIdx = 1;
  component.componentDidUpdate({});
  assert.equal(scheduled.length, 0);

  component.state.page = 'location';
  component.componentDidUpdate({});
  for (const callback of scheduled.splice(0)) callback();
  assert.equal(reveals, 2);
});
