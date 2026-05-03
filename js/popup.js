/**
 * popup.js — Pop-up Kejutan dengan Animasi_Rimba_Dramatis
 *
 * Modul ini mengelola Pop_Up_Kejutan: modal layar penuh yang muncul
 * secara dramatis saat Tamu mengaktifkan Kejutan_Trigger.
 *
 * Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8
 */

// ============================================================
// State internal modul
// ============================================================

/** @type {HTMLElement|null} */
let _overlay = null;

/** @type {HTMLElement|null} */
let _closeBtn = null;

/** @type {HTMLElement|null} */
let _backdrop = null;

/** @type {HTMLElement|null} */
let _body = null;

/** @type {boolean} */
let _initialized = false;

// ============================================================
// Fungsi murni (pure functions) — dapat diuji secara independen
// ============================================================

/**
 * Escape karakter HTML khusus untuk mencegah XSS.
 * @param {string} str - String yang akan di-escape
 * @returns {string} String yang sudah di-escape
 */
function escapeHtml(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Render konten pop-up dari konfigurasi acara.
 * Fungsi murni: tidak ada side effects, hanya menerima input dan mengembalikan HTML string.
 *
 * @param {Object} eventConfig - Objek konfigurasi acara
 * @param {string} eventConfig.name     - Nama acara
 * @param {string} eventConfig.couple   - Nama pasangan/penyelenggara
 * @param {string} eventConfig.date     - Tanggal acara (ISO 8601: YYYY-MM-DD)
 * @param {string} eventConfig.time     - Waktu acara (HH:MM)
 * @param {string} eventConfig.venue    - Lokasi acara
 * @param {string} eventConfig.mapsUrl  - URL Google Maps
 * @param {string} [eventConfig.timezone] - Timezone (opsional)
 * @returns {string} HTML string konten pop-up
 */
function render(eventConfig) {
  const name     = escapeHtml(eventConfig.name     || '');
  const couple   = escapeHtml(eventConfig.couple   || '');
  const date     = escapeHtml(eventConfig.date     || '');
  const time     = escapeHtml(eventConfig.time     || '');
  const venue    = escapeHtml(eventConfig.venue    || '');
  const mapsUrl  = escapeHtml(eventConfig.mapsUrl  || '#');
  const timezone = escapeHtml(eventConfig.timezone || 'WIB');

  // Format label timezone
  const timezoneLabel = eventConfig.timezone === 'Asia/Jakarta' ? 'WIB' : timezone;

  return `
    <div class="popup-header">
      <div class="popup-ornament" aria-hidden="true">🌿</div>
      <h2 id="popup-title" class="popup-title">${name}</h2>
      <div class="popup-ornament" aria-hidden="true">🌿</div>
    </div>

    <p class="popup-couple">${couple}</p>

    <!-- Countdown Timer di dalam popup -->
    <div class="popup-countdown" id="popup-countdown-wrapper">
      <p class="popup-countdown-label">Menuju Hari Istimewa</p>
      <div class="popup-countdown-timer" id="popup-countdown-timer" role="timer" aria-label="Hitung mundur menuju acara">
        <div class="popup-countdown-unit">
          <span class="popup-countdown-value" id="popup-countdown-days">00</span>
          <span class="popup-countdown-unit-label">Hari</span>
        </div>
        <span class="popup-countdown-sep" aria-hidden="true">:</span>
        <div class="popup-countdown-unit">
          <span class="popup-countdown-value" id="popup-countdown-hours">00</span>
          <span class="popup-countdown-unit-label">Jam</span>
        </div>
        <span class="popup-countdown-sep" aria-hidden="true">:</span>
        <div class="popup-countdown-unit">
          <span class="popup-countdown-value" id="popup-countdown-minutes">00</span>
          <span class="popup-countdown-unit-label">Menit</span>
        </div>
        <span class="popup-countdown-sep" aria-hidden="true">:</span>
        <div class="popup-countdown-unit">
          <span class="popup-countdown-value" id="popup-countdown-seconds">00</span>
          <span class="popup-countdown-unit-label">Detik</span>
        </div>
      </div>
      <p class="popup-countdown-expired" id="popup-countdown-expired" hidden>🌿 Acara Sedang Berlangsung 🌿</p>
    </div>

    <div class="popup-event-details">
      <div class="popup-detail-item">
        <span class="popup-detail-icon" aria-hidden="true">📅</span>
        <div class="popup-detail-content">
          <span class="popup-detail-label">Tanggal</span>
          <strong class="popup-detail-value">${date}</strong>
        </div>
      </div>

      <div class="popup-detail-item">
        <span class="popup-detail-icon" aria-hidden="true">🕙</span>
        <div class="popup-detail-content">
          <span class="popup-detail-label">Waktu</span>
          <strong class="popup-detail-value">${time} ${timezoneLabel}</strong>
        </div>
      </div>

      <div class="popup-detail-item popup-detail-venue">
        <span class="popup-detail-icon" aria-hidden="true">📍</span>
        <div class="popup-detail-content">
          <span class="popup-detail-label">Lokasi</span>
          <strong class="popup-detail-value">${venue}</strong>
        </div>
      </div>
    </div>

    <div class="popup-maps-wrapper">
      <a
        href="${mapsUrl}"
        target="_blank"
        rel="noopener noreferrer"
        class="popup-maps-btn"
        aria-label="Lihat lokasi acara di Google Maps (membuka tab baru)"
      >
        <span aria-hidden="true">🗺️</span> Lihat Lokasi di Maps
      </a>
    </div>
  `;
}

// ============================================================
// Fungsi focus trap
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
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
  ].join(', ');
  return Array.from(container.querySelectorAll(selectors));
}

