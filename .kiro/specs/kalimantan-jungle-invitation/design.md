# Dokumen Desain Teknis
# Website Undangan Rimba Kalimantan

---

## Overview

Website undangan digital bertema **Rimba Kalimantan** adalah aplikasi web satu halaman (Single-Page Application) yang dibangun dengan HTML5, CSS3, dan JavaScript vanilla — tanpa framework berat — sehingga mudah di-deploy sebagai file statis di hosting manapun (GitHub Pages, Netlify, Vercel, atau shared hosting biasa).

Arsitektur dipilih berdasarkan pertimbangan berikut:
- **Portabilitas**: File statis tidak memerlukan server-side runtime.
- **Performa**: Tidak ada overhead framework; bundle size minimal.
- **Kemudahan deploy**: Cukup upload file ke hosting statis.
- **Maintainability**: Kode mudah dibaca dan dimodifikasi oleh siapapun.

Website ini menampilkan pengalaman imersif bertema hutan Kalimantan: animasi pembuka, partikel daun melayang, efek parallax, countdown real-time, pop-up kejutan dramatis, galeri foto dengan lightbox, dan musik latar alam.

---

## Architecture

### Struktur File

```
kalimantan-jungle-invitation/
├── index.html              # Entry point utama, seluruh markup HTML
├── css/
│   ├── main.css            # Variabel CSS, reset, layout global
│   ├── animations.css      # Keyframe animations, transitions
│   ├── components.css      # Komponen UI (timer, modal, galeri, tombol)
│   └── responsive.css      # Media queries, mobile-first breakpoints
├── js/
│   ├── config.js           # Konfigurasi acara (nama, tanggal, lokasi, foto)
│   ├── intro.js            # Animasi pembuka (intro screen)
│   ├── countdown.js        # Logika countdown timer
│   ├── particles.js        # Sistem partikel daun/alam
│   ├── parallax.js         # Efek parallax saat scroll
│   ├── scroll-animation.js # Entrance animation saat scroll (IntersectionObserver)
│   ├── popup.js            # Pop-up kejutan & Animasi_Rimba_Dramatis
│   ├── gallery.js          # Galeri foto & lightbox
│   ├── audio.js            # Kontrol musik latar
│   └── main.js             # Bootstrap: inisialisasi semua modul
├── assets/
│   ├── images/
│   │   ├── bg-forest.jpg   # Background hutan utama
│   │   ├── leaves/         # Sprite daun untuk partikel
│   │   ├── fauna/          # Ilustrasi satwa (orangutan, enggang)
│   │   └── gallery/        # Foto-foto acara (opsional)
│   ├── audio/
│   │   └── forest-ambient.mp3  # Musik latar alam hutan
│   └── fonts/
│       ├── decorative/     # Font dekoratif untuk judul
│       └── body/           # Font readable untuk konten
└── README.md               # Panduan konfigurasi untuk penyelenggara
```

### Alur Eksekusi

```mermaid
flowchart TD
    A[Browser memuat index.html] --> B[main.js: inisialisasi semua modul]
    B --> C[intro.js: tampilkan Animasi_Pembuka]
    C --> D{Animasi >= 2 detik selesai?}
    D -->|Ya| E[Transisi fade ke Halaman_Utama <= 800ms]
    E --> F[countdown.js: mulai timer otomatis]
    E --> G[particles.js: mulai partikel daun]
    E --> H[scroll-animation.js: daftarkan IntersectionObserver]
    E --> I[parallax.js: daftarkan scroll handler]
    E --> J[audio.js: siapkan kontrol musik]
    F --> K{Waktu acara tercapai?}
    K -->|Tidak| L[Update display setiap 1 detik]
    K -->|Ya| M[Tampilkan 'Acara Sedang Berlangsung']
    L --> K
    N[Tamu klik Kejutan_Trigger] --> O[popup.js: jalankan Animasi_Rimba_Dramatis]
    O --> P[Tampilkan Pop_Up_Kejutan dengan detail acara]
    P --> Q[Tamu klik tutup / backdrop]
    Q --> R[Exit animation <= 600ms, tutup modal]
```

### Prinsip Desain Teknis

