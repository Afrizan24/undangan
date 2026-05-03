/**
 * intro.js — Animasi Pembuka Bertema Rimba Kalimantan
 *
 * Modul ini mengelola overlay layar penuh yang ditampilkan saat website
 * pertama kali dibuka, sebelum konten utama terlihat.
 *
 * Interface:
 *   IntroAnimation.init(config)    — Inisialisasi dan jalankan animasi pembuka
 *   IntroAnimation.onComplete(cb)  — Daftarkan callback saat animasi selesai
 *
 * Requirements: 1.1, 1.4
 */

/** @type {Function|null} Callback yang dipanggil saat animasi selesai */
let _completeCallback = null;

/** @type {HTMLElement|null} Referensi ke elemen #intro-overlay */
let _overlay = null;

/** @type {number|null} ID dari setTimeout untuk minDuration */
let _minDurationTimer = null;

/**
 * Daftarkan callback yang akan dipanggil saat animasi intro selesai
 * dan overlay telah dihapus dari DOM.
 *
 * @param {Function} cb - Fungsi callback tanpa argumen
 */
function onComplete(cb) {
  if (typeof cb === 'function') {
    _completeCallback = cb;
  }
}

/**
 * Inisialisasi dan jalankan animasi pembuka.
 *
 * Alur:
 * 1. Temukan elemen #intro-overlay yang sudah ada di DOM
 * 2. Pastikan overlay terlihat (hapus hidden jika ada)
 * 3. Setelah config.minDuration ms, tambahkan class .fade-out
 * 4. Setelah transisi selesai (transitionend), hapus overlay dari DOM
 *    dan panggil callback onComplete
 *
 * @param {Object} config - Objek konfigurasi intro
 * @param {number} config.minDuration       - Durasi minimum animasi (ms)
 * @param {number} config.transitionDuration - Durasi transisi fade-out (ms)
 */
function init(config) {
  const minDuration = (config && config.minDuration) || 2000;
  const transitionDuration = (config && config.transitionDuration) || 800;

  // Temukan overlay yang sudah ada di HTML
  _overlay = document.getElementById('intro-overlay');

  if (!_overlay) {
    // Overlay tidak ditemukan — langsung panggil callback
    console.warn('[IntroAnimation] Elemen #intro-overlay tidak ditemukan di DOM.');
    _triggerComplete();
    return;
  }

  // Pastikan overlay terlihat
  _overlay.removeAttribute('hidden');
  _overlay.style.display = '';

  // Mulai sequence animasi setelah minDuration ms
  _minDurationTimer = setTimeout(() => {
    _startFadeOut(transitionDuration);
  }, minDuration);
}

/**
 * Mulai transisi fade-out pada overlay.
 * Menambahkan class .fade-out dan menunggu transisi selesai.
 *
 * @param {number} transitionDuration - Durasi maksimum transisi (ms)
 * @private
 */
function _startFadeOut(transitionDuration) {
  if (!_overlay) {
    _triggerComplete();
    return;
  }

  // Tambahkan class .fade-out untuk memicu animasi CSS
  _overlay.classList.add('fade-out');

  // Panggil onComplete callback segera setelah fade-out dimulai
  // (sesuai spec: "After minimum duration, call onComplete callback and add .fade-out class")
  _triggerComplete();

  // Hapus overlay dari DOM setelah transisi selesai
  let removed = false;

  const removeOverlay = () => {
    if (removed) return;
    removed = true;
    if (_overlay && _overlay.parentNode) {
      _overlay.parentNode.removeChild(_overlay);
    }
    _overlay = null;
  };

  // Gunakan transitionend untuk mendeteksi akhir transisi
  const onTransitionEnd = (event) => {
    // Hanya tangani transitionend dari overlay itu sendiri (bukan child)
    if (event.target !== _overlay) return;
    _overlay.removeEventListener('transitionend', onTransitionEnd);
    removeOverlay();
  };

  if (_overlay) {
    _overlay.addEventListener('transitionend', onTransitionEnd);
  }

  // Fallback: hapus overlay setelah transitionDuration ms
  // jika transitionend tidak terpicu (misal: reduced motion)
  setTimeout(() => {
    if (_overlay) {
      _overlay.removeEventListener('transitionend', onTransitionEnd);
    }
    removeOverlay();
  }, transitionDuration + 50); // +50ms buffer
}

/**
 * Panggil callback onComplete jika sudah didaftarkan.
 * @private
 */
function _triggerComplete() {
  if (typeof _completeCallback === 'function') {
    const cb = _completeCallback;
    _completeCallback = null; // Pastikan hanya dipanggil sekali
    cb();
  }
}

/**
 * Modul IntroAnimation — diekspor sebagai ES module
 */
export const IntroAnimation = {
  init,
  onComplete
};
