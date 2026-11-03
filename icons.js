(function (global) {
  'use strict';
  const paths = {
    pin: ['M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z', 'M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z'],
    phone: ['M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z'],
    email: ['M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z', 'm22 6-10 7L2 6'],
    message: ['M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z', 'M8 11h.01M12 11h.01M16 11h.01'],
    clock: ['M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0Z', 'M12 6v6l4 2'],
    train: ['M7 3h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z', 'M4 11h16M12 3v8M8 15h.01M16 15h.01M8 19l-2 3M16 19l2 3'],
    parking: ['M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z', 'M9 17V7h4a3 3 0 1 1 0 6H9'],
    stairs: ['M3 20h5v-5h5v-5h5V5h3', 'M3 5h7M3 5v7M3 5l7 7'],
    arrow: ['M5 12h14', 'm12 5 7 7-7 7'],
    gift: ['M3 8h18v4H3ZM5 12v9h14v-9M12 8v13', 'M12 8H7.5A2.5 2.5 0 1 1 10 5.5L12 8Zm0 0h4.5A2.5 2.5 0 1 0 14 5.5L12 8Z'],
    package: ['m12 3 9 5-9 5-9-5 9-5ZM3 8v10l9 5 9-5V8M12 13v10M7.5 5.5l9 5'],
    check: ['m5 12 4 4L19 6'],
    globe: ['M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0Z', 'M2 12h20M12 2c6 6 6 14 0 20-6-6-6-14 0-20Z'],
    room: ['M4 22V4l12-2v20M16 6h4v16M2 22h20M12 12h.01'],
    gallery: ['M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z', 'm3 16 5-5 4 4 3-3 6 6M16 7h.01'],
    shield: ['m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6l9-4Z', 'm8 12 3 3 5-6'],
  };
  function make(name, size = 18) {
    const React = global.React;
    return React.createElement('svg', {
      viewBox: '0 0 24 24', width: size, height: size, fill: 'none',
      stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round',
      className: 'almond-icon', 'aria-hidden': true, focusable: false,
    }, ...(paths[name] || paths.pin).map((d, i) => React.createElement('path', { d, key: i })));
  }
  global.AlmondIcons = { make, names: Object.keys(paths) };
})(window);