1. **Mobile-First**: CSS ditulis untuk mobile terlebih dahulu, lalu di-override untuk layar lebih besar via `min-width` media queries.
2. **Progressive Enhancement**: Fitur animasi canggih (parallax, partikel, animasi dramatis) hanya aktif jika browser mendukung. Fallback sederhana tersedia.
3. **Konfigurasi Terpusat**: Semua data acara (nama, tanggal, lokasi, foto) dikonfigurasi di satu file `config.js` sehingga penyelenggara tidak perlu menyentuh HTML.
4. **Modularitas**: Setiap fitur dalam file JS terpisah dengan interface yang jelas, menghindari global state yang berlebihan.
5. **Performa**: Gambar di-lazy load, font di-preload, CSS animasi menggunakan `transform` dan `opacity` (GPU-accelerated) bukan properti yang memicu reflow.

---

## Components and Interfaces

### 1. Modul Konfigurasi (`config.js`)

Satu-satunya file yang perlu diubah penyelenggara.

```javascript
// config.js
const CONFIG = {
  event: {
    name: "Pernikahan Budi & Sari",
    couple: "Budi Santoso & Sari Dewi",
    date: "2025-09-20",        // Format ISO 8601
    time: "10:00",             // WIB
    timezone: "Asia/Jakarta",
    venue: "Ballroom Hotel Borneo, Balikpapan",
    mapsUrl: "https://maps.google.com/?q=...",
    dresscode: "Formal - Nuansa Hijau Alam"
  },
  gallery: {
    enabled: true,             // false = sembunyikan galeri
    photos: [
      { src: "assets/images/gallery/photo1.jpg", alt: "Foto prewedding 1" },
      // ...
    ]
  },
  audio: {
    enabled: true,
    src: "assets/audio/forest-ambient.mp3",
    initialVolume: 0.4         // 0.0 - 1.0, harus <= 0.5
  },
  intro: {
    minDuration: 2000,         // ms, minimum durasi animasi pembuka
    transitionDuration: 800    // ms, durasi transisi ke halaman utama
  }
};
```

### 2. Komponen Animasi Pembuka (`intro.js`)

**Interface:**
```javascript
IntroAnimation.init(config)   // Inisialisasi dan jalankan animasi pembuka
IntroAnimation.onComplete(cb) // Callback saat animasi selesai
```

**Perilaku:**
- Menampilkan overlay layar penuh dengan background hutan Kalimantan.
- Menjalankan animasi CSS (dedaunan jatuh, teks judul fade-in).
- Setelah `config.intro.minDuration` ms, memanggil callback `onComplete`.
- Transisi ke halaman utama menggunakan CSS class `.fade-out` dengan durasi `config.intro.transitionDuration`.

### 3. Komponen Countdown Timer (`countdown.js`)

**Interface:**
```javascript
CountdownTimer.init(targetDate, targetTime, timezone)
CountdownTimer.getTimeRemaining(targetTimestamp)  // Pure function, testable
CountdownTimer.formatDisplay(timeObj)             // Pure function, testable
CountdownTimer.destroy()
```

**Perilaku:**
- `getTimeRemaining(targetTimestamp)` adalah fungsi murni yang menerima timestamp target dan mengembalikan objek `{ days, hours, minutes, seconds, isExpired }`.
- Timer menggunakan `setInterval` dengan interval 1000ms.
- Saat `document.visibilitychange` terjadi (tab kembali aktif), timer menyinkronkan ulang dengan `Date.now()`.
- Saat `isExpired === true`, menampilkan pesan "Acara Sedang Berlangsung".

**Kalkulasi:**
```javascript
function getTimeRemaining(targetTimestamp) {
  const now = Date.now();
  const diff = targetTimestamp - now;
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true };
  return {
    days:    Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours:   Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
    minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: Math.floor((diff % (1000 * 60)) / 1000),
    isExpired: false
  };
}
```

### 4. Sistem Partikel Daun (`particles.js`)

**Interface:**
```javascript
ParticleSystem.init(container, options)
ParticleSystem.start()
ParticleSystem.stop()
ParticleSystem.destroy()
```

**Implementasi:**
- Menggunakan Canvas API atau DOM elements (div dengan CSS animation).
- Pilihan implementasi: **DOM-based** (lebih mudah di-style dengan CSS, lebih kompatibel) vs **Canvas-based** (lebih performa untuk banyak partikel).
- **Keputusan desain**: Gunakan DOM-based dengan maksimal 30 partikel aktif sekaligus untuk menjaga performa di mobile.
- Setiap partikel adalah elemen `<div>` dengan gambar daun (SVG inline atau PNG kecil), dianimasikan dengan CSS `@keyframes` yang mengombinasikan `translateY`, `translateX`, dan `rotate`.
- Partikel baru dibuat secara periodik (setiap 500-800ms) dan dihapus dari DOM setelah animasi selesai.

