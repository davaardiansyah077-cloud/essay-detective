# Essay Detective: Misi Investigasi Esai

Website game interaktif untuk belajar menulis esai bertema ekonomi, keuangan, dan perpajakan.

## Struktur file

- `index.html` — struktur halaman dan konten website.
- `styles.css` — seluruh tampilan, warna, layout, dan responsivitas.
- `app.js` — alur permainan, kuis, penilaian, efek suara, dan kartu hasil.

## Menjalankan secara lokal

Buka `index.html` melalui browser. Untuk pengalaman yang lebih konsisten, jalankan folder ini melalui ekstensi Live Server di Visual Studio Code.

## Deploy ke GitHub dan Vercel

1. Ekstrak ZIP ini.
2. Buat repository GitHub baru.
3. Upload **isi folder** ini (`index.html`, `styles.css`, `app.js`, dan `README.md`) ke root repository. Jangan hanya mengunggah folder ZIP-nya.
4. Import repository tersebut ke Vercel.
5. Gunakan Framework Preset `Other`; biarkan Build Command dan Output Directory kosong/default untuk static site.
6. Klik Deploy.

Ketiga file utama harus berada pada direktori yang sama agar pemanggilan `styles.css` dan `app.js` berjalan.
