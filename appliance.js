(() => {
  'use strict';
  const form = document.querySelector('form[data-device]');
  const out = form.querySelector('output');
  const mode = form.dataset.device;
  const number = id => form.querySelector('#' + id).valueAsNumber;
  const fmt = n => n > 0 && n < .01 ? '<0.01' : n.toLocaleString('en-US', {maximumFractionDigits:2});
  const load = {
    refrigerator: () => number('kwh') * 1000 / number('period'),
    router: () => number('router') + number('modem') + number('other'),
    cpap: () => number('measured') / number('period'),
    'home-office': () => number('computer') + number('monitor') + number('other'),
    lighting: () => number('lamps') * number('watts'),
    fan: () => number('watts') * number('fans')
  };
  function render() {
    out.replaceChildren();
    if (mode === 'cpap' && [...form.querySelectorAll('input')].every(e => !e.value)) {
      out.textContent = 'Enter your measurements and battery information to see an energy estimate.';
      return;
    }
    if (!form.checkValidity()) {
      const invalid = form.querySelector('input:invalid');
      const field = invalid.labels[0].textContent.trim();
      out.textContent = field + ' needs a ' + (invalid.step === '1' ? 'whole number' : 'number') +
        ' from ' + invalid.min + ' to ' + invalid.max + '.';
      return;
    }
    const watts = load[mode]();
    const hours = number('hours');
    const usableShare = number('eff') * number('charge') / 100;
    const result = estimate(number('wh'), usableShare, watts, hours);
    if (!result) {
      out.textContent = 'Enter a positive average load and available battery energy.';
      return;
    }
    const add = (tag, text) => {
      const node = document.createElement(tag);
      node.textContent = text;
      out.append(node);
    };
    const duration = result.runtime < 1 ? fmt(60 * result.runtime) + ' min' : fmt(result.runtime) + ' h';
    add('strong', '≈ ' + duration);
    add('span', fmt(result.usable) + ' Wh available ÷ ' + fmt(watts) + ' W average load.');
    add('span', fmt(hours) + ' h uses about ' + fmt(hours * watts) + ' Wh at the device. At this charge and usable share, that corresponds to ' + Math.ceil(result.required).toLocaleString('en-US') + ' Wh of rated capacity, rounded up.');
    if (mode === 'cpap') add('span', 'Energy estimate only. This cannot confirm safe therapy, compatibility or uninterrupted operation.');
    if (mode === 'refrigerator') add('span', 'The compressor must also be able to start. This estimate cannot predict food temperature.');
    if (mode === 'router') add('span', 'This covers the equipment you entered. Internet service can still fail upstream.');
  }
  form.addEventListener('input', render);
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('reset', () => queueMicrotask(render));
  render();
})();
