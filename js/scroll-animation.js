/**
 * scroll-animation.js — Entrance animation saat elemen masuk viewport
 *
 * Menggunakan IntersectionObserver untuk mendeteksi elemen yang masuk viewport
 * dan menambahkan class `.is-visible` untuk memicu CSS transition.
 *
 * Fallback: jika IntersectionObserver tidak tersedia, tambahkan `.is-visible`
 * ke semua elemen langsung.
 *
 * Requirements: 4.2
 */

/**
 * @type {IntersectionObserver|null} Referensi ke observer yang aktif
 */
let observer = null;

/**
 * Inisialisasi scroll animation untuk elemen-elemen yang cocok dengan selector.
 *
 * @param {string} selector - CSS selector untuk elemen yang akan diobservasi
 */
function init(selector) {
  const elements = document.querySelectorAll(selector);

  if (elements.length === 0) return;

  // Fallback: jika IntersectionObserver tidak tersedia, tampilkan semua langsung
  if (typeof IntersectionObserver === 'undefined') {
    elements.forEach(el => el.classList.add('is-visible'));
    return;
  }

  observer = new IntersectionObserver(
    function handleIntersection(entries) {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          // Berhenti mengobservasi elemen setelah terlihat (animasi hanya sekali)
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.15
    }
  );

  elements.forEach(el => observer.observe(el));
}

/**
 * Hentikan observer dan bersihkan referensi.
 */
function destroy() {
  if (observer) {
    observer.disconnect();
    observer = null;
  }
}

export const ScrollAnimation = { init, destroy };
