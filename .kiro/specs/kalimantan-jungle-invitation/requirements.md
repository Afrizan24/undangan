# Dokumen Requirements

## Pendahuluan

Website undangan digital dengan tema **Rimba Kalimantan** — menghadirkan nuansa hutan Borneo yang kaya dan eksotis ke dalam sebuah undangan interaktif berbasis web. Website ini menampilkan elemen visual khas hutan Kalimantan (flora, fauna, warna alam), animasi interaktif, serta fitur countdown real-time yang menghitung mundur menuju hari acara. Undangan ini ditujukan untuk tamu yang menerima tautan undangan dan dapat diakses melalui perangkat mobile maupun desktop.

---

## Glosarium

- **Website_Undangan**: Aplikasi web satu halaman (single-page) yang berfungsi sebagai undangan digital bertema Rimba Kalimantan.
- **Tamu**: Pengguna akhir yang mengakses website undangan melalui tautan yang diberikan.
- **Countdown_Timer**: Komponen yang menampilkan sisa waktu (hari, jam, menit, detik) menuju tanggal dan waktu acara secara real-time.
- **Halaman_Utama**: Tampilan awal website yang menyambut tamu dengan animasi pembuka bertema hutan.
- **Animasi_Pembuka**: Animasi layar penuh yang ditampilkan saat pertama kali website dibuka, sebelum konten utama terlihat.
- **Elemen_Rimba**: Elemen visual bertema hutan Kalimantan, meliputi dedaunan, pohon, satwa (seperti orangutan, burung enggang), dan tekstur alam.
- **Penyelenggara**: Pihak yang membuat dan mengkonfigurasi undangan.
- **Kejutan_Trigger**: Elemen interaktif yang terlihat jelas dan disertai petunjuk bagi Tamu (misalnya tombol bertema rimba bertuliskan "Buka Undangan" atau elemen dekoratif dengan hint "Sentuh untuk membuka") yang memicu kemunculan Pop_Up_Kejutan saat diaktifkan.
- **Pop_Up_Kejutan**: Modal/overlay layar penuh yang muncul secara dramatis menampilkan detail undangan lengkap dengan animasi bertema rimba.
- **Animasi_Rimba_Dramatis**: Animasi kemunculan bertema hutan Kalimantan, seperti efek daun-daun menyibak, cahaya hutan menembus kanopi, atau partikel alam yang meledak keluar.

---

## Requirements

### Requirement 1: Halaman Pembuka Bertema Rimba Kalimantan

**User Story:** Sebagai Tamu, saya ingin melihat tampilan pembuka yang memukau bertema hutan Kalimantan, sehingga saya langsung merasakan nuansa acara yang akan dihadiri.

#### Acceptance Criteria

