/**
 * gallery.js — Galeri Foto & Lightbox
 *
 * Modul ini mengelola tampilan galeri foto dalam grid responsif
 * dan lightbox layar penuh dengan navigasi keyboard dan touch swipe.
 *
 * Requirements: 7.1, 7.2, 7.3, 7.4
 */

// ============================================================
// State internal modul
// ============================================================

/** @type {Array<{src: string, alt: string, thumb?: string}>} */
let _photos = [];

/** @type {number} Indeks foto yang sedang ditampilkan di lightbox */
let _currentIndex = 0;

/** @type {HTMLElement|null} */
let _lightboxOverlay = null;

/** @type {HTMLImageElement|null} */
let _lightboxImg = null;

/** @type {HTMLElement|null} */
let _lightboxPrev = null;

/** @type {HTMLElement|null} */
let _lightboxNext = null;

/** @type {HTMLElement|null} */
let _lightboxClose = null;

/** @type {HTMLElement|null} */
let _lightboxBackdrop = null;

/** @type {HTMLElement|null} Elemen galeri yang terakhir diklik (untuk mengembalikan fokus) */
let _lastFocusedItem = null;

/** @type {number|null} Posisi X saat touchstart */
let _touchStartX = null;

/** @type {number|null} Posisi Y saat touchstart */
let _touchStartY = null;

// ============================================================
// Fungsi helper
// ============================================================

/**
 * Dapatkan semua elemen yang dapat difokus di dalam container.
 * @param {HTMLElement} container
 * @returns {HTMLElement[]}
 */
function getFocusableElements(container) {
  const selectors = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
  ].join(', ');
  return Array.from(container.querySelectorAll(selectors));
}

// ============================================================
// Event handlers
// ============================================================

/**
 * Handler keyboard untuk navigasi lightbox dan focus trap.
 * @param {KeyboardEvent} e
 */
function handleKeydown(e) {
  if (!_lightboxOverlay || _lightboxOverlay.hasAttribute('hidden')) return;

  switch (e.key) {
    case 'ArrowLeft':
      e.preventDefault();
      navigate('prev');
      break;
    case 'ArrowRight':
      e.preventDefault();
      navigate('next');
      break;
    case 'Escape':
      e.preventDefault();
      closeLightbox();
      break;
    case 'Tab':
      // Focus trap di dalam lightbox
      if (_lightboxOverlay) {
        const focusable = getFocusableElements(_lightboxOverlay);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last  = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
      break;
  }
}

/**
 * Handler touchstart — catat posisi awal sentuhan.
 * @param {TouchEvent} e
 */
function handleTouchStart(e) {
  if (e.touches.length !== 1) return;
  _touchStartX = e.touches[0].clientX;
  _touchStartY = e.touches[0].clientY;
}

/**
 * Handler touchend — hitung arah swipe dan navigasi.
 * @param {TouchEvent} e
 */
function handleTouchEnd(e) {
  if (_touchStartX === null || _touchStartY === null) return;
  if (e.changedTouches.length !== 1) return;

  const deltaX = e.changedTouches[0].clientX - _touchStartX;
  const deltaY = e.changedTouches[0].clientY - _touchStartY;

  // Hanya proses swipe horizontal yang dominan (lebih dari 50px)
  if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
    if (deltaX < 0) {
      navigate('next'); // Swipe kiri → foto berikutnya
    } else {
      navigate('prev'); // Swipe kanan → foto sebelumnya
    }
  }

  _touchStartX = null;
  _touchStartY = null;
}

// ============================================================
// API publik modul
// ============================================================

/**
 * Inisialisasi galeri foto.
 * Render grid foto ke dalam container; sembunyikan section jika foto kosong.
 *
 * @param {Array<{src: string, alt: string, thumb?: string}>} photos - Array data foto
 * @param {HTMLElement} container - Elemen #gallery-grid
 */
