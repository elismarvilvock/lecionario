const dateInput = document.querySelector('#date');
const typeInput = document.querySelector('#type');
const translationInput = document.querySelector('#translation');
const result = document.querySelector('#result');
const loadButton = document.querySelector('#load');
const pdfButton = document.querySelector('#pdf');
const waButton = document.querySelector('#whatsapp');

let lastPayload = null;

dateInput.value = new Date().toISOString().slice(0, 10);

function toHtml(payload) {
  const cards = payload.readings
    .map(
      (r) => `
    <article class="card">
      <h3>${r.title} — ${r.reference}</h3>
      <p>${r.text}</p>
    </article>
  `
    )
    .join('');

  return `
    <p class="meta"><strong>Data:</strong> ${payload.date} | <strong>Tipo:</strong> ${payload.type === 'service' ? 'Culto/Festa' : 'Diária'} | <strong>Tempo:</strong> ${payload.season} | <strong>Tradução:</strong> ${payload.translation}</p>
    ${cards}
  `;
}

async function loadReading() {
  result.innerHTML = '<p>Carregando...</p>';

  const params = new URLSearchParams({
    date: dateInput.value,
    type: typeInput.value,
    translation: translationInput.value
  });

  const response = await fetch(`/api/reading?${params}`);
  const payload = await response.json();
  lastPayload = payload;
  result.innerHTML = toHtml(payload);
}

loadButton.addEventListener('click', loadReading);

pdfButton.addEventListener('click', async () => {
  if (!lastPayload) {
    await loadReading();
  }

  const response = await fetch('/api/export/pdf', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(lastPayload)
  });

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `lecionario-${lastPayload.date}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
});

waButton.addEventListener('click', async () => {
  if (!lastPayload) {
    await loadReading();
  }

  const body = lastPayload.readings
    .map((r) => `*${r.title}* (${r.reference})\n${r.text}`)
    .join('\n\n');
  const text = `Lecionário IELB - ${lastPayload.date}\nTipo: ${lastPayload.type === 'service' ? 'Culto/Festa' : 'Diária'}\nTradução: ${lastPayload.translation}\n\n${body}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
});

loadReading();
