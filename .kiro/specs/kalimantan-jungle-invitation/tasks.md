# Implementation Plan: Website Undangan Rimba Kalimantan

## Overview

Implementasi website undangan digital bertema Rimba Kalimantan sebagai aplikasi web satu halaman (SPA) menggunakan HTML5, CSS3, dan JavaScript vanilla. Setiap modul diimplementasikan secara inkremental — dimulai dari fondasi proyek, lalu lapisan visual, kemudian fitur interaktif, dan diakhiri dengan pengujian serta polish aksesibilitas.

## Tasks

- [x] 1. Setup proyek dan konfigurasi
  - Buat struktur direktori: `css/`, `js/`, `assets/images/leaves/`, `assets/images/fauna/`, `assets/images/gallery/`, `assets/audio/`, `assets/fonts/`
  - Buat `package.json` dengan dependensi `vitest` dan `fast-check` sebagai devDependencies, serta konfigurasi test environment `jsdom`
  - Buat `js/config.js` dengan objek `CONFIG` lengkap: `event` (name, couple, date, time, timezone, venue, mapsUrl, dresscode), `gallery` (enabled, photos), `audio` (enabled, src, initialVolume ≤ 0.5), `intro` (minDuration: 2000, transitionDuration: 800)
  - Buat `index.html` sebagai entry point dengan struktur HTML5 semantik: `<header>`, `<main>`, `<section>` untuk setiap modul, placeholder untuk overlay intro, popup, dan audio control
  - Buat `js/main.js` sebagai bootstrap yang mengimpor dan menginisialisasi semua modul setelah DOM ready
  - _Requirements: 1.1, 2.1, 2.4, 6.2_

- [x] 2. Global styles dan design system
  - [x] 2.1 Buat `css/main.css` dengan CSS custom properties (variabel): palet warna (`--color-forest-dark: #1B4332`, `--color-earth: #6B4226`, `--color-gold: #D4A017`, dan turunannya), variabel tipografi, spacing, dan z-index
  - Tambahkan CSS reset/normalize dan base styles (box-sizing, margin, padding)
  - Definisikan kelas tipografi: font dekoratif untuk heading (`h1`–`h3`) dan font readable untuk body text
  - [x] 2.2 Buat `css/responsive.css` dengan breakpoints mobile-first: base (< 768px layout satu kolom), `min-width: 768px` (tablet), `min-width: 1024px` (desktop), `min-width: 1920px` (large desktop)
  - Pastikan layout berfungsi pada lebar 320px hingga 1920px
  - [x] 2.3 Buat `css/animations.css` dengan `@keyframes` global: `fadeIn`, `fadeOut`, `slideUp`, `leafFall`, `scaleIn`, `lightRay`
  - Tambahkan blok `@media (prefers-reduced-motion: reduce)` yang menonaktifkan semua animasi dan menggantinya dengan transisi opacity sederhana
  - _Requirements: 1.3, 1.5, 4.3, 6.1, 6.3, 11.1_

- [x] 3. Animasi pembuka (Intro)
  - [x] 3.1 Buat `js/intro.js` dengan modul `IntroAnimation` yang mengekspos `init(config)` dan `onComplete(cb)`
  - Implementasikan overlay layar penuh (`position: fixed`, `z-index` tinggi) dengan background hutan Kalimantan
  - Jalankan animasi CSS (teks judul fade-in, elemen rimba muncul) selama minimal `config.intro.minDuration` ms
  - Setelah durasi minimum tercapai, panggil callback `onComplete` dan tambahkan class `.fade-out` pada overlay
  - Hapus overlay dari DOM setelah transisi selesai (`transitionend` event) dalam durasi ≤ `config.intro.transitionDuration` ms
  - Tambahkan style intro ke `css/components.css`
  - _Requirements: 1.1, 1.4_

- [x] 4. Layout halaman utama dan informasi acara
  - [x] 4.1 Tambahkan section informasi acara di `index.html`: nama acara, nama pasangan, tanggal, waktu, lokasi, dan tautan Google Maps
  - Tautan Maps menggunakan `target="_blank" rel="noopener noreferrer"` agar terbuka di tab baru
  - Semua teks dalam bahasa Indonesia
  - [x] 4.2 Tambahkan style section informasi acara ke `css/components.css`: layout kartu/section yang terintegrasi dengan tema rimba, dekorasi Elemen_Rimba di sekitar konten
  - Pastikan konten tetap tampil saat offline (semua data dari `config.js`, tidak ada fetch)
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

