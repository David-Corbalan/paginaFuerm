// Página de contacto: sin servidor propio, el formulario prepara un correo a info@fuem.es
(function () {
  const formulario = document.getElementById('formulario');
  formulario.addEventListener('submit', function (e) {
    e.preventDefault();
    const lineas = Array.from(new FormData(formulario))
      .filter(function (campo) { return campo[1].trim(); })
      .map(function (campo) { return campo[0] + ': ' + campo[1].trim(); });
    window.location.href = 'mailto:info@fuem.es?subject=' + encodeURIComponent('Consulta desde la web de FUERM') +
      '&body=' + encodeURIComponent(lineas.join('\r\n'));
  });
})();
