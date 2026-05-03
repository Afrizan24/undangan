/**
 * main.js — Bootstrap: inisialisasi semua modul setelah DOM ready
 *
 * Alur eksekusi:
 * 1. IntroAnimation.init() → tampilkan animasi pembuka
 * 2. Setelah intro selesai → inisialisasi semua modul lain
 * 3. Daftarkan event listeners untuk interaksi pengguna
 *
 * Requirements: 1.1, 1.4, 2.5, 4.6, 5.8, 6.2
 */

import CONFIG from './config.js';

// Lazy imports — modul diimpor saat dibutuhkan
// (akan diimplementasikan di task-task berikutnya)
let IntroAnimation, CountdownTimer, ParticleSystem;
let ScrollAnimation, ParallaxEffect, AudioController;
let Gallery, PopupKejutan;

/**
 * Deteksi dukungan fitur browser
 */
const supports = {
  intersectionObserver: typeof window !== 'undefined' && 'IntersectionObserver' in window,
  cssAnimations: typeof CSS !== 'undefined' && CSS.supports('animation', 'none 1s'),
  requestAnimationFrame: typeof window !== 'undefined' && 'requestAnimationFrame' in window,
  lazyLoading: typeof HTMLImageElement !== 'undefined' && 'loading' in HTMLImageElement.prototype,
  reducedMotion: typeof window !== 'undefined'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches
};

/**
 * Inisialisasi modul-modul utama setelah animasi intro selesai
 */
async function initModules() {
  try {
    // Tampilkan konten utama
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
      mainContent.removeAttribute('aria-hidden');
    }

    // Isi informasi acara dari config
    populateEventInfo(CONFIG.event);

    // Countdown Timer (Requirement 3)
    try {
      const { CountdownTimer: CT } = await import('./countdown.js');
      CountdownTimer = CT;
      CountdownTimer.init(CONFIG.event.date, CONFIG.event.time, CONFIG.event.timezone);
    } catch (e) {
      console.warn('[main] CountdownTimer tidak tersedia:', e.message);
    }

    // Sistem Partikel Daun (Requirement 4.1)
    if (!supports.reducedMotion) {
      try {
        const { ParticleSystem: PS } = await import('./particles.js');
        ParticleSystem = PS;
        const container = document.body;
        ParticleSystem.init(container, {
          count: 30,
          speed: { min: 3, max: 8 },
          size: { min: 15, max: 40 },
          images: [
            'assets/images/leaves/leaf1.svg',
            'assets/images/leaves/leaf2.svg',
            'assets/images/leaves/leaf3.svg'
          ],
          wind: 0.3
        });
        ParticleSystem.start();
      } catch (e) {
        console.warn('[main] ParticleSystem tidak tersedia:', e.message);
      }
    }

    // Scroll Animations (Requirement 4.2)
    try {
      const { ScrollAnimation: SA } = await import('./scroll-animation.js');
      ScrollAnimation = SA;
      ScrollAnimation.init('.animate-on-scroll');
    } catch (e) {
      console.warn('[main] ScrollAnimation tidak tersedia:', e.message);
      // Fallback: tampilkan semua elemen langsung
      document.querySelectorAll('.animate-on-scroll').forEach(el => {
        el.classList.add('is-visible');
      });
    }

    // Parallax Effect (Requirement 4.6)
    if (!supports.reducedMotion && supports.requestAnimationFrame) {
      try {
        const { ParallaxEffect: PE } = await import('./parallax.js');
        ParallaxEffect = PE;
        const parallaxElements = document.querySelectorAll('[data-parallax-speed]');
        if (parallaxElements.length > 0) {
          ParallaxEffect.init(parallaxElements);
        }
      } catch (e) {
        console.warn('[main] ParallaxEffect tidak tersedia:', e.message);
      }
    }

    // Kontrol Audio (Requirement 4.4, 4.5)
    if (CONFIG.audio.enabled) {
      try {
        const { AudioController: AC } = await import('./audio.js');
        AudioController = AC;
        AudioController.init(CONFIG.audio);
      } catch (e) {
        console.warn('[main] AudioController tidak tersedia:', e.message);
        // Sembunyikan tombol audio jika gagal
        const audioControl = document.getElementById('audio-control');
        if (audioControl) audioControl.hidden = true;
      }
    } else {
      const audioControl = document.getElementById('audio-control');
      if (audioControl) audioControl.hidden = true;
    }

    // Galeri Foto (Requirement 7)
    if (CONFIG.gallery.enabled && CONFIG.gallery.photos.length > 0) {
      try {
        const { Gallery: G } = await import('./gallery.js');
        Gallery = G;
        const galleryContainer = document.getElementById('gallery-grid');
        const gallerySection = document.getElementById('section-gallery');
        if (galleryContainer && gallerySection) {
          Gallery.init(CONFIG.gallery.photos, galleryContainer);
          gallerySection.hidden = false;
        }
      } catch (e) {
        console.warn('[main] Gallery tidak tersedia:', e.message);
      }
    }

    // Pop-up Kejutan (Requirement 5)
    try {
      const { PopupKejutan: PK } = await import('./popup.js');
      PopupKejutan = PK;
      PopupKejutan.init(CONFIG);
    } catch (e) {
      console.warn('[main] PopupKejutan tidak tersedia:', e.message);
    }

    // Daftarkan event listener pada Kejutan_Trigger (Requirement 5.1, 5.2)
    const kejutanTrigger = document.getElementById('kejutan-trigger');
    if (kejutanTrigger) {
      let audioStarted = false;
      kejutanTrigger.addEventListener('click', () => {
        // Mulai audio saat interaksi pertama pengguna (Requirement 4.4)
        // Hanya mulai sekali — tidak toggle off saat klik berikutnya
        if (AudioController && !audioStarted) {
          audioStarted = true;
          AudioController.toggle();
        }
        // Buka popup kejutan
        if (PopupKejutan) {
          PopupKejutan.open();
        }
      });
    }

    // Daftarkan event listener pada tombol toggle audio (Requirement 4.4, 4.6)
    const audioToggleBtn = document.getElementById('audio-toggle-btn');
    if (audioToggleBtn) {
      audioToggleBtn.addEventListener('click', () => {
        if (AudioController) {
          AudioController.toggle();
        }
      });
    }

  } catch (err) {
    console.error('[main] Gagal menginisialisasi modul:', err);
    // Pastikan konten tetap tampil meski ada error (Requirement 2.5)
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
      mainContent.removeAttribute('aria-hidden');
    }
  }
}