- [x] 5. Countdown timer
  - [x] 5.1 Buat `js/countdown.js` dengan modul `CountdownTimer` yang mengekspos fungsi murni `getTimeRemaining(targetTimestamp)` dan `formatDisplay(timeObj)`, serta `init(targetDate, targetTime, timezone)` dan `destroy()`
  - Implementasikan `getTimeRemaining`: hitung diff antara `targetTimestamp` dan `Date.now()`, kembalikan `{ days, hours, minutes, seconds, isExpired }` — jika diff ≤ 0, kembalikan semua 0 dan `isExpired: true`
  - Implementasikan `formatDisplay`: zero-pad setiap nilai (misal: `9` → `"09"`)
  - Mulai `setInterval` 1000ms yang memanggil `getTimeRemaining` dan memperbarui DOM
  - Daftarkan `document.addEventListener('visibilitychange', ...)` untuk sinkronisasi ulang saat tab kembali aktif (dalam ≤ 1 detik)
  - Tampilkan pesan "Acara Sedang Berlangsung" saat `isExpired === true`
  - Tambahkan style timer ke `css/components.css` dengan dekorasi Elemen_Rimba
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

  - [ ]* 5.2 Tulis property test untuk `getTimeRemaining` — Property 1: countdown selalu menghasilkan nilai valid
    - **Property 1: Kalkulasi Countdown Selalu Menghasilkan Nilai Valid**
    - Gunakan `fc.integer({ min: Date.now() + 1000, max: Date.now() + 1e10 })` sebagai generator timestamp masa depan
    - Assert: `days >= 0`, `hours` 0–23, `minutes` 0–59, `seconds` 0–59, `isExpired === false`
    - **Validates: Requirements 3.1, 3.3**

  - [ ]* 5.3 Tulis property test untuk `getTimeRemaining` — Property 2: countdown expired saat waktu terlewat
    - **Property 2: Countdown Expired Saat Waktu Terlewat**
    - Gunakan `fc.integer({ min: 0, max: Date.now() })` sebagai generator timestamp masa lalu
    - Assert: `isExpired === true`, semua nilai numerik === 0
    - **Validates: Requirements 3.4**

  - [ ]* 5.4 Tulis unit tests untuk `countdown.js`
    - Test `getTimeRemaining` dengan timestamp 1 hari ke depan → `days === 1`
    - Test `getTimeRemaining` dengan timestamp yang sudah lewat → `isExpired: true`
    - Test `formatDisplay(0)` → `"00"`, `formatDisplay(9)` → `"09"`
    - _Requirements: 3.1, 3.3, 3.4_

- [x] 6. Sistem partikel daun
  - [x] 6.1 Buat `js/particles.js` dengan modul `ParticleSystem` yang mengekspos `init(container, options)`, `start()`, `stop()`, dan `destroy()`
  - Implementasikan DOM-based particles: setiap partikel adalah `<div>` dengan gambar daun (SVG inline atau PNG), dianimasikan dengan CSS `@keyframes leafFall` yang mengombinasikan `translateY`, `translateX`, dan `rotate`
  - Batasi maksimum 30 partikel aktif sekaligus; buat partikel baru setiap 500–800ms dan hapus dari DOM setelah animasi selesai (`animationend`)
  - Variasikan ukuran (15–40px), kecepatan (3–8 detik), dan posisi horizontal awal secara acak
  - Tambahkan style partikel ke `css/animations.css`
  - _Requirements: 4.1_

- [x] 7. Efek parallax dan scroll animations
  - [x] 7.1 Buat `js/parallax.js` dengan modul `ParallaxEffect` yang mengekspos `init(elements)` dan `destroy()`
  - Daftarkan `window.addEventListener('scroll', handler, { passive: true })` dan gunakan `requestAnimationFrame` untuk throttling
  - Baca atribut `data-parallax-speed` dari setiap elemen dan terapkan `transform: translateY(...)` berdasarkan posisi scroll
  - Cek dukungan `CSS.supports('transform', 'translateY(0)')` sebelum inisialisasi; nonaktifkan jika tidak didukung
  - [x] 7.2 Buat `js/scroll-animation.js` dengan modul `ScrollAnimation` yang mengekspos `init(selector)` dan `destroy()`
  - Gunakan `IntersectionObserver` dengan threshold 0.15; tambahkan class `.is-visible` saat elemen masuk viewport
  - Fallback: jika `IntersectionObserver` tidak tersedia, tampilkan semua elemen langsung (tambahkan `.is-visible` ke semua)
  - Tambahkan style `.animate-on-scroll` dan `.is-visible` ke `css/animations.css`
  - Tandai elemen-elemen di `index.html` dengan class `animate-on-scroll` dan atribut `data-parallax-speed` sesuai kebutuhan
  - _Requirements: 4.2, 4.6_