**Opsi:**
```javascript
{
  count: 30,           // Maksimum partikel aktif
  speed: { min: 3, max: 8 },   // Detik per siklus jatuh
  size: { min: 15, max: 40 },  // px
  images: ['leaf1.svg', 'leaf2.svg', 'leaf3.svg'],
  wind: 0.3            // Faktor angin horizontal (0-1)
}
```

### 5. Efek Parallax (`parallax.js`)

**Interface:**
```javascript
ParallaxEffect.init(elements)  // elements: NodeList dengan data-parallax-speed
ParallaxEffect.destroy()
```

**Implementasi:**
- Menggunakan `window.addEventListener('scroll', handler, { passive: true })`.
- Setiap elemen dengan atribut `data-parallax-speed` akan di-transform berdasarkan posisi scroll.
- Menggunakan `requestAnimationFrame` untuk throttling agar tidak memblokir main thread.
- Deteksi dukungan: cek `CSS.supports('transform', 'translateY(0)')`.

### 6. Scroll Animation (`scroll-animation.js`)

**Interface:**
```javascript
ScrollAnimation.init(selector)  // selector: '.animate-on-scroll'
ScrollAnimation.destroy()
```

**Implementasi:**
- Menggunakan `IntersectionObserver` API dengan threshold 0.15.
- Saat elemen masuk viewport, tambahkan class `.is-visible` yang memicu CSS transition.
- Fallback untuk browser tanpa `IntersectionObserver`: tampilkan semua elemen langsung.

### 7. Pop-up Kejutan (`popup.js`)

**Interface:**
```javascript
PopupKejutan.init(config)
PopupKejutan.open()    // Dipanggil saat Kejutan_Trigger diklik
PopupKejutan.close()
PopupKejutan.render(eventConfig)  // Pure function: config → HTML string, testable
```

**Perilaku:**
- `render(eventConfig)` adalah fungsi murni yang menerima objek konfigurasi acara dan mengembalikan string HTML konten pop-up.
- `open()` menambahkan class `.popup-opening` pada overlay, memicu `Animasi_Rimba_Dramatis`.
- Animasi terdiri dari: partikel daun meledak dari tepi layar + overlay gelap fade-in + konten pop-up scale-up dari tengah.
- Tombol tutup muncul setelah animasi selesai (via `animationend` event atau `setTimeout`).
- `close()` menambahkan class `.popup-closing`, menunggu transisi selesai, lalu `display: none`.
- Klik pada backdrop (area di luar konten modal) juga memanggil `close()`.
- Tidak ada pembatasan jumlah buka per sesi.

**Struktur HTML Pop-up:**
```html
<div id="popup-overlay" role="dialog" aria-modal="true" aria-labelledby="popup-title">
  <div class="popup-backdrop"></div>
  <div class="popup-content">
    <div class="popup-leaves-animation"></div>
    <div class="popup-light-rays"></div>
    <div class="popup-body">
      <h2 id="popup-title"><!-- nama acara --></h2>
      <p class="couple-names"><!-- nama pasangan --></p>
      <div class="event-details">
        <!-- tanggal, waktu, lokasi -->
      </div>
      <a href="<!-- mapsUrl -->" target="_blank" class="maps-btn">Lihat Lokasi</a>
    </div>
    <button class="popup-close" aria-label="Tutup undangan">✕</button>
  </div>
</div>
```

### 8. Galeri & Lightbox (`gallery.js`)

**Interface:**
```javascript
Gallery.init(photos, container)
Gallery.openLightbox(index)
Gallery.closeLightbox()
Gallery.navigate(direction)  // 'prev' | 'next'
```

**Implementasi:**
- Grid layout menggunakan CSS Grid dengan `auto-fill` dan `minmax(150px, 1fr)`.
- Semua gambar menggunakan atribut `loading="lazy"` (native lazy loading HTML5).
- Lightbox adalah overlay `<div>` dengan `position: fixed`.
- Navigasi keyboard: `ArrowLeft`, `ArrowRight`, `Escape`.
- Touch swipe untuk mobile menggunakan `touchstart`/`touchend` events.