/**
 * Isi elemen DOM dengan informasi acara dari config
 * @param {Object} eventConfig - Objek konfigurasi acara dari CONFIG.event
 */
function populateEventInfo(eventConfig) {
  const fields = {
    'event-name-display':      eventConfig.name,
    'event-couple-display':    eventConfig.couple,
    'event-date-display':      formatDateIndonesian(eventConfig.date),
    'event-time-display':      `${eventConfig.time} ${eventConfig.timezone === 'Asia/Jakarta' ? 'WIB' : eventConfig.timezone}`,
    'event-venue-display':     eventConfig.venue,
    'event-dresscode-display': eventConfig.dresscode || '—'
  };

  for (const [id, value] of Object.entries(fields)) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  // Set tautan Google Maps (Requirement 2.2)
  const mapsLink = document.getElementById('event-maps-link');
  if (mapsLink && eventConfig.mapsUrl) {
    mapsLink.href = eventConfig.mapsUrl;
  }

  // Update header dengan nama pasangan
  const groomEl = document.querySelector('.name-groom');
  const brideEl = document.querySelector('.name-bride');
  if (groomEl && brideEl && eventConfig.couple) {
    const parts = eventConfig.couple.split('&').map(s => s.trim());
    if (parts.length === 2) {
      groomEl.textContent = parts[0];
      brideEl.textContent = parts[1];
    }
  }
}

/**
 * Format tanggal ISO 8601 ke format Indonesia
 * @param {string} isoDate - Tanggal dalam format YYYY-MM-DD
 * @returns {string} Tanggal dalam format "Sabtu, 20 September 2025"
 */
function formatDateIndonesian(isoDate) {
  try {
    const date = new Date(isoDate + 'T00:00:00');
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  } catch {
    return isoDate;
  }
}

/**
 * Entry point — jalankan setelah DOM siap
 */
async function bootstrap() {
  // Inisialisasi animasi intro (Requirement 1.1)
  try {
    const { IntroAnimation: IA } = await import('./intro.js');
    IntroAnimation = IA;
    IntroAnimation.init(CONFIG.intro);
    IntroAnimation.onComplete(() => {
      initModules();
    });
  } catch (e) {
    console.warn('[main] IntroAnimation tidak tersedia:', e.message);
    // Fallback: langsung inisialisasi modul tanpa intro
    initModules();
  }
}

// Jalankan bootstrap setelah DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}

// Ekspor untuk keperluan testing
export { populateEventInfo, formatDateIndonesian, supports };