- [x] 8. Pop-up Kejutan
  - [x] 8.1 Tambahkan markup `Kejutan_Trigger` di `index.html`: tombol bertema rimba bertuliskan "Buka Undangan" yang terlihat jelas, disertai teks hint (misalnya "Sentuh untuk membuka undangan")
  - Tambahkan markup `#popup-overlay` di `index.html` sesuai struktur HTML yang didefinisikan di desain: `role="dialog"`, `aria-modal="true"`, `aria-labelledby="popup-title"`, backdrop, konten, animasi daun, light rays, tombol tutup
  - [x] 8.2 Buat `js/popup.js` dengan modul `PopupKejutan` yang mengekspos `init(config)`, `open()`, `close()`, dan fungsi murni `render(eventConfig)`
  - Implementasikan `render(eventConfig)`: terima objek config acara, kembalikan string HTML yang mengandung nama acara, nama pasangan, tanggal, waktu, lokasi, dan tautan Maps
  - Implementasikan `open()`: tambahkan class `.active` dan `.popup-opening` pada overlay, picu `Animasi_Rimba_Dramatis` (partikel daun dari tepi + overlay fade-in + konten scale-up), tampilkan tombol tutup setelah animasi selesai
  - Implementasikan `close()`: tambahkan class `.popup-closing`, tunggu transisi selesai (≤ 600ms), hapus class `.active`
  - Daftarkan event listener pada backdrop untuk memanggil `close()` saat diklik
  - Tidak ada pembatasan jumlah buka per sesi
  - Tambahkan style popup ke `css/components.css`: animasi kemunculan 800–1500ms, fallback fade sederhana jika CSS animation tidak didukung
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8_

  - [ ]* 8.3 Tulis property test untuk `PopupKejutan.render` — Property 3: pop-up selalu menampilkan semua field wajib
    - **Property 3: Pop-up Selalu Menampilkan Semua Field Wajib**
    - Gunakan `fc.record({ name, couple, date, time, venue, mapsUrl })` dengan string non-kosong
    - Assert: HTML output mengandung semua field: name, couple, date, time, venue
    - **Validates: Requirements 5.4**

  - [ ]* 8.4 Tulis property test untuk `PopupKejutan.open/close` — Property 4: pop-up dapat dibuka berulang kali tanpa batas
    - **Property 4: Pop-up Dapat Dibuka Berulang Kali Tanpa Batas**
    - Gunakan `fc.integer({ min: 1, max: 20 })` sebagai jumlah N pemanggilan open/close
    - Assert: setelah N siklus, overlay memiliki class `.active`
    - **Validates: Requirements 5.7**

  - [ ]* 8.5 Tulis unit tests untuk `popup.js`
    - Test `render` dengan config lengkap → HTML mengandung semua field
    - Test `render` dengan nama yang mengandung karakter khusus (`<`, `>`, `&`) → di-escape dengan benar
    - Test `open()` → overlay memiliki class `.active`
    - Test `close()` → overlay tidak memiliki class `.active`
    - _Requirements: 5.4, 5.7_

- [x] 9. Checkpoint — Pastikan semua tests lulus
  - Pastikan semua tests lulus, tanyakan kepada user jika ada pertanyaan.

- [x] 10. Kontrol audio
  - [x] 10.1 Buat `js/audio.js` dengan modul `AudioController` yang mengekspos `init(config)`, `toggle()`, dan `setVolume(level)`
  - Gunakan elemen HTML5 `<audio loop>` yang ditambahkan ke DOM; set `src` dari `config.audio.src`
  - Set volume awal ke `config.audio.initialVolume` (maksimum 0.5); jangan mulai autoplay
  - Musik hanya dimulai setelah interaksi pengguna pertama (klik tombol musik atau klik `Kejutan_Trigger`)
  - Tambahkan tombol kontrol audio di `index.html` dengan `aria-label` deskriptif dan ikon 🔊/🔇
  - Sembunyikan tombol jika `config.audio.enabled === false` atau audio gagal dimuat
  - Tambahkan style tombol audio ke `css/components.css`
  - _Requirements: 4.4, 4.5_

