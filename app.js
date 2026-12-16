(() => {
  const DAY = 864e5;

  // Length of each "per" period in ms (month/year use Gregorian averages).
  const PERIODS = {
    hour: 36e5,
    day: DAY,
    week: 7 * DAY,
    month: 30.436875 * DAY,
    year: 365.2425 * DAY,
  };

  // [element id, singular, plural, size in ms]
  const PARTS = [
    ['days', 'dag', 'dage', DAY],
    ['hours', 'time', 'timer', 36e5],
    ['minutes', 'minut', 'minutter', 6e4],
    ['seconds', 'sekund', 'sekunder', 1e3],
  ];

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

  function showCounter(params, start) {
    const title = params.get('title') || '';
    const rate = parseFloat(params.get('rate'));
    const period = PERIODS[params.get('per')] || PERIODS.day;
    const unit = params.get('unit') || '';
    const dec = Math.min(Math.max(parseInt(params.get('dec') ?? '2', 10) || 0, 0), 6);
    const fmt = new Intl.NumberFormat('da-DK', {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec,
    });

    $('title').textContent = title;
    if (title) document.title = title;
    const valueEl = $('value');
    valueEl.hidden = !(rate > 0);

    function render() {
      const elapsed = Math.max(0, Date.now() - start.getTime());
      let rest = elapsed;
      for (const [id, one, many, size] of PARTS) {
        const n = Math.floor(rest / size);
        rest -= n * size;
        $(id).textContent = `${n} ${n === 1 ? one : many}`;
      }
      if (rate > 0) {
        valueEl.textContent = fmt.format((rate * elapsed) / period) + (unit ? ` ${unit}` : '');
      }
    }

    render();
    setInterval(render, 250);
    $('counter').hidden = false;
  }

  function toLocalInput(date) {
    return new Date(date.getTime() - date.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
  }

  function showBuilder(params) {
    const form = $('form');
    const field = (name) => form.elements[name];
    const start = parseDate(params.get('since'));
    field('since').value = toLocalInput(start || new Date());
    for (const name of ['title', 'rate', 'per', 'unit']) {
      if (params.get(name)) field(name).value = params.get(name);
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const out = new URLSearchParams();
      for (const name of ['since', 'title', 'rate', 'per', 'unit']) {
        const value = field(name).value.trim();
        if (value) out.set(name, value);
      }
      if (!out.get('rate')) {
        out.delete('per');
        out.delete('unit');
      }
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
