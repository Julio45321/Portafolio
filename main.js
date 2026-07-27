/* ==========================================================================
   MAIN.JS — Lógica del portafolio
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initIcons();
  initTypewriter();
  initNavbar();
  initScrollReveal();
  initLightbox();
  initBackToTop();
});

/**
 * Renderiza los íconos Lucide (data-lucide="...") como SVG inline.
 */
function initIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

/**
 * Activa las animaciones de entrada (fade-up, slide, zoom) justo cuando
 * cada elemento entra en el viewport, en vez de dispararlas todas al cargar.
 * Así secciones como "Sobre mí" se animan al hacer scroll hasta ellas.
 */
function initScrollReveal() {
  const elementos = document.querySelectorAll('.anim-fade-up, .anim-slide-left, .anim-slide-right, .anim-zoom');
  if (!elementos.length) return;

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
  );

  elementos.forEach((el) => observer.observe(el));
}

/**
 * Navbar: fondo sólido al hacer scroll, menú móvil (hamburguesa),
 * scroll suave con offset y resaltado del link activo según la sección visible.
 */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');
  const links = document.querySelectorAll('.navbar__link');
  if (!navbar || !menu) return;

  // Punto medio entre la altura normal (72px) y la altura encogida (60px)
  // al hacer scroll, para que el destino del scroll suave no quede tapado.
  const NAV_HEIGHT = 64;

  // Fondo sólido al bajar el scroll
  const onScroll = () => {
    navbar.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Menú móvil (hamburguesa)
  if (toggle) {
    toggle.addEventListener('click', () => {
      const abierto = menu.classList.toggle('is-open');
      toggle.classList.toggle('is-open', abierto);
      toggle.setAttribute('aria-expanded', abierto ? 'true' : 'false');
    });
  }

  // Scroll suave con offset (compensando la altura del navbar) + cerrar menú móvil
  links.forEach((link) => {
    link.addEventListener('click', (e) => {
      const destinoId = link.getAttribute('href');
      const destino = document.querySelector(destinoId);
      if (!destino) return;

      e.preventDefault();
      const top = destino.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT;
      window.scrollTo({ top, behavior: 'smooth' });

      menu.classList.remove('is-open');
      if (toggle) {
        toggle.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  });

  // Resalta el link de la sección visible actualmente
  const secciones = [...links]
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          links.forEach((link) => link.classList.remove('is-active'));
          const activo = document.querySelector(`.navbar__link[href="#${entry.target.id}"]`);
          if (activo) activo.classList.add('is-active');
        }
      });
    },
    { rootMargin: `-${NAV_HEIGHT + 40}px 0px -60% 0px` }
  );

  secciones.forEach((seccion) => observer.observe(seccion));
}

/**
 * Efecto "texto escribiéndose" dentro de la ventana tipo editor.
 * Escribe el rol del desarrollador letra por letra.
 */
function initTypewriter() {
  const el = document.getElementById('typewriter');
  if (!el) return;

  const texto = 'Desarrollador Full Stack';
  let i = 0;

  el.textContent = '';

  function escribir() {
    if (i <= texto.length) {
      el.textContent = texto.slice(0, i);
      i++;
      setTimeout(escribir, 55);
    }
  }

  // Pequeño retraso para que arranque después del fade-up del hero
  setTimeout(escribir, 500);
}

/**
 * Resplandor ambiental que sigue al cursor (muy sutil, solo desktop).
 * No se activa en pantallas táctiles porque ahí no hay cursor que seguir.
 */
const cursorLight = document.querySelector('.cursor-light');
if (cursorLight && window.matchMedia('(pointer: fine)').matches) {
  document.addEventListener('mousemove', (e) => {
    cursorLight.style.left = e.clientX + 'px';
    cursorLight.style.top = e.clientY + 'px';
  });
}

/**
 * Lightbox de la galería: abre cada captura a pantalla completa,
 * permite navegar entre todas con las flechas, el teclado, ESC
 * o haciendo clic fuera de la imagen.
 */
function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const lightboxImage = document.getElementById('lightboxImage');
  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');

  // Cada tarjeta de la galería es la fuente de verdad: se busca su imagen
  // y su botón de lupa juntos, en vez de dos listas separadas emparejadas
  // por índice (eso es lo que fallaba: un desajuste entre listas hacía
  // que el clic en la lupa nunca abriera la imagen correcta).
  const cards = Array.from(document.querySelectorAll('#galeria .gallery__card'));

  if (!lightbox || !lightboxImage || !cards.length) return;

  let currentIndex = 0;

  function mostrar(index) {
    currentIndex = (index + cards.length) % cards.length;
    const img = cards[currentIndex].querySelector('.gallery-image');
    if (!img) return;
    lightboxImage.src = img.src;
    lightboxImage.alt = img.alt;
  }

  function abrir(index) {
    mostrar(index);
    lightbox.classList.add('is-active');
    document.body.style.overflow = 'hidden';
  }

  function cerrar() {
    lightbox.classList.remove('is-active');
    document.body.style.overflow = '';
  }

  // Un solo listener delegado por tarjeta: cubre tanto la imagen como
  // el botón de lupa, sin importar si el clic cae en el ícono SVG,
  // en el botón o en la imagen misma.
 cards.forEach((card, index) => {
    const clickable = card.querySelector('.image-hover, .gallery-image');

    if (clickable) {
      clickable.style.cursor = 'zoom-in';
      clickable.addEventListener('click', () => abrir(index));
    }
  });

  closeBtn.addEventListener('click', cerrar);
  nextBtn.addEventListener('click', () => mostrar(currentIndex + 1));
  prevBtn.addEventListener('click', () => mostrar(currentIndex - 1));

  // Clic fuera de la imagen (sobre el fondo oscuro) también cierra
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) cerrar();
  });

  // Teclado: Escape cierra, flechas navegan
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('is-active')) return;
    if (e.key === 'Escape') cerrar();
    if (e.key === 'ArrowRight') mostrar(currentIndex + 1);
    if (e.key === 'ArrowLeft') mostrar(currentIndex - 1);
  });
}

