/**
 * parallax.js — Efek parallax saat scroll
 *
 * Modul ini mendaftarkan scroll handler untuk elemen-elemen dengan atribut
 * `data-parallax-speed`, lalu menerapkan `transform: translateY(...)` berdasarkan
 * posisi scroll menggunakan requestAnimationFrame untuk throttling.
 *
 * Requirements: 4.6
 */

/**
 * @type {EventListener|null} Referensi ke scroll handler yang terdaftar
 */
let scrollHandler = null;

/**
 * @type {boolean} Flag untuk throttling via requestAnimationFrame
 */
let rafPending = false;

/**
 * @type {NodeList|Array} Elemen-elemen yang didaftarkan untuk efek parallax
 */
let registeredElements = [];

/**
 * Terapkan transform parallax ke semua elemen terdaftar berdasarkan posisi scroll saat ini.
 */
function applyParallax() {
  const scrollY = window.scrollY || window.pageYOffset;

  for (const el of registeredElements) {
    const speed = parseFloat(el.dataset.parallaxSpeed);
    if (isNaN(speed)) continue;

    // Hitung offset parallax: elemen bergerak lebih lambat dari scroll
    // speed 0.3 → elemen bergerak 30% dari kecepatan scroll (efek halus)
    const offset = scrollY * speed;
    el.style.transform = `translateY(${offset}px)`;
  }

  rafPending = false;
}

/**
 * Inisialisasi efek parallax untuk elemen-elemen yang diberikan.
 *
 * @param {NodeList|Array} elements - Elemen-elemen dengan atribut `data-parallax-speed`
 */
function init(elements) {
  // Cek dukungan CSS transform sebelum inisialisasi
  if (typeof CSS === 'undefined' || !CSS.supports('transform', 'translateY(0)')) {
    console.warn('[ParallaxEffect] CSS transform tidak didukung; parallax dinonaktifkan.');
    return;
  }

  // Cek dukungan requestAnimationFrame
  if (typeof requestAnimationFrame === 'undefined') {
    console.warn('[ParallaxEffect] requestAnimationFrame tidak didukung; parallax dinonaktifkan.');
    return;
  }

  // Simpan referensi elemen
  registeredElements = Array.from(elements).filter(el => {
    const speed = parseFloat(el.dataset.parallaxSpeed);
    return !isNaN(speed);
  });

  if (registeredElements.length === 0) return;

  // Buat scroll handler dengan throttling via requestAnimationFrame
  scrollHandler = function onScroll() {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(applyParallax);
    }
  };

  window.addEventListener('scroll', scrollHandler, { passive: true });

  // Terapkan posisi awal
  applyParallax();
}

/**
 * Hapus scroll handler dan bersihkan transform pada elemen terdaftar.
 */
function destroy() {
  if (scrollHandler) {
    window.removeEventListener('scroll', scrollHandler);
    scrollHandler = null;
  }

  // Reset transform pada semua elemen
  for (const el of registeredElements) {
    el.style.transform = '';
  }

  registeredElements = [];
  rafPending = false;
}

export const ParallaxEffect = { init, destroy };
