(() => {
  'use strict';
  const button = document.querySelector('#copiar-correo');
  const status = document.querySelector('#copia-estado');
  const email = 'danielasphalt8@gmail.com';
  if (!button || !status) return;
  button.hidden = false;
  button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      if (!navigator.clipboard || !window.isSecureContext) throw new Error('clipboard-unavailable');
      await navigator.clipboard.writeText(email);
      status.textContent = 'Correo copiado. ¡Hablemos pronto!';
      button.textContent = 'Copiado';
    } catch {
      status.textContent = 'Selecciona el correo para copiarlo o pulsa el enlace para escribir un mensaje.';
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(document.querySelector('.correo'));
      selection.removeAllRanges();
      selection.addRange(range);
    } finally {
      button.disabled = false;
    }
  });
})();
