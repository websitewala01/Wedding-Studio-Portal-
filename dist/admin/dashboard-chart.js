const formatDate = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });

export function mountChart(container, template, bookings) {
  const fragment = template.content.cloneNode(true);
  const content = fragment.querySelector('[data-chart-content]');
  const filters = Array.from(fragment.querySelectorAll('[data-days]'));
  container.replaceChildren(fragment);

  function render(days) {
    const today = new Date();
    const end = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - days + 1);
    const step = days === 7 ? 1 : 7;
    const groups = [];
    for (let offset = 0; offset < days; offset += step) {
      const from = new Date(start.getFullYear(), start.getMonth(), start.getDate() + offset);
      const until = new Date(start.getFullYear(), start.getMonth(), start.getDate() + Math.min(offset + step, days));
      groups.push({ from, until, count: 0 });
    }
    for (const booking of bookings) {
      if (booking.receivedAt < +start || booking.receivedAt >= +end) continue;
      const group = groups.find(({ from, until }) => booking.receivedAt >= +from && booking.receivedAt < +until);
      if (group) group.count++;
    }

    const max = Math.max(...groups.map(group => group.count));
    if (!max) {
      const empty = document.createElement('p');
      empty.className = 'sd-empty sd-chart-empty';
      empty.textContent = 'No inquiries in this date range. Only submissions from this page session appear here.';
      content.replaceChildren(empty);
      return;
    }

    const chart = document.createElement('div');
    chart.className = 'sd-chart';
    const readout = document.createElement('p');
    readout.className = 'sd-chart-detail';
    const total = groups.reduce((sum, group) => sum + group.count, 0);
    const summary = total + (total === 1 ? ' inquiry' : ' inquiries') + ' in the last ' + days + ' days';
    readout.textContent = summary;

    groups.forEach(({ from, until, count }) => {
      const date = formatDate.format(from);
      const last = new Date(until.getFullYear(), until.getMonth(), until.getDate() - 1);
      const label = +from === +last ? date : formatDate.formatRange(from, last);
      const detail = label + ' · ' + count + (count === 1 ? ' inquiry' : ' inquiries');
      const bar = document.createElement('button');
      bar.type = 'button';
      bar.className = 'sd-chart-bar';
      bar.setAttribute('aria-label', detail);
      bar.title = detail;
      const fill = document.createElement('span');
      fill.style.setProperty('--height', (count / max * 100) + '%');
      const tick = document.createElement('small');
      tick.textContent = date;
      bar.append(fill, tick);
      const show = () => { readout.textContent = detail; };
      bar.addEventListener('focus', show);
      bar.addEventListener('pointerenter', show);
      bar.addEventListener('click', show);
      bar.addEventListener('blur', () => { readout.textContent = summary; });
      bar.addEventListener('pointerleave', () => { if (document.activeElement !== bar) readout.textContent = summary; });
      chart.append(bar);
    });
    content.replaceChildren(readout, chart);
  }

  filters.forEach(filter => filter.onclick = () => {
    filters.forEach(option => option.setAttribute('aria-pressed', String(option === filter)));
    render(Number(filter.dataset.days));
  });
  render(7);
}