### 9. Kontrol Audio (`audio.js`)

**Interface:**
```javascript
AudioController.init(config)
AudioController.toggle()
AudioController.setVolume(level)  // 0.0 - 1.0
```

**Implementasi:**
- Menggunakan HTML5 `<audio>` element dengan `loop` attribute.
- Volume awal diset ke `config.audio.initialVolume` (maksimum 0.5).
- Tombol kontrol menampilkan ikon 🔊/🔇 dengan transisi CSS.
- Autoplay diblokir oleh browser modern; musik hanya bisa dimulai setelah interaksi pengguna pertama (klik tombol musik atau klik Kejutan_Trigger).

---

## Data Models

### EventConfig

```typescript
interface EventConfig {
  name: string;           // Nama acara
  couple: string;         // Nama penyelenggara/pasangan
  date: string;           // ISO 8601: "YYYY-MM-DD"
  time: string;           // "HH:MM" format 24 jam
  timezone: string;       // IANA timezone: "Asia/Jakarta"
  venue: string;          // Nama dan alamat lokasi
  mapsUrl: string;        // URL Google Maps
  dresscode?: string;     // Opsional
}
```

### TimeRemaining

```typescript
interface TimeRemaining {
  days: number;       // >= 0
  hours: number;      // 0-23
  minutes: number;    // 0-59
  seconds: number;    // 0-59
  isExpired: boolean; // true jika waktu acara sudah lewat
}
```

### Photo

```typescript
interface Photo {
  src: string;   // Path relatif ke file gambar
  alt: string;   // Teks alternatif untuk aksesibilitas
  thumb?: string; // Opsional: path thumbnail untuk galeri
}
```

### GalleryConfig

```typescript
interface GalleryConfig {
  enabled: boolean;
  photos: Photo[];
}
```

### AudioConfig

```typescript
interface AudioConfig {
  enabled: boolean;
  src: string;
  initialVolume: number;  // 0.0 - 0.5 (dibatasi oleh requirement)
}
```

### ParticleOptions

