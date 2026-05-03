/**
 * countdown.js — Modul CountdownTimer
 *
 * Menampilkan hitung mundur real-time menuju tanggal dan waktu acara.
 * Memperbarui DOM setiap 1 detik dan menyinkronkan ulang saat tab kembali aktif.
 *
 * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6
 */

/** @type {number|null} ID dari setInterval aktif */
let intervalId = null;

/** @type {number|null} Timestamp target acara (ms) */
let targetTimestamp = null;

/** @type {Function|null} Handler visibilitychange yang terdaftar */
let visibilityHandler = null;

// ============================================================
// Pure Functions
// ============================================================

/**
 * Hitung sisa waktu antara timestamp target dan sekarang.
 *
 * @param {number} ts - Timestamp target dalam milidetik (Unix epoch)
 * @returns {{ days: number, hours: number, minutes: number, seconds: number, isExpired: boolean }}
 */
function getTimeRemaining(ts) {
  const diff = ts - Date.now();

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days    = Math.floor(totalSeconds / (60 * 60 * 24));
  const hours   = Math.floor((totalSeconds % (60 * 60 * 24)) / (60 * 60));
  const minutes = Math.floor((totalSeconds % (60 * 60)) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, isExpired: false };
}

/**
 * Format angka menjadi string dua digit (zero-padded).
 *
 * @param {number} value - Angka yang akan diformat
 * @returns {string} String dua digit, misal: 9 → "09", 0 → "00"
 */
function formatDisplay(value) {
  return String(value).padStart(2, '0');
}

// ============================================================
// DOM Update
// ============================================================

/**
 * Perbarui elemen-elemen DOM countdown berdasarkan timestamp target.
 * Jika sudah expired, sembunyikan timer dan tampilkan pesan.
 */
function updateDOM() {
  if (targetTimestamp === null) return;

  const remaining = getTimeRemaining(targetTimestamp);

  const daysEl    = document.getElementById('countdown-days');
  const hoursEl   = document.getElementById('countdown-hours');
  const minutesEl = document.getElementById('countdown-minutes');
  const secondsEl = document.getElementById('countdown-seconds');
  const timerEl   = document.getElementById('countdown-timer');
  const expiredEl = document.getElementById('countdown-expired-msg');

  if (remaining.isExpired) {
    // Sembunyikan timer, tampilkan pesan "Acara Sedang Berlangsung"
    if (timerEl)   timerEl.hidden = true;
    if (expiredEl) expiredEl.hidden = false;

    // Hentikan interval — tidak perlu terus berjalan setelah expired
    _clearInterval();
    return;
  }

  // Perbarui nilai tampilan
  if (daysEl)    daysEl.textContent    = formatDisplay(remaining.days);
  if (hoursEl)   hoursEl.textContent   = formatDisplay(remaining.hours);
  if (minutesEl) minutesEl.textContent = formatDisplay(remaining.minutes);
  if (secondsEl) secondsEl.textContent = formatDisplay(remaining.seconds);

  // Pastikan timer terlihat dan pesan expired tersembunyi
  if (timerEl)   timerEl.hidden = false;
  if (expiredEl) expiredEl.hidden = true;
}

// ============================================================
// Internal Helpers
// ============================================================

/** Bersihkan interval yang sedang berjalan */
function _clearInterval() {
  if (intervalId !== null) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

/** Mulai interval 1000ms untuk memperbarui DOM */
function _startInterval() {
  _clearInterval();
  intervalId = setInterval(updateDOM, 1000);
}

// ============================================================
// Public API
// ============================================================

/**
 * Inisialisasi countdown timer.
 *
 * Parse tanggal dan waktu acara menjadi timestamp, lalu mulai interval
 * dan daftarkan listener visibilitychange untuk sinkronisasi ulang.
 *
 * @param {string} targetDate - Tanggal acara dalam format "YYYY-MM-DD"
 * @param {string} targetTime - Waktu acara dalam format "HH:MM"
 * @param {string} timezone   - IANA timezone, misal "Asia/Jakarta"
 */
function init(targetDate, targetTime, timezone) {
  // Parse timestamp target
  // Gabungkan date + time menjadi string ISO-like, lalu konversi ke UTC
  // menggunakan Intl untuk menangani timezone dengan benar.
  try {
    targetTimestamp = _parseToTimestamp(targetDate, targetTime, timezone);
  } catch (err) {
    console.error('[CountdownTimer] Gagal mem-parse tanggal acara:', err);
    // Tampilkan "00:00:00:00" sebagai fallback
    targetTimestamp = Date.now() - 1; // expired immediately
  }

  // Perbarui DOM segera (tanpa menunggu 1 detik pertama)
  updateDOM();

  // Mulai interval hanya jika belum expired
  const initial = getTimeRemaining(targetTimestamp);
  if (!initial.isExpired) {
    _startInterval();
  }

  // Daftarkan visibilitychange untuk sinkronisasi ulang saat tab aktif kembali
  visibilityHandler = function () {
    if (document.visibilityState === 'visible') {
      // Perbarui DOM segera agar sinkron (Requirement 3.5)
      updateDOM();
      // Restart interval agar tepat 1 detik dari sekarang
      const current = getTimeRemaining(targetTimestamp);
      if (!current.isExpired) {
        _startInterval();
      }
    }
  };
  document.addEventListener('visibilitychange', visibilityHandler);
}

/**
 * Hentikan countdown timer dan bersihkan semua event listener.
 */
function destroy() {
  _clearInterval();

  if (visibilityHandler !== null) {
    document.removeEventListener('visibilitychange', visibilityHandler);
    visibilityHandler = null;
  }

  targetTimestamp = null;
}

// ============================================================
// Internal: Parse date/time string ke timestamp (ms)
// ============================================================

/**
 * Konversi tanggal + waktu + timezone ke Unix timestamp (ms).
 *
 * Strategi: buat string ISO 8601 dengan offset timezone menggunakan
 * Intl.DateTimeFormat untuk mendapatkan offset UTC yang tepat.
 *
 * @param {string} date     - "YYYY-MM-DD"
 * @param {string} time     - "HH:MM"
 * @param {string} timezone - IANA timezone string
 * @returns {number} Unix timestamp dalam milidetik
 */
function _parseToTimestamp(date, time, timezone) {
  // Buat Date object dari string lokal (tanpa timezone info)
  // Kemudian koreksi dengan offset timezone yang sebenarnya.
  const localStr = `${date}T${time}:00`;

  // Gunakan Intl untuk mendapatkan representasi UTC dari waktu lokal
  // di timezone yang diberikan.
  const localDate = new Date(localStr);

  // Dapatkan offset antara timezone target dan UTC
  // dengan membandingkan representasi waktu di timezone tersebut
  // dengan waktu UTC yang sama.
  const tzDate = new Date(
    localDate.toLocaleString('en-US', { timeZone: timezone })
  );
  const utcDate = new Date(
    localDate.toLocaleString('en-US', { timeZone: 'UTC' })
  );

  const offset = utcDate.getTime() - tzDate.getTime();
  return localDate.getTime() + offset;
}

// ============================================================
// Export
// ============================================================

export const CountdownTimer = {
  init,
  destroy,
  getTimeRemaining,
  formatDisplay
};
