/**
 * audio.js — Kontrol Musik Latar Bertema Rimba Kalimantan
 *
 * Modul ini mengelola pemutaran audio latar, tombol toggle,
 * dan aksesibilitas kontrol audio.
 *
 * Requirements: 4.4, 4.5
 */

/** @type {HTMLAudioElement|null} */
let audioEl = null;

/** @type {HTMLButtonElement|null} */
let toggleBtn = null;

/** @type {HTMLElement|null} */
let audioControl = null;

/** @type {HTMLElement|null} */
let audioIcon = null;

/**
 * Sembunyikan kontrol audio dari tampilan
 */
function hideControl() {
  if (audioControl) {
    audioControl.hidden = true;
  }
}

/**
 * Perbarui tampilan tombol berdasarkan status pemutaran
 * @param {boolean} isPlaying - true jika audio sedang diputar
 */
function updateButtonState(isPlaying) {
  if (!toggleBtn || !audioIcon) return;

  if (isPlaying) {
    toggleBtn.setAttribute('aria-label', 'Nonaktifkan musik latar');
    toggleBtn.setAttribute('aria-pressed', 'true');
    audioIcon.textContent = '🔊';
  } else {
    toggleBtn.setAttribute('aria-label', 'Aktifkan musik latar');
    toggleBtn.setAttribute('aria-pressed', 'false');
    audioIcon.textContent = '🔇';
  }
}

/**
 * Inisialisasi AudioController
 *
 * - Temukan elemen <audio id="bg-audio"> di DOM
 * - Set src dari config.src
 * - Set volume awal ke config.initialVolume (maks 0.5)
 * - Tidak autoplay — musik hanya dimulai setelah interaksi pengguna
 * - Sembunyikan kontrol jika config.enabled === false atau audio gagal dimuat
 *
 * @param {Object} config - Konfigurasi audio dari CONFIG.audio
 * @param {boolean} config.enabled - Apakah fitur audio diaktifkan
 * @param {string}  config.src - Path ke file audio
 * @param {number}  config.initialVolume - Volume awal (0.0 - 1.0, maks 0.5)
 */
function init(config) {
  // Temukan elemen DOM
  audioEl      = document.getElementById('bg-audio');
  toggleBtn    = document.getElementById('audio-toggle-btn');
  audioControl = document.getElementById('audio-control');
  audioIcon    = toggleBtn ? toggleBtn.querySelector('.audio-icon') : null;

  // Sembunyikan jika fitur dinonaktifkan
  if (!config.enabled) {
    hideControl();
    return;
  }

  // Sembunyikan jika elemen audio tidak ditemukan
  if (!audioEl) {
    console.warn('[AudioController] Elemen <audio id="bg-audio"> tidak ditemukan.');
    hideControl();
    return;
  }

  // Set sumber audio
  audioEl.src = config.src;

  // Set volume awal — clamp ke maksimum 0.5 (Requirement 4.5)
  const clampedVolume = Math.min(config.initialVolume, 0.5);
  audioEl.volume = clampedVolume;

  // Daftarkan handler error — sembunyikan tombol jika audio gagal dimuat
  audioEl.addEventListener('error', () => {
    console.warn('[AudioController] Audio gagal dimuat:', config.src);
    hideControl();
  });

  // Pastikan tombol dalam state awal (paused/muted)
  updateButtonState(false);
}

/**
 * Toggle pemutaran audio
 *
 * - Jika audio sedang dijeda/berhenti → putar (returns Promise, tangani rejection)
 * - Jika audio sedang diputar → jeda
 * - Perbarui aria-label, ikon, dan aria-pressed pada tombol
 *
 * @returns {void}
 */
function toggle() {
  if (!audioEl) return;

  if (audioEl.paused) {
    // Mulai pemutaran — tangani rejection (misalnya autoplay policy)
    const playPromise = audioEl.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          updateButtonState(true);
        })
        .catch((err) => {
          // Pemutaran ditolak (misalnya kebijakan autoplay browser)
          console.warn('[AudioController] Pemutaran audio ditolak:', err.message);
          updateButtonState(false);
        });
    } else {
      // Browser lama yang tidak mengembalikan Promise
      updateButtonState(true);
    }
  } else {
    audioEl.pause();
    updateButtonState(false);
  }
}

/**
 * Set volume audio
 *
 * @param {number} level - Level volume (0.0 - 1.0)
 *   Jika level > 0.5, akan di-clamp ke 0.5 (Requirement 4.5)
 */
function setVolume(level) {
  if (!audioEl) return;

  // Clamp ke rentang valid dan maksimum 0.5
  const clamped = Math.min(Math.max(level, 0), 0.5);
  audioEl.volume = clamped;
}

/**
 * AudioController — Modul kontrol musik latar
 *
 * @exports AudioController
 */
export const AudioController = { init, toggle, setVolume };
