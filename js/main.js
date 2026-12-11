// Menú móvil: abrir/cerrar y desplegar submenús
(function () {
  const nav = document.getElementById('nav');
  const boton = document.getElementById('menu-boton');
  const movil = window.matchMedia('(max-width: 1100px)');

  boton.addEventListener('click', function () {
    const abierto = nav.classList.toggle('abierto');
    boton.setAttribute('aria-expanded', abierto);
    boton.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
    boton.querySelector('use').setAttribute('href', abierto ? '#i-cerrar' : '#i-menu');
  });

  // En móvil, el primer toque en un apartado con submenú lo despliega
  nav.querySelectorAll('.nav__item').forEach(function (item) {
    const enlace = item.querySelector('.nav__enlace');
    if (!item.querySelector('.submenu')) return;
    enlace.addEventListener('click', function (e) {
      if (!movil.matches) return;
      e.preventDefault();
      item.classList.toggle('desplegado');
    });
  });

  movil.addEventListener('change', function () {
    nav.classList.remove('abierto');
    boton.setAttribute('aria-expanded', 'false');
    boton.querySelector('use').setAttribute('href', '#i-menu');
  });
})();