```typescript
interface ParticleOptions {
  count: number;
  speed: { min: number; max: number };
  size: { min: number; max: number };
  images: string[];
  wind: number;  // 0.0 - 1.0
}
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Fitur ini melibatkan beberapa fungsi murni (pure functions) yang cocok untuk property-based testing, terutama pada logika kalkulasi countdown dan rendering konten pop-up. Library yang digunakan: **[fast-check](https://github.com/dubzzz/fast-check)** (JavaScript PBT library).

---

### Property 1: Kalkulasi Countdown Selalu Menghasilkan Nilai Valid

*For any* timestamp target di masa depan yang valid, fungsi `getTimeRemaining(targetTimestamp)` harus menghasilkan objek dengan nilai `days >= 0`, `hours` dalam rentang 0–23, `minutes` dalam rentang 0–59, `seconds` dalam rentang 0–59, dan `isExpired === false`.

**Validates: Requirements 3.1, 3.3**

---

### Property 2: Countdown Expired Saat Waktu Terlewat

*For any* timestamp target yang sudah lewat (targetTimestamp <= Date.now()), fungsi `getTimeRemaining(targetTimestamp)` harus mengembalikan `isExpired === true` dan semua nilai numerik sama dengan 0.

**Validates: Requirements 3.4**

---

### Property 3: Pop-up Selalu Menampilkan Semua Field Wajib

*For any* objek `EventConfig` yang valid (semua field wajib terisi), fungsi `PopupKejutan.render(eventConfig)` harus menghasilkan string HTML yang mengandung nama acara, nama pasangan/penyelenggara, tanggal, waktu, dan lokasi acara.

**Validates: Requirements 5.4**

---

### Property 4: Pop-up Dapat Dibuka Berulang Kali Tanpa Batas

*For any* jumlah N pemanggilan `PopupKejutan.open()` dalam satu sesi (N >= 1), setiap pemanggilan harus menghasilkan pop-up yang tampil (overlay memiliki state aktif/visible), tanpa ada pembatasan atau penolakan berdasarkan riwayat sesi.

**Validates: Requirements 5.7**

---

### Property 5: Lazy Loading Diterapkan pada Semua Gambar Galeri

*For any* koleksi foto galeri yang valid (array `Photo[]` dengan panjang >= 1), fungsi `Gallery.init(photos, container)` harus menghasilkan elemen `<img>` di DOM di mana setiap elemen memiliki atribut `loading="lazy"`.

**Validates: Requirements 7.4**

---

## Error Handling

### Strategi Umum

Website ini adalah aplikasi statis yang berjalan sepenuhnya di sisi klien. Tidak ada server-side error handling. Fokus error handling adalah pada:

1. **Graceful degradation** saat fitur browser tidak tersedia.
2. **Konten tetap tampil** meski aset opsional gagal dimuat.
3. **Tidak ada error yang merusak tampilan** (no broken UI).

### Skenario Error dan Penanganannya

| Skenario | Penanganan |
|---|---|
| Gambar gagal dimuat | Tampilkan placeholder dengan warna hijau tua dan ikon daun |
| Audio gagal dimuat | Sembunyikan tombol musik, tidak tampilkan error ke pengguna |
| `IntersectionObserver` tidak didukung | Tampilkan semua elemen langsung tanpa animasi scroll |
| CSS Animation tidak didukung | Pop-up muncul dengan `opacity` transition sederhana (fallback) |
| `requestAnimationFrame` tidak didukung | Parallax dinonaktifkan, halaman tetap berfungsi normal |
| Koneksi terputus setelah halaman dimuat | Semua konten sudah ada di DOM (statis), tidak ada request baru |
| Timestamp acara tidak valid di `config.js` | Countdown menampilkan "00:00:00:00" dan log error ke console |
| Galeri diaktifkan tapi array foto kosong | Sembunyikan section galeri secara otomatis |

### Deteksi Dukungan Fitur

```javascript
// Contoh deteksi fitur sebelum inisialisasi
const supports = {
  intersectionObserver: 'IntersectionObserver' in window,
  cssAnimations: CSS.supports('animation', 'none 1s'),
  requestAnimationFrame: 'requestAnimationFrame' in window,
  lazyLoading: 'loading' in HTMLImageElement.prototype
};
```

### Aksesibilitas (A11y)

- Pop-up menggunakan `role="dialog"`, `aria-modal="true"`, `aria-labelledby`.
- Tombol kontrol memiliki `aria-label` yang deskriptif.
- Animasi dihormati oleh `prefers-reduced-motion` media query: jika pengguna mengaktifkan reduced motion, semua animasi CSS diganti dengan transisi sederhana.
- Kontras warna memenuhi WCAG AA (rasio minimum 4.5:1 untuk teks normal).
- Navigasi keyboard tersedia untuk lightbox galeri (`ArrowLeft`, `ArrowRight`, `Escape`).

---

## Testing Strategy

### Pendekatan Pengujian

Website ini menggunakan pendekatan **dual testing**:
1. **Unit tests** — menguji fungsi murni dengan contoh spesifik dan kasus tepi.
2. **Property-based tests** — menguji properti universal yang harus berlaku untuk semua input valid.

Keduanya saling melengkapi: unit tests menangkap bug konkret, property tests memverifikasi kebenaran umum.

### Tools

| Tool | Kegunaan |
|---|---|
| **Vitest** | Test runner (kompatibel dengan Vite, ringan, cepat) |
| **fast-check** | Property-based testing library untuk JavaScript |
| **jsdom** | Simulasi DOM untuk pengujian tanpa browser |
| **@testing-library/dom** | Query DOM yang semantik untuk unit tests |

### Unit Tests

**`countdown.test.js`**
- `getTimeRemaining` dengan timestamp 1 hari ke depan → nilai hari = 1
- `getTimeRemaining` dengan timestamp yang sudah lewat → `isExpired: true`
- `getTimeRemaining` dengan timestamp tepat sekarang → `isExpired: true`
- `formatDisplay` dengan nilai 0 → menampilkan "00"
- `formatDisplay` dengan nilai 9 → menampilkan "09" (zero-padded)

**`popup.test.js`**
- `render` dengan config lengkap → HTML mengandung semua field
- `render` dengan nama acara yang mengandung karakter khusus → di-escape dengan benar
- `open()` → overlay memiliki class aktif
- `close()` → overlay tidak memiliki class aktif

**`gallery.test.js`**
- `init` dengan array foto kosong → section galeri tersembunyi
- `openLightbox(0)` → lightbox menampilkan foto pertama
- `navigate('next')` dari foto terakhir → kembali ke foto pertama (wrap-around)
- `navigate('prev')` dari foto pertama → ke foto terakhir (wrap-around)

**`config.test.js`**
- Validasi bahwa `initialVolume <= 0.5`
- Validasi format tanggal ISO 8601
- Validasi bahwa `mapsUrl` adalah URL yang valid

### Property-Based Tests

Library: **fast-check**, minimum **100 iterasi** per property test.

Setiap test diberi tag komentar dengan format:
`// Feature: kalimantan-jungle-invitation, Property {N}: {deskripsi}`

