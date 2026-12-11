// Transiciones de la página con Anime.js (js/vendor/anime.umd.min.js)
// Criterio: movimiento corto, hacia arriba y sin rebotes; cada bloque entra una sola vez.
(function () {
  const raiz = document.documentElement;
  const mostrar = function () { raiz.classList.remove('anim-pendiente'); };

  // Sin librería o con "reducir movimiento" activado: página estática
  if (!window.anime || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    mostrar();
    return;
  }

  const { animate, createTimeline, stagger, onScroll, splitText, utils } = window.anime;
  const SUAVE = 'out(4)';
  const uno = (s) => document.querySelector(s);
  const todos = (s) => Array.from(document.querySelectorAll(s));

  // Las transiciones CSS de hover se pausan mientras Anime.js mueve el elemento
  function preparar(els, estado) {
    els.forEach((el) => { el.style.transition = 'none'; el.dataset.anim = ''; });
    utils.set(els, estado);
  }
  function limpiar(els) {
    els.forEach((el) => {
      ['transform', 'translate', 'scale', 'opacity', 'clip-path', 'transition']
        .forEach((p) => el.style.removeProperty(p));
    });
  }

  // Cuenta desde 0 hasta el número escrito en el HTML
  function contar(el, duracion, desde = 0) {
    const nodo = Array.from(el.childNodes).find((n) => /\d/.test(n.textContent));
    if (!nodo) return;
    const original = nodo.textContent;
    const meta = parseInt(original.match(/\d+/)[0], 10);
    if (!meta) return;
    const escribir = (v) => { nodo.textContent = original.replace(/\d+/, Math.round(v)); };
    const marcador = { v: desde };
    escribir(desde);
    animate(marcador, {
      v: meta, duration: duracion, ease: 'out(3)',
      onUpdate: () => escribir(marcador.v),
      onComplete: () => { nodo.textContent = original; }
    });
  }

  // Ejecuta la animación cuando el elemento entra en pantalla
  function alVer(el, accion) {
    if (!el) return;
    const observador = new IntersectionObserver((entradas) => {
      if (!entradas[0].isIntersecting) return;
      observador.disconnect();
      accion();
    }, { threshold: Math.min(0.15, window.innerHeight * 0.15 / Math.max(el.offsetHeight, 1)), rootMargin: '0px 0px -40px 0px' });
    observador.observe(el);
  }

  // Entrada estándar: aparece subiendo (o desde un lado) y en cascada
  function revelar(disparador, els, opciones) {
    if (!els.length) return;
    const o = Object.assign({ y: 32, x: 0, paso: 90, duracion: 800, retardo: 0 }, opciones);
    preparar(els, { opacity: 0, translateY: o.y, translateX: o.x });
    alVer(disparador, () => {
      animate(els, {
        opacity: 1, translateY: 0, translateX: 0,
        duration: o.duracion, ease: SUAVE,
        delay: stagger(o.paso, { start: o.retardo }),
        onComplete: () => limpiar(els)
      });
    });
  }

  /* ---------- 1. Portada ---------- */
  function portada() {
    if (!uno('.hero')) return;
    const titulo = uno('.hero h1');
    const partido = splitText(titulo, { words: { wrap: 'clip' } });
    const entradilla = [uno('.hero .etiqueta')];
    const textos = [uno('.hero__texto')].concat(todos('.hero .hero__acciones .btn'));
    const fotos = todos('.hero__foto');
    const imagenes = todos('.hero__foto img');
    const dato = uno('.hero__dato');

    preparar(entradilla.concat(textos), { opacity: 0, translateY: 22 });
    preparar(fotos, { clipPath: 'inset(100% 0% 0% 0% round 20px)' });
    preparar([dato], { opacity: 0, scale: 0.85 });
    utils.set(partido.words, { translateY: '110%' });
    utils.set(imagenes, { scale: 1.18 });

    const entrada = createTimeline({ defaults: { ease: SUAVE, duration: 800 } })
      .add(entradilla, { opacity: 1, translateY: 0 }, 100)
      .add(partido.words, {
        translateY: '0%', duration: 900, delay: stagger(45),
        onComplete: () => partido.revert()
      }, 180)
      .add(fotos, {
        clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1100,
        ease: 'inOut(3)', delay: stagger(180),
        onComplete: () => limpiar(fotos)
      }, 150)
      .add(imagenes, { scale: 1, duration: 1600, delay: stagger(180) }, 150)
      .add(textos, {
        opacity: 1, translateY: 0, delay: stagger(90),
        onComplete: () => limpiar(entradilla.concat(textos))
      }, 650)
      .add(dato, {
        opacity: 1, scale: 1, duration: 700, ease: 'outBack(1.4)',
        onBegin: () => contar(uno('.hero__dato b'), 1400)
      }, 1100);

    // Profundidad: las fotos se desplazan a distinto ritmo al hacer scroll (solo escritorio)
    if (window.matchMedia('(min-width: 861px)').matches) {
      [['.hero__foto--1', -30], ['.hero__foto--2', 28], ['.hero__dato', -55]].forEach(([sel, dy]) => {
        animate(sel, {
          translateY: [0, dy], ease: 'linear',
          composition: 'blend',
          autoplay: onScroll({ target: '.hero', enter: 'top top', leave: 'top bottom', sync: 0.25 })
        });
      });
    }
  }

  /* ---------- Portadilla y contenido de las páginas interiores ---------- */
  function interior() {
    const titulo = uno('.portadilla h1');
    if (!titulo) return;
    const partido = splitText(titulo, { words: { wrap: 'clip' } });
    const textos = todos('.portadilla .migas, .portadilla .etiqueta, .portadilla__texto');
    const foto = uno('.portadilla__foto');

    preparar(textos, { opacity: 0, translateY: 22 });
    if (foto) preparar([foto], { clipPath: 'inset(100% 0% 0% 0% round 20px)' });
    utils.set(partido.words, { translateY: '110%' });

    const entrada = createTimeline({ defaults: { ease: SUAVE, duration: 800 } })
      .add(textos, { opacity: 1, translateY: 0, delay: stagger(90), onComplete: () => limpiar(textos) }, 100)
      .add(partido.words, { translateY: '0%', duration: 900, delay: stagger(60), onComplete: () => partido.revert() }, 200);
    if (foto) entrada
      .add(foto, { clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1100, ease: 'inOut(3)', onComplete: () => limpiar([foto]) }, 150)
      .add(foto.querySelector('img'), { scale: [1.18, 1], duration: 1600 }, 150);

    todos('.bloque').forEach((bloque) => {
      const piezas = Array.from(bloque.children).filter((el) => !el.matches('ul'));
      revelar(bloque, piezas, { y: 28 });
      const lista = bloque.querySelector('ul');
      if (!lista) return;
      const items = Array.from(lista.children);
      if (items.length > 6) items.forEach((li) => revelar(li, [li], { y: 24 }));
      else revelar(lista, items, { y: 24, paso: 80 });
    });
    revelar(uno('.lateral'), [uno('.lateral')], { x: 24, y: 0, retardo: 300 });
    alVer(uno('.historia'), () => contar(uno('.historia__ano b'), 1400, 1900));
  }

  /* ---------- 2. Cifras ---------- */
  function cifras() {
    const bloques = todos('.cifra');
    revelar(uno('.cifras'), bloques, { y: 24, paso: 110 });
    alVer(uno('.cifras'), () => {
      todos('.cifra b').forEach((b) => contar(b.querySelector('em') || b, 1600));
    });
  }

  /* ---------- 3. Secciones al hacer scroll ---------- */
  function secciones() {
    todos('.seccion__cabecera').forEach((cab) => {
      revelar(cab, Array.from(cab.querySelectorAll('.etiqueta, h2, p, .btn')), { y: 24 });
    });

    revelar(uno('.areas'), todos('.area'), { y: 48, paso: 120 });
    alVer(uno('.areas'), () => {
      animate('.area__icono', {
        scale: [0.4, 1], rotate: [-18, 0], duration: 900, ease: 'outBack(1.6)',
        delay: stagger(120, { start: 250 }),
        onComplete: () => limpiar(todos('.area__icono'))
      });
    });

    // Bloques destacados: imagen desde su lado, texto en cascada
    todos('.destacado').forEach((bloque) => {
      const lado = bloque.classList.contains('destacado--invertido') ? 1 : -1;
      const ancho = window.matchMedia('(min-width: 861px)').matches;
      const imagen = bloque.querySelector('.destacado__imagen');
      const columna = imagen.nextElementSibling;
      const sello = imagen.querySelector('.destacado__sello');

      revelar(imagen, [imagen], { x: ancho ? 56 * lado : 0, y: ancho ? 0 : 32, duracion: 1000 });
      revelar(imagen, [sello], { y: -18, retardo: 550 });
      alVer(imagen, () => {
        animate(imagen.querySelector('img'), { scale: [1.15, 1], duration: 1600, ease: SUAVE });
      });

      const piezas = Array.from(columna.children).filter((el) => !el.matches('ul'));
      revelar(columna, piezas, { y: 24, paso: 80 });
      const lista = columna.querySelector('ul');
      if (lista) revelar(lista, Array.from(lista.children), { y: 0, x: -20, paso: 80, retardo: 250 });
    });

    revelar(uno('.noticias'), todos('.noticia'), { y: 44, paso: 120 });
    revelar(uno('.accesos'), todos('.acceso'), { y: 20, paso: 70, duracion: 600 });

    revelar(uno('.cta'), [uno('.cta')], { y: 40, duracion: 900 });
    revelar(uno('.cta'), todos('.cta h2, .cta p, .cta__acciones .btn'), { y: 22, retardo: 200 });

    revelar(uno('.patronos'), todos('.patronos__lista li'), { y: 16, paso: 60, duracion: 600 });
    revelar(uno('.pie__grid'), todos('.pie__grid > div'), { y: 28, paso: 100 });
  }

  /* ---------- 4. Cabecera y menús ---------- */
  function navegacion() {
    const cabecera = uno('.cabecera');
    const sombra = () => cabecera.classList.toggle('con-sombra', window.scrollY > 30);
    window.addEventListener('scroll', sombra, { passive: true });
    sombra();

    // Barra de progreso de lectura
    const barra = document.createElement('span');
    barra.className = 'progreso';
    barra.setAttribute('aria-hidden', 'true');
    cabecera.appendChild(barra);
    animate(barra, {
      scaleX: [0, 1], ease: 'linear',
      autoplay: onScroll({ target: document.body, enter: 'top top', leave: 'bottom bottom', sync: true })
    });

    // Opciones de los submenús en cascada
    const escritorio = window.matchMedia('(min-width: 1101px)');
    todos('.nav__item').forEach((item) => {
      item.addEventListener('mouseenter', () => {
        if (!escritorio.matches) return;
        animate(item.querySelectorAll('.submenu li'), {
          opacity: [0, 1], translateY: [8, 0], duration: 320, ease: 'out(3)', delay: stagger(35)
        });
      });
    });

    // Menú móvil (main.js ya ha puesto o quitado la clase "abierto")
    uno('#menu-boton').addEventListener('click', () => {
      if (!uno('#nav').classList.contains('abierto')) return;
      animate('.nav__item', {
        opacity: [0, 1], translateX: [-18, 0], duration: 420, ease: 'out(3)', delay: stagger(50),
        onComplete: () => limpiar(todos('.nav__item'))
      });
    });
  }

  try {
    portada();
    interior();
    cifras();
    secciones();
    navegacion();
  } finally {
    mostrar();
  }
})();