function init(photos, container) {
  _photos = Array.isArray(photos) ? photos : [];

  // Ambil referensi elemen lightbox dari DOM
  _lightboxOverlay  = document.getElementById('lightbox-overlay');
  _lightboxImg      = document.getElementById('lightbox-img');
  _lightboxPrev     = document.getElementById('lightbox-prev');
  _lightboxNext     = document.getElementById('lightbox-next');
  _lightboxClose    = document.getElementById('lightbox-close');
  _lightboxBackdrop = document.getElementById('lightbox-backdrop');

  // Sembunyikan section galeri jika foto kosong
  if (_photos.length === 0) {
    const section = document.getElementById('section-gallery');
    if (section) {
      section.hidden = true;
    }
    return;
  }

  // Render grid foto
  if (container) {
    container.innerHTML = '';
    _photos.forEach((photo, index) => {
      const item = document.createElement('div');
      item.className = 'gallery-item';
      item.setAttribute('role', 'listitem');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gallery-item-btn';
      btn.setAttribute('aria-label', `Lihat foto: ${photo.alt || `Foto ${index + 1}`}`);

      const img = document.createElement('img');
      img.src = photo.thumb || photo.src;
      img.alt = photo.alt || '';
      img.loading = 'lazy';
      img.className = 'gallery-img';

      btn.appendChild(img);
      item.appendChild(btn);
      container.appendChild(item);

      // Klik foto → buka lightbox
      btn.addEventListener('click', () => {
        _lastFocusedItem = btn;
        openLightbox(index);
      });
    });
  }

  // Daftarkan event listeners lightbox
  if (_lightboxPrev) {
    _lightboxPrev.addEventListener('click', () => navigate('prev'));
  }
  if (_lightboxNext) {
    _lightboxNext.addEventListener('click', () => navigate('next'));
  }
  if (_lightboxClose) {
    _lightboxClose.addEventListener('click', closeLightbox);
  }
  if (_lightboxBackdrop) {
    _lightboxBackdrop.addEventListener('click', closeLightbox);
  }

  // Keyboard navigation
  document.addEventListener('keydown', handleKeydown);

  // Touch swipe untuk mobile
  if (_lightboxOverlay) {
    _lightboxOverlay.addEventListener('touchstart', handleTouchStart, { passive: true });
    _lightboxOverlay.addEventListener('touchend', handleTouchEnd, { passive: true });
  }
}

/**
 * Buka lightbox dan tampilkan foto pada indeks tertentu.
 *
 * @param {number} index - Indeks foto dalam array _photos
 */
function openLightbox(index) {
  if (!_lightboxOverlay || _photos.length === 0) return;

  _currentIndex = Math.max(0, Math.min(index, _photos.length - 1));
  const photo = _photos[_currentIndex];

  // Set gambar
  if (_lightboxImg) {
    _lightboxImg.src = photo.src;
    _lightboxImg.alt = photo.alt || '';
  }

  // Tampilkan lightbox
  _lightboxOverlay.removeAttribute('hidden');
  _lightboxOverlay.setAttribute('aria-hidden', 'false');
  _lightboxOverlay.classList.add('active');

  // Fokus ke tombol tutup untuk aksesibilitas
  if (_lightboxClose) {
    _lightboxClose.focus();
  }
}

/**
 * Tutup lightbox dan kembalikan fokus ke item galeri yang terakhir diklik.
 */
function closeLightbox() {
  if (!_lightboxOverlay) return;

  _lightboxOverlay.classList.remove('active');
  _lightboxOverlay.setAttribute('aria-hidden', 'true');
  _lightboxOverlay.setAttribute('hidden', '');

  // Bersihkan src agar tidak memuat ulang gambar saat dibuka kembali
  if (_lightboxImg) {
    _lightboxImg.src = '';
    _lightboxImg.alt = '';
  }

  // Kembalikan fokus ke item galeri yang terakhir diklik
  if (_lastFocusedItem) {
    _lastFocusedItem.focus();
    _lastFocusedItem = null;
  }
}

/**
 * Navigasi ke foto berikutnya atau sebelumnya dengan wrap-around.
 *
 * @param {'prev'|'next'} direction - Arah navigasi
 */
function navigate(direction) {
  if (_photos.length === 0) return;

  if (direction === 'next') {
    _currentIndex = (_currentIndex + 1) % _photos.length;
  } else if (direction === 'prev') {
    _currentIndex = (_currentIndex - 1 + _photos.length) % _photos.length;
  }

  const photo = _photos[_currentIndex];
  if (_lightboxImg) {
    _lightboxImg.src = photo.src;
    _lightboxImg.alt = photo.alt || '';
  }
}

// ============================================================
// Export sebagai ES module
// ============================================================

export const Gallery = { init, openLightbox, closeLightbox, navigate };
