// ===== NAV SCROLL =====
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('nav--scrolled', window.scrollY > 40);
});

// ===== BURGER MENU =====
const burger = document.getElementById('burger');
let mobileMenu = null;

function createMobileMenu() {
  const menu = document.createElement('div');
  menu.className = 'nav__mobile';
  menu.innerHTML = `
    <a href="#servicios">Servicios</a>
    <a href="#nosotros">Nosotros</a>
    <a href="#redes">Redes sociales</a>
    <a href="#contacto">Pedí un presupuesto →</a>
  `;
  document.body.appendChild(menu);
  return menu;
}

burger.addEventListener('click', () => {
  if (!mobileMenu) mobileMenu = createMobileMenu();
  mobileMenu.classList.toggle('open');
});

// Close mobile menu on link click
document.addEventListener('click', (e) => {
  if (mobileMenu && e.target.tagName === 'A' && e.target.closest('.nav__mobile')) {
    mobileMenu.classList.remove('open');
  }
});

// ===== SCROLL ANIMATIONS =====
const animTargets = [
  '.servicio-card',
  '.stat-box',
  '.testimonio',
  '.section-header',
  '.nosotros__text',
  '.contacto__texto',
  '.red-card',
];

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const delay = el.dataset.delay || 0;
      setTimeout(() => {
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
        el.classList.add('animate-in');
      }, delay);
      observer.unobserve(el);
    }
  });
}, { threshold: 0.12 });

function setupAnimations() {
  animTargets.forEach(selector => {
    document.querySelectorAll(selector).forEach((el, index) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
      el.dataset.delay = (index % 4) * 80;
      observer.observe(el);
    });
  });
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  setupAnimations();
  setupTikTokDeepLinks();
});

// ===== TIKTOK DEEP LINK (abrir el PERFIL en la app, no el inicio) =====
// En Android, una URL común de TikTok suele abrir la app en la pantalla de inicio.
// Forzamos que el sistema entregue el link directamente a la app de TikTok usando
// un "intent://", con el sitio web como respaldo si la app no está instalada.
function setupTikTokDeepLinks() {
  const ua = navigator.userAgent || '';
  const isAndroid = /Android/i.test(ua);

  document.querySelectorAll('a[href*="tiktok.com"]').forEach((link) => {
    // Importante: nunca debe llevar target="_blank". Si lo lleva, Android
    // dispara la apertura de pestaña antes de que el intent:// pueda actuar,
    // y el resultado es que la app abre en el inicio, se cierra, o no abre.
    link.removeAttribute('target');

    link.addEventListener('click', (e) => {
      const webUrl = link.href;                 // https://www.tiktok.com/@usuario
      if (!isAndroid) return;                    // iOS/desktop: dejar el link normal

      e.preventDefault();

      const path = webUrl.replace(/^https?:\/\//, ''); // www.tiktok.com/@usuario
      const intentUrl =
        'intent://' + path +
        '#Intent;scheme=https;package=com.zhiliaoapp.musically;' +
        'S.browser_fallback_url=' + encodeURIComponent(webUrl) + ';end';

      // Disparamos el intent. Si el navegador lo soporta, esto navega a la app
      // y la pestaña/page actual queda "pausada" (no se ejecuta el resto).
      window.location.href = intentUrl;

      // Fallback de seguridad: si por algún motivo el intent no fue tomado
      // (navegador in-app raro, WebView restringido, etc.) y seguimos en la
      // misma página después de un rato, abrimos la URL web normal.
      setTimeout(() => {
        if (!document.hidden) {
          window.location.href = webUrl;
        }
      }, 1500);
    });
  });
}
