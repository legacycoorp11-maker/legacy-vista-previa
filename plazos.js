// Cuenta los días que faltan para cada plazo del SAR. Sin JavaScript se lee igual la fecha escrita.
(() => {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  document.querySelectorAll('[data-fecha]').forEach(el => {
    const [a, m, d] = el.dataset.fecha.split('-').map(Number);
    const dias = Math.round((new Date(a, m - 1, d) - hoy) / 864e5);
    if (dias < 0) el.classList.add('nov-paso');
    const marca = el.querySelector('.nov-cuenta');
    if (marca) marca.textContent = dias < 0 ? 'Ya pasó' : dias === 0 ? 'Es hoy' : dias === 1 ? 'Falta 1 día' : `Faltan ${dias} días`;
  });
})();
