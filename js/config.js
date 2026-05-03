/**
 * config.js — Konfigurasi terpusat untuk Website Undangan Rimba Kalimantan
 *
 * Ini adalah satu-satunya file yang perlu diubah oleh penyelenggara.
 * Ubah data di bawah sesuai dengan detail acara Anda.
 */

const CONFIG = {
  /**
   * Informasi acara
   */
  event: {
    name: "Pernikahan Aselolo",
    couple: "Afr & Lana",
    date: "2026-09-20",           // Format ISO 8601: YYYY-MM-DD
    time: "10:00",                // Format 24 jam: HH:MM (WIB)
    timezone: "Asia/Jakarta",     // IANA timezone
    venue: "Ballroom Hotel Borneo, Jl. Sudirman No. 1, Balikpapan, Kalimantan Timur",
    mapsUrl: "https://maps.google.com/?q=Ballroom+Hotel+Borneo+Balikpapan",
    dresscode: "Formal - Nuansa Hijau Alam"
  },

  /**
   * Konfigurasi galeri foto (opsional)
   * Set enabled: false untuk menyembunyikan galeri
   */
  gallery: {
    enabled: true,
    photos: [
      { src: "assets/images/gallery/photo1.jpg", alt: "Foto prewedding 1 - Budi & Sari di hutan" },
      { src: "assets/images/gallery/photo2.jpg", alt: "Foto prewedding 2 - Budi & Sari di tepi sungai" },
      { src: "assets/images/gallery/photo3.jpg", alt: "Foto prewedding 3 - Budi & Sari di bawah pohon" }
    ]
  },

  /**
   * Konfigurasi musik latar
   * initialVolume harus <= 0.5 (Requirement 4.5)
   */
  audio: {
    enabled: true,
    src: "assets/audio/forest-ambient.mp3",
    initialVolume: 0.4            // 0.0 - 1.0, maksimum 0.5
  },

  /**
   * Konfigurasi animasi pembuka
   */
  intro: {
    minDuration: 2000,            // ms, minimum durasi animasi pembuka (Requirement 1.1)
    transitionDuration: 800       // ms, durasi transisi ke halaman utama (Requirement 1.4)
  }
};

export default CONFIG;