1. WHEN Tamu pertama kali membuka Website_Undangan, THE Animasi_Pembuka SHALL menampilkan layar penuh dengan latar visual hutan Kalimantan selama minimal 2 detik sebelum konten utama muncul.
2. THE Website_Undangan SHALL menampilkan Elemen_Rimba berupa ilustrasi atau gambar dedaunan tropis, pohon hutan, dan satwa khas Kalimantan pada seluruh bagian halaman.
3. THE Website_Undangan SHALL menggunakan palet warna alam hutan Kalimantan, yaitu kombinasi hijau tua (#1B4332 atau setara), coklat tanah (#6B4226 atau setara), dan emas/kuning (#D4A017 atau setara) sebagai warna dominan.
4. WHEN Animasi_Pembuka selesai ditampilkan, THE Website_Undangan SHALL menampilkan Halaman_Utama dengan transisi yang halus (fade atau slide) dalam durasi tidak lebih dari 800ms.
5. THE Website_Undangan SHALL menampilkan tipografi yang sesuai dengan tema alam, menggunakan font dekoratif untuk judul dan font yang mudah dibaca untuk isi konten.

---

### Requirement 2: Informasi Acara

**User Story:** Sebagai Tamu, saya ingin melihat detail lengkap acara dengan jelas, sehingga saya mengetahui kapan, di mana, dan acara apa yang akan berlangsung.

#### Acceptance Criteria

1. THE Website_Undangan SHALL menampilkan nama acara, nama penyelenggara atau pasangan, tanggal acara, waktu mulai, dan lokasi acara pada Halaman_Utama.
2. THE Website_Undangan SHALL menampilkan informasi lokasi acara beserta tautan ke Google Maps atau layanan peta yang dapat diklik oleh Tamu.
3. WHEN Tamu mengklik tautan lokasi, THE Website_Undangan SHALL membuka halaman peta di tab baru peramban.
4. THE Website_Undangan SHALL menampilkan seluruh informasi acara dalam bahasa Indonesia.
5. IF koneksi internet Tamu terputus, THEN THE Website_Undangan SHALL tetap menampilkan informasi acara yang telah dimuat sebelumnya tanpa pesan error yang mengganggu tampilan.

---

### Requirement 3: Countdown Real-Time

**User Story:** Sebagai Tamu, saya ingin melihat hitungan mundur real-time menuju hari acara, sehingga saya dapat mengetahui berapa lama lagi acara akan berlangsung.

#### Acceptance Criteria

1. THE Countdown_Timer SHALL menampilkan sisa waktu menuju tanggal dan waktu acara dalam satuan hari, jam, menit, dan detik secara bersamaan.
2. WHEN Website_Undangan dimuat oleh Tamu, THE Countdown_Timer SHALL mulai berjalan secara otomatis tanpa interaksi tambahan dari Tamu.
3. THE Countdown_Timer SHALL memperbarui tampilan setiap 1 detik secara akurat berdasarkan waktu sistem perangkat Tamu.
4. WHEN tanggal dan waktu acara telah tercapai, THE Countdown_Timer SHALL menampilkan pesan "Acara Sedang Berlangsung" atau pesan yang setara sebagai pengganti angka countdown.
5. IF perangkat Tamu berpindah dari latar belakang (background) ke latar depan (foreground), THEN THE Countdown_Timer SHALL menyinkronkan ulang nilai waktu dalam waktu tidak lebih dari 1 detik.
6. THE Countdown_Timer SHALL ditampilkan dengan desain visual yang terintegrasi dengan tema Rimba Kalimantan, menggunakan Elemen_Rimba sebagai dekorasi di sekitar komponen timer.

---

### Requirement 4: Elemen Interaktif dan Animasi

**User Story:** Sebagai Tamu, saya ingin berinteraksi dengan elemen-elemen menarik di website, sehingga pengalaman membuka undangan terasa menyenangkan dan berkesan.

#### Acceptance Criteria

1. THE Website_Undangan SHALL menampilkan animasi daun atau partikel alam yang bergerak secara kontinu di latar belakang halaman untuk menciptakan efek hutan yang hidup.
2. WHEN Tamu menggulir (scroll) halaman ke bawah, THE Website_Undangan SHALL menampilkan setiap bagian konten dengan animasi masuk (entrance animation) seperti fade-in atau slide-up.
3. WHEN Tamu mengarahkan kursor atau menyentuh elemen interaktif (tombol, kartu, ikon), THE Website_Undangan SHALL memberikan respons visual berupa perubahan warna, bayangan, atau efek hover dalam waktu tidak lebih dari 150ms.
4. THE Website_Undangan SHALL memutar musik latar bertema alam hutan secara opsional, dengan tombol kontrol yang dapat diaktifkan atau dinonaktifkan oleh Tamu.
5. WHEN Tamu mengaktifkan musik latar, THE Website_Undangan SHALL memulai pemutaran audio dengan volume awal tidak lebih dari 50% dari volume maksimum.
6. WHERE perangkat Tamu mendukung animasi CSS, THE Website_Undangan SHALL menampilkan efek parallax pada Elemen_Rimba saat halaman digulir.

---

### Requirement 5: Kejutan Interaktif

**User Story:** Sebagai Tamu, saya ingin menekan sebuah tombol/elemen bertema rimba yang jelas terlihat dan diberi petunjuk, sehingga saat saya menekannya, pop-up undangan muncul dengan animasi dramatis yang memukau dan tak terlupakan.

#### Acceptance Criteria

1. THE Website_Undangan SHALL menampilkan Kejutan_Trigger sebagai elemen yang terlihat jelas di halaman, disertai teks petunjuk atau label yang mengundang Tamu untuk berinteraksi (misalnya: tombol bertema rimba bertuliskan "Buka Undangan", atau elemen dekoratif dengan hint "Sentuh untuk membuka").
2. WHEN Tamu mengaktifkan Kejutan_Trigger, THE Website_Undangan SHALL memunculkan Pop_Up_Kejutan disertai Animasi_Rimba_Dramatis yang dramatis dan memukau.
3. THE Animasi_Rimba_Dramatis SHALL menampilkan efek visual bertema hutan Kalimantan saat Pop_Up_Kejutan muncul, seperti daun-daun yang menyibak dari tepi layar, cahaya hutan yang menembus kanopi, atau partikel alam yang meledak keluar, dengan durasi animasi antara 800ms hingga 1500ms.
4. THE Pop_Up_Kejutan SHALL menampilkan detail undangan secara lengkap, meliputi nama acara, nama penyelenggara atau pasangan, tanggal, waktu, dan lokasi acara, dengan tata letak yang menarik dan bertema Rimba Kalimantan.
5. THE Pop_Up_Kejutan SHALL menampilkan tombol tutup yang dapat diakses oleh Tamu setelah Animasi_Rimba_Dramatis selesai ditampilkan.
6. WHEN Tamu menekan tombol tutup atau area di luar Pop_Up_Kejutan, THE Website_Undangan SHALL menutup Pop_Up_Kejutan dengan animasi keluar (exit animation) bertema rimba dan mengembalikan tampilan ke Halaman_Utama dalam waktu tidak lebih dari 600ms.
7. IF Tamu telah mengaktifkan Pop_Up_Kejutan sebelumnya dalam sesi yang sama, THEN THE Website_Undangan SHALL tetap menampilkan Pop_Up_Kejutan kembali saat Kejutan_Trigger diaktifkan ulang, tanpa membatasi jumlah kemunculan per sesi.
8. WHERE perangkat Tamu mendukung animasi CSS dan JavaScript, THE Website_Undangan SHALL menampilkan Animasi_Rimba_Dramatis versi penuh; IF perangkat tidak mendukung, THEN THE Website_Undangan SHALL menampilkan Pop_Up_Kejutan dengan transisi fade sederhana sebagai fallback.

---

### Requirement 6: Responsivitas dan Kompatibilitas Perangkat

**User Story:** Sebagai Tamu, saya ingin mengakses website undangan dari perangkat apa pun, sehingga saya dapat melihat undangan dengan tampilan yang optimal di smartphone maupun komputer.

#### Acceptance Criteria

1. THE Website_Undangan SHALL menampilkan tata letak yang responsif dan dapat digunakan dengan baik pada lebar layar mulai dari 320px (smartphone kecil) hingga 1920px (layar desktop besar).
2. THE Website_Undangan SHALL dapat diakses dan berfungsi penuh pada peramban Google Chrome, Mozilla Firefox, dan Safari versi terbaru.
3. WHEN Website_Undangan diakses pada perangkat dengan lebar layar kurang dari 768px, THE Website_Undangan SHALL menampilkan tata letak satu kolom yang dioptimalkan untuk layar sentuh.
4. THE Website_Undangan SHALL memuat seluruh konten utama (teks, layout, countdown) dalam waktu tidak lebih dari 5 detik pada koneksi internet dengan kecepatan 10 Mbps.
5. WHERE perangkat Tamu mendukung mode gelap (dark mode) sistem operasi, THE Website_Undangan SHALL tetap menampilkan tema Rimba Kalimantan tanpa mengikuti preferensi mode gelap sistem, untuk menjaga konsistensi visual undangan.

---

### Requirement 7: Galeri Foto (Opsional)

**User Story:** Sebagai Tamu, saya ingin melihat foto-foto yang berkaitan dengan acara atau pasangan, sehingga saya dapat lebih mengenal konteks acara yang akan dihadiri.

#### Acceptance Criteria

1. WHERE Penyelenggara mengaktifkan fitur galeri, THE Website_Undangan SHALL menampilkan galeri foto dalam tata letak grid atau masonry yang responsif.
2. WHEN Tamu mengklik salah satu foto di galeri, THE Website_Undangan SHALL menampilkan foto tersebut dalam tampilan lightbox layar penuh dengan tombol navigasi ke foto sebelumnya dan berikutnya.
3. WHEN Tamu menekan tombol tutup atau area di luar foto pada lightbox, THE Website_Undangan SHALL menutup lightbox dan kembali ke tampilan galeri.
4. THE Website_Undangan SHALL memuat gambar galeri secara lazy loading, sehingga hanya gambar yang terlihat di viewport yang dimuat pada saat itu.