**Property 1 — Kalkulasi Countdown Valid**
```javascript
// Feature: kalimantan-jungle-invitation, Property 1: countdown selalu menghasilkan nilai valid
fc.assert(fc.property(
  fc.integer({ min: Date.now() + 1000, max: Date.now() + 1e10 }),
  (futureTimestamp) => {
    const result = getTimeRemaining(futureTimestamp);
    return result.days >= 0
      && result.hours >= 0 && result.hours <= 23
      && result.minutes >= 0 && result.minutes <= 59
      && result.seconds >= 0 && result.seconds <= 59
      && result.isExpired === false;
  }
), { numRuns: 100 });
```

**Property 2 — Countdown Expired**
```javascript
// Feature: kalimantan-jungle-invitation, Property 2: countdown expired saat waktu terlewat
fc.assert(fc.property(
  fc.integer({ min: 0, max: Date.now() }),
  (pastTimestamp) => {
    const result = getTimeRemaining(pastTimestamp);
    return result.isExpired === true
      && result.days === 0
      && result.hours === 0
      && result.minutes === 0
      && result.seconds === 0;
  }
), { numRuns: 100 });
```

**Property 3 — Pop-up Render Lengkap**
```javascript
// Feature: kalimantan-jungle-invitation, Property 3: pop-up selalu menampilkan semua field wajib
fc.assert(fc.property(
  fc.record({
    name: fc.string({ minLength: 1 }),
    couple: fc.string({ minLength: 1 }),
    date: fc.string({ minLength: 1 }),
    time: fc.string({ minLength: 1 }),
    venue: fc.string({ minLength: 1 }),
    mapsUrl: fc.webUrl()
  }),
  (eventConfig) => {
    const html = PopupKejutan.render(eventConfig);
    return html.includes(eventConfig.name)
      && html.includes(eventConfig.couple)
      && html.includes(eventConfig.date)
      && html.includes(eventConfig.time)
      && html.includes(eventConfig.venue);
  }
), { numRuns: 100 });
```

**Property 4 — Pop-up Dapat Dibuka Berulang**
```javascript
// Feature: kalimantan-jungle-invitation, Property 4: pop-up dapat dibuka berulang kali tanpa batas
fc.assert(fc.property(
  fc.integer({ min: 1, max: 20 }),
  (n) => {
    for (let i = 0; i < n; i++) {
      PopupKejutan.close();
      PopupKejutan.open();
    }
    return document.getElementById('popup-overlay').classList.contains('active');
  }
), { numRuns: 100 });
```

**Property 5 — Lazy Loading Semua Gambar Galeri**
```javascript
// Feature: kalimantan-jungle-invitation, Property 5: lazy loading diterapkan pada semua gambar galeri
fc.assert(fc.property(
  fc.array(
    fc.record({ src: fc.webUrl(), alt: fc.string({ minLength: 1 }) }),
    { minLength: 1, maxLength: 20 }
  ),
  (photos) => {
    const container = document.createElement('div');
    Gallery.init(photos, container);
    const imgs = container.querySelectorAll('img');
    return Array.from(imgs).every(img => img.getAttribute('loading') === 'lazy');
  }
), { numRuns: 100 });
```

### Integration / Smoke Tests

- **Smoke**: Verifikasi bahwa `index.html` dapat dimuat di browser tanpa JavaScript error di console.
- **Smoke**: Verifikasi bahwa semua aset yang direferensikan di `config.js` dapat diakses (HTTP 200).
- **Integration**: Verifikasi bahwa countdown timer berjalan dan memperbarui DOM setiap detik (menggunakan fake timers).
- **Integration**: Verifikasi bahwa klik pada Kejutan_Trigger membuka pop-up (end-to-end DOM interaction).

### Menjalankan Tests

```bash
# Install dependencies
npm install

# Jalankan semua tests (single run, tanpa watch mode)
npx vitest run

# Jalankan dengan coverage
npx vitest run --coverage
```
