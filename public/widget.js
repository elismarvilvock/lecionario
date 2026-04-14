(function () {
  const script = document.currentScript;
  if (!script) return;

  const origin = new URL(script.src).origin;
  const date = script.dataset.date || new Date().toISOString().slice(0, 10);
  const type = script.dataset.type || 'daily';
  const translation = script.dataset.translation || 'ARA';
  const height = script.dataset.height || '480';

  const iframe = document.createElement('iframe');
  iframe.src = `${origin}/widget.html?date=${encodeURIComponent(date)}&type=${encodeURIComponent(type)}&translation=${encodeURIComponent(translation)}`;
  iframe.width = '100%';
  iframe.height = `${height}`;
  iframe.style.border = '1px solid #d9deea';
  iframe.style.borderRadius = '10px';

  script.parentNode?.insertBefore(iframe, script.nextSibling);
})();