/**
 * Handler keyboard untuk focus trap di dalam popup.
 * @param {KeyboardEvent} e
 */
function handleFocusTrap(e) {
  if (!_overlay) return;

  // Tutup dengan Escape
  if (e.key === 'Escape') {
    e.preventDefault();
    close();
    return;
  }

  // Trap Tab key
  if (e.key === 'Tab') {
    const focusable = getFocusableElements(_overlay);
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last  = focusable[focusable.length - 1];

    if (e.shiftKey) {
      // Shift+Tab: jika fokus di elemen pertama, pindah ke terakhir
      if (document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    } else {
      // Tab: jika fokus di elemen terakhir, pindah ke pertama
      if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }
}

// ============================================================
// Countdown di dalam popup
// ============================================================

/** @type {number|null} */
let _countdownInterval = null;

/**
 * Mulai countdown timer di dalam popup.
 * Menggunakan elemen DOM dengan prefix popup-countdown-*.
 */
function _startPopupCountdown(eventConfig) {
  if (_countdownInterval) {
    clearInterval(_countdownInterval);
    _countdownInterval = null;
  }

  // Parse target timestamp
  let targetTs;
  try {
    const localStr = `${eventConfig.date}T${eventConfig.time}:00`;
    const localDate = new Date(localStr);
    const tz = eventConfig.timezone || 'Asia/Jakarta';
    const tzDate = new Date(localDate.toLocaleString('en-US', { timeZone: tz }));
    const utcDate = new Date(localDate.toLocaleString('en-US', { timeZone: 'UTC' }));
    targetTs = localDate.getTime() + (utcDate.getTime() - tzDate.getTime());
  } catch {
    targetTs = Date.now() - 1;
  }

  function pad(n) { return String(n).padStart(2, '0'); }

  function tick() {
    const diff = targetTs - Date.now();
    const daysEl    = document.getElementById('popup-countdown-days');
    const hoursEl   = document.getElementById('popup-countdown-hours');
    const minutesEl = document.getElementById('popup-countdown-minutes');
    const secondsEl = document.getElementById('popup-countdown-seconds');
    const timerEl   = document.getElementById('popup-countdown-timer');
    const expiredEl = document.getElementById('popup-countdown-expired');

    if (diff <= 0) {
      if (timerEl)   timerEl.hidden = true;
      if (expiredEl) expiredEl.hidden = false;
      clearInterval(_countdownInterval);
      _countdownInterval = null;
      return;
    }

    const totalSec = Math.floor(diff / 1000);
    const days    = Math.floor(totalSec / 86400);
    const hours   = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    if (daysEl)    daysEl.textContent    = pad(days);
    if (hoursEl)   hoursEl.textContent   = pad(hours);
    if (minutesEl) minutesEl.textContent = pad(minutes);
    if (secondsEl) secondsEl.textContent = pad(seconds);
    if (timerEl)   timerEl.hidden = false;
    if (expiredEl) expiredEl.hidden = true;
  }

  tick();
  _countdownInterval = setInterval(tick, 1000);
}

// ============================================================
// API publik modul
// ============================================================

/**
 * Inisialisasi modul PopupKejutan.
 * Harus dipanggil sekali sebelum open() atau close().
 *
 * @param {Object} config - Objek CONFIG lengkap (dari config.js)
 * @param {Object} config.event - Konfigurasi acara
 */
function init(config) {
  _overlay  = document.getElementById('popup-overlay');
  _closeBtn = document.getElementById('popup-close-btn');
  _backdrop = document.getElementById('popup-backdrop');
  _body     = document.getElementById('popup-body');

  if (!_overlay || !_body) {
    console.warn('[PopupKejutan] Elemen popup tidak ditemukan di DOM.');
    return;
  }

  // Render konten dari config acara
  _body.innerHTML = render(config.event);

  // Jalankan countdown di dalam popup
  _startPopupCountdown(config.event);

  // Sembunyikan tombol tutup secara default (muncul setelah animasi)
  if (_closeBtn) {
    _closeBtn.style.opacity = '0';
    _closeBtn.style.pointerEvents = 'none';
  }

  // Event listener: tombol tutup
  if (_closeBtn) {
    _closeBtn.addEventListener('click', close);
  }

  // Event listener: klik backdrop menutup popup
  if (_backdrop) {
    _backdrop.addEventListener('click', close);
  }

  _initialized = true;
}

/**
 * Buka Pop_Up_Kejutan dengan Animasi_Rimba_Dramatis.
 * Dapat dipanggil berulang kali tanpa batas (Requirement 5.7).
 */
function open() {
  if (!_overlay) return;

  // Reset state animasi sebelumnya
  _overlay.classList.remove('popup-closing');

  // Tampilkan overlay
  _overlay.setAttribute('aria-hidden', 'false');
  _overlay.classList.add('active', 'popup-opening');

  // Sembunyikan tombol tutup saat animasi dimulai
  if (_closeBtn) {
    _closeBtn.style.opacity = '0';
    _closeBtn.style.pointerEvents = 'none';
  }

  // Tampilkan tombol tutup setelah animasi selesai (800–1500ms)
  // Menggunakan 1000ms sebagai titik tengah rentang yang disyaratkan
  setTimeout(() => {
    if (_closeBtn && _overlay && _overlay.classList.contains('active')) {
      _closeBtn.style.opacity = '1';
      _closeBtn.style.pointerEvents = 'auto';
      // Fokus ke tombol tutup untuk aksesibilitas
      _closeBtn.focus();
    }
  }, 1000);

  // Daftarkan focus trap
  document.addEventListener('keydown', handleFocusTrap);
}

/**
 * Tutup Pop_Up_Kejutan dengan exit animation.
 * Durasi exit animation ≤ 600ms (Requirement 5.6).
 */
function close() {
  if (!_overlay) return;
  if (!_overlay.classList.contains('active')) return;

  // Mulai exit animation
  _overlay.classList.add('popup-closing');
  _overlay.classList.remove('popup-opening');

  // Setelah transisi selesai (600ms), sembunyikan overlay
  setTimeout(() => {
    if (_overlay) {
      _overlay.classList.remove('active', 'popup-closing');
      _overlay.setAttribute('aria-hidden', 'true');
    }

    // Sembunyikan tombol tutup kembali
    if (_closeBtn) {
      _closeBtn.style.opacity = '0';
      _closeBtn.style.pointerEvents = 'none';
    }

    // Kembalikan fokus ke Kejutan_Trigger (Requirement 12.1)
    const trigger = document.getElementById('kejutan-trigger');
    if (trigger) {
      trigger.focus();
    }
  }, 600);

  // Lepas focus trap
  document.removeEventListener('keydown', handleFocusTrap);
}

// ============================================================
// Export sebagai ES module
// ============================================================

export const PopupKejutan = { init, open, close, render };
