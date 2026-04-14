const params = new URLSearchParams(window.location.search);
const result = document.querySelector('#result');

function render(payload) {
  const blocks = payload.readings
    .map(
      (r) => `<article class="card"><h3>${r.title} — ${r.reference}</h3><p>${r.text}</p></article>`
    )
    .join('');

  result.innerHTML = `
    <p class="meta"><strong>${payload.date}</strong> • ${payload.type === 'service' ? 'Culto/Festa' : 'Diária'} • ${payload.translation}</p>
    ${blocks}
  `;
}

(async function load() {
  const date = params.get('date') || new Date().toISOString().slice(0, 10);
  const type = params.get('type') || 'daily';
  const translation = params.get('translation') || 'ARA';

  const query = new URLSearchParams({ date, type, translation });
  const response = await fetch(`/api/reading?${query}`);
  const payload = await response.json();
  render(payload);
})();
