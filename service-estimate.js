const formatRubles = new Intl.NumberFormat('ru-RU');

function priceRange(min, max) {
  return `${formatRubles.format(min)}–${formatRubles.format(max)} ₽`;
}

document.querySelectorAll('[data-service-estimate]').forEach((estimate) => {
  const inputs = Array.from(estimate.querySelectorAll('[data-price-min]'));
  const hourlyJob = inputs.find((input) => input.hasAttribute('data-hourly'));
  const hoursGroup = estimate.querySelector('[data-estimate-hours]');
  const hours = hoursGroup.querySelector('select');
  const total = estimate.querySelector('[data-estimate-total]');
  const note = estimate.querySelector('[data-estimate-note]');
  const reset = estimate.querySelector('[data-estimate-reset]');

  function render(replacement = '') {
    const selected = inputs.filter((input) => input.checked);
    const hourlySelected = hourlyJob.checked;
    const duration = Number(hours.value);
    const hourlyUnknown = hourlySelected && !duration;
    const fixedSelection = selected.filter((input) => input !== hourlyJob || duration);
    const range = fixedSelection.reduce(
      ([min, max], input) => {
        const quantity = input === hourlyJob ? duration : 1;
        return [min + Number(input.dataset.priceMin) * quantity, max + Number(input.dataset.priceMax) * quantity];
      },
      [0, 0],
    );

    hoursGroup.hidden = !hourlySelected;
    if (!hourlySelected) hours.value = '';
    reset.hidden = !selected.length;
    const hourlyRate = priceRange(Number(hourlyJob.dataset.priceMin), Number(hourlyJob.dataset.priceMax));
    const messages = [];

    if (fixedSelection.length) {
      total.textContent = priceRange(...range);
      if (hourlyUnknown) messages.push(`Подвеска отдельно — ${hourlyRate} в час. Укажите число часов, если оно известно.`);
    } else if (hourlyUnknown) {
      total.textContent = `${hourlyRate} / час`;
      messages.push('Укажите число часов, если оно известно.');
    } else {
      total.textContent = 'Выберите работы';
    }
    if (replacement) messages.push(replacement);
    note.textContent = messages.join(' ');
    note.hidden = !messages.length;
  }

  inputs.forEach((input) => {
    input.addEventListener('change', () => {
      const group = input.dataset.exclusiveGroup;
      const alternative = group && input.checked
        ? inputs.find((other) => other !== input && other.checked && other.dataset.exclusiveGroup === group)
        : null;

      if (alternative) {
        alternative.checked = false;
        render(input.value === 'maintenance'
          ? 'Выбрано ТО. Состав обслуживания уточнит мастер.'
          : 'Выбрана отдельная замена моторного масла.');
      } else {
        render();
      }
    });
  });

  hours.addEventListener('change', () => render());
  reset.addEventListener('click', () => {
    inputs.forEach((input) => { input.checked = false; });
    hours.value = '';
    render();
    inputs[0].focus();
  });
  render();
});