/**
 * Botón "Volver arriba" del footer: scroll suave hasta el Hero.
 */
function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}


document.addEventListener('DOMContentLoaded', () => {
  initCustomCursor();
});

/**
 * Cursor personalizado: un punto que sigue exacto al mouse y un aro que
 * lo sigue con un pequeño retraso. Reacciona sobre botones/links (se llena)
 * y sobre imágenes (muestra "VER").
 */
function initCustomCursor() {
  const cursor = document.getElementById('customCursor');
  const dot = document.getElementById('customCursorDot');
  if (!cursor || !dot) return;
  if (!window.matchMedia('(pointer: fine)').matches) return;

  let mouseX = 0, mouseY = 0;
  let cursorX = 0, cursorY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
  });

  function seguir() {
    cursorX += (mouseX - cursorX) * 0.18;
    cursorY += (mouseY - cursorY) * 0.18;
    cursor.style.transform = `translate(${cursorX}px, ${cursorY}px) translate(-50%, -50%)`;
    requestAnimationFrame(seguir);
  }
  seguir();

  const activables = document.querySelectorAll('a, button, .btn, .tech-badge, .tech-pill');
  activables.forEach((el) => {
    el.addEventListener('mouseenter', () => cursor.classList.add('is-active'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('is-active'));
  });

  const imagenes = document.querySelectorAll('.image-hover, .about__photo');
  imagenes.forEach((el) => {
    el.addEventListener('mouseenter', () => cursor.classList.add('is-view'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('is-view'));
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initLoadingScreen();
});

/**
 * Pantalla de carga: se muestra al menos ~1s para dar una primera
 * impresión cuidada, luego se desvanece suavemente y se quita del DOM.
 */
function initLoadingScreen() {
  const loader = document.getElementById('loadingScreen');
  if (!loader) return;

  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('is-hidden');
      setTimeout(() => loader.remove(), 600);
    }, 900);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initCounters();
});

/**
 * Anima los números marcados con clase "counter" desde 0 hasta su
 * data-target cuando entran en el viewport. Respeta prefijos/sufijos
 * como "+" o "%" definidos en data-prefix / data-suffix.
 */
function initCounters() {
  const counters = document.querySelectorAll('.counter');
  if (!counters.length) return;

  const animar = (el) => {
    const target = parseInt(el.dataset.target, 10) || 0;
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const duracion = 900;
    const inicio = performance.now();

    function paso(ahora) {
      const progreso = Math.min((ahora - inicio) / duracion, 1);
      const facil = 1 - Math.pow(1 - progreso, 3); // easeOutCubic
      const valor = Math.floor(facil * target);
      el.textContent = prefix + valor + suffix;

      if (progreso < 1) {
        requestAnimationFrame(paso);
      } else {
        el.textContent = prefix + target + suffix;
      }
    }
    requestAnimationFrame(paso);
  };

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animar(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((c) => observer.observe(c));
}

function initCustomCursor() {
  const cursor = document.getElementById('customCursor');
  const dot = document.getElementById('customCursorDot');
  if (!cursor || !dot) return;
  if (!window.matchMedia('(pointer: fine)').matches) return;

  let mouseX = 0, mouseY = 0;
  let cursorX = 0, cursorY = 0;
  let iniciado = false;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;

    if (!iniciado) {
      iniciado = true;
      cursorX = mouseX;
      cursorY = mouseY;
      cursor.classList.add('is-ready');
      dot.classList.add('is-ready');
    }
  });

  function seguir() {
    cursorX += (mouseX - cursorX) * 0.18;
    cursorY += (mouseY - cursorY) * 0.18;
    cursor.style.transform = `translate(${cursorX}px, ${cursorY}px) translate(-50%, -50%)`;
    requestAnimationFrame(seguir);
  }
  seguir();

  const activables = document.querySelectorAll('a, button, .btn, .tech-badge, .tech-pill');
  activables.forEach((el) => {
    el.addEventListener('mouseenter', () => cursor.classList.add('is-active'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('is-active'));
  });

  const imagenes = document.querySelectorAll('.image-hover, .about__photo');
  imagenes.forEach((el) => {
    el.addEventListener('mouseenter', () => cursor.classList.add('is-view'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('is-view'));
  });
}