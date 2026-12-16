(() => {
  const DAY = 864e5;
  const $ = (id) => document.getElementById(id);

  // base64url <-> UTF-8 text, so packed links survive æøå and emoji.
  function pack(text) {
    let bin = '';
    new TextEncoder().encode(text).forEach((b) => (bin += String.fromCharCode(b)));
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function unpack(code) {
    try {
      const bin = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
      return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
    } catch {
      return '';
    }
  }

  function readParams() {
    const params = new URLSearchParams(location.search);
    return params.has('q') ? new URLSearchParams(unpack(params.get('q'))) : params;
  }

  // A bare date ("2026-11-01") would be parsed as UTC; treat it as local midnight.
  function parseDate(value) {
    if (!value) return null;
    const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? value + 'T00:00' : value);
    return isNaN(date) ? null : date;
  }

  // Whole calendar days between two dates, unaffected by DST shifts.
  function daysBetween(from, to) {
    const utc = (d) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    return Math.max(0, Math.round((utc(to) - utc(from)) / DAY));
  }

  function showCounter(params, start) {
    const title = params.get('title') || '';
    const rate = parseFloat((params.get('rate') || '').replace(',', '.'));
    const unit = params.get('unit') || '';
    const fmt = new Intl.NumberFormat('da-DK', {
      minimumFractionDigits: Number.isInteger(rate) ? 0 : 2,
      maximumFractionDigits: 2,
    });

    $('title').textContent = title;
    if (title) document.title = title;
    $('value').hidden = !(rate > 0);

    function render() {
      const days = daysBetween(start, new Date());
      $('days').textContent = `${days} ${days === 1 ? 'dag' : 'dage'}`;
      if (rate > 0) $('value').textContent = fmt.format(days * rate) + (unit ? ` ${unit}` : '');
    }

    render();
    setInterval(render, 60e3); // picks up midnight if the page is left open
    $('counter').hidden = false;
  }

  function toDateInput(date) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  function showBuilder(params) {
    const form = $('form');
    const field = (name) => form.elements[name];
    const start = parseDate(params.get('since'));
    field('since').value = toDateInput(start || new Date());
    for (const name of ['title', 'rate', 'unit']) {
      if (params.get(name)) field(name).value = params.get(name);
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const out = new URLSearchParams();
      for (const name of ['since', 'title', 'rate', 'unit']) {
        const value = field(name).value.trim();
        if (value) out.set(name, value);
      }
      if (!out.get('rate')) out.delete('unit');
      const query = field('pack').checked ? 'q=' + pack(out.toString()) : out.toString();
      const url = `${location.origin}${location.pathname}?${query}`;
      $('link').href = url;
      $('link').textContent = url;
      $('copy').textContent = 'Kopiér';
      $('result').hidden = false;
    });

    $('copy').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText($('link').href);
        $('copy').textContent = 'Kopieret';
      } catch {
        $('copy').textContent = 'Kunne ikke kopiere';
      }
    });

    $('builder').hidden = false;
  }

  const params = readParams();
  const start = parseDate(params.get('since'));
  const editing = new URLSearchParams(location.search).has('edit');
  if (start && !editing) showCounter(params, start);
  else showBuilder(params);
})();