- [x] 11. Galeri foto dan lightbox
  - [x] 11.1 Buat `js/gallery.js` dengan modul `Gallery` yang mengekspos `init(photos, container)`, `openLightbox(index)`, `closeLightbox()`, dan `navigate(direction)`
  - Implementasikan `init`: render grid foto menggunakan CSS Grid (`auto-fill`, `minmax(150px, 1fr)`); setiap `<img>` harus memiliki atribut `loading="lazy"` dan `alt` dari data foto
  - Sembunyikan section galeri secara otomatis jika `config.gallery.enabled === false` atau array foto kosong
  - Implementasikan lightbox: overlay `position: fixed` dengan foto aktif, tombol prev/next, dan tombol tutup
  - Implementasikan `navigate('prev'|'next')` dengan wrap-around (foto terakhir → pertama, foto pertama → terakhir)
  - Daftarkan keyboard listener: `ArrowLeft` → prev, `ArrowRight` → next, `Escape` → tutup
  - Daftarkan touch swipe listener (`touchstart`/`touchend`) untuk navigasi mobile
  - Tambahkan style galeri dan lightbox ke `css/components.css`
  - _Requirements: 7.1, 7.2, 7.3, 7.4_

  - [ ]* 11.2 Tulis property test untuk `Gallery.init` — Property 5: lazy loading diterapkan pada semua gambar galeri
    - **Property 5: Lazy Loading Diterapkan pada Semua Gambar Galeri**
    - Gunakan `fc.array(fc.record({ src: fc.webUrl(), alt: fc.string({ minLength: 1 }) }), { minLength: 1, maxLength: 20 })` sebagai generator koleksi foto
    - Assert: setiap `<img>` yang dirender memiliki `getAttribute('loading') === 'lazy'`
    - **Validates: Requirements 7.4**

  - [ ]* 11.3 Tulis unit tests untuk `gallery.js`
    - Test `init` dengan array foto kosong → section galeri tersembunyi
    - Test `openLightbox(0)` → lightbox menampilkan foto pertama
    - Test `navigate('next')` dari foto terakhir → kembali ke foto pertama (wrap-around)
    - Test `navigate('prev')` dari foto pertama → ke foto terakhir (wrap-around)
    - _Requirements: 7.1, 7.2, 7.3, 7.4_

- [x] 12. Aksesibilitas dan responsive polish
  - [x] 12.1 Audit dan perbaiki aksesibilitas di seluruh `index.html` dan modul JS:
    - Pastikan semua tombol interaktif memiliki `aria-label` yang deskriptif
    - Pastikan popup menggunakan `role="dialog"`, `aria-modal="true"`, `aria-labelledby`
    - Pastikan kontras warna memenuhi WCAG AA (rasio minimum 4.5:1 untuk teks normal)
    - Pastikan navigasi keyboard berfungsi untuk lightbox (`ArrowLeft`, `ArrowRight`, `Escape`)
    - Pastikan fokus dikembalikan ke `Kejutan_Trigger` setelah popup ditutup
  - [x] 12.2 Tambahkan dan verifikasi blok `@media (prefers-reduced-motion: reduce)` di `css/animations.css`:
    - Nonaktifkan semua `@keyframes` animasi
    - Ganti dengan transisi opacity sederhana untuk intro, popup, dan scroll animations
    - Nonaktifkan partikel daun dan parallax saat reduced motion aktif (cek `window.matchMedia('(prefers-reduced-motion: reduce)')` di JS)
  - [x] 12.3 Verifikasi dan perbaiki responsive layout di `css/responsive.css`:
    - Pastikan layout satu kolom pada lebar < 768px
    - Pastikan semua elemen interaktif memiliki touch target minimal 44×44px
    - Pastikan tidak ada horizontal scroll pada lebar 320px
    - Pastikan tema Rimba Kalimantan tetap tampil meski sistem OS menggunakan dark mode (override `@media (prefers-color-scheme: dark)`)
  - _Requirements: 1.2, 1.3, 4.3, 6.1, 6.2, 6.3, 6.5_

- [x] 13. Wiring semua modul di `main.js`
  - [x] 13.1 Implementasikan `js/main.js`: inisialisasi `IntroAnimation`, daftarkan callback `onComplete` yang menginisialisasi semua modul lain (`CountdownTimer`, `ParticleSystem`, `ScrollAnimation`, `ParallaxEffect`, `AudioController`, `Gallery`, `PopupKejutan`)
  - Daftarkan event listener pada `Kejutan_Trigger` untuk memanggil `PopupKejutan.open()`
  - Daftarkan event listener pada `Kejutan_Trigger` untuk memulai audio pertama kali (user interaction)
  - Implementasikan deteksi fitur (`IntersectionObserver`, `requestAnimationFrame`, CSS animations) dan lewati inisialisasi modul yang tidak didukung
  - Pastikan tidak ada error yang merusak tampilan jika modul opsional gagal diinisialisasi
  - _Requirements: 1.1, 1.4, 2.5, 4.6, 5.8, 6.2_

- [x] 14. Checkpoint akhir — Pastikan semua tests lulus
  - Jalankan `npx vitest run` dan pastikan semua tests lulus.
  - Pastikan semua tests lulus, tanyakan kepada user jika ada pertanyaan.

## Notes

- Task bertanda `*` bersifat opsional dan dapat dilewati untuk MVP yang lebih cepat
- Setiap task mereferensikan requirements spesifik untuk keterlacakan
- Checkpoint memastikan validasi inkremental di setiap tahap
- Property tests memvalidasi properti kebenaran universal (5 properties dari design.md)
- Unit tests memvalidasi contoh spesifik dan kasus tepi
- Jalankan tests dengan: `npx vitest run` (single run, tanpa watch mode)
run