# SiapCPNS — Bank Soal & Simulasi CAT SKD CPNS

Aplikasi web berbasis React + Vite untuk persiapan Seleksi Kompetensi Dasar (SKD) CPNS yang mencakup **1.020 soal latihan** (60 soal kurasi manual di `src/data/baseQuestions.json` + 960 soal variasi terprogram di `scripts/generateQuestions.mjs`: total 340 TWK, 340 TIU, 340 TKP), mode latihan terarah, dan simulasi ujian CAT berwaktu.

> **Catatan:** Ambang batas (TWK 65, TIU 80, TKP 166) mengacu pada standar SKD Permenpan-RB dan dapat berubah sesuai kebijakan periode/formasi terbaru. Pada paket simulasi di bawah 110 soal, ambang batas dihitung secara proporsional sebagai estimasi.

## Fitur Utama
- **Bank Soal (1.020 Soal)**: Pencarian kata kunci, filter kategori (`TWK`, `TIU`, `TKP`), filter tingkat kesulitan, bookmark soal, paginasi (20 soal/halaman), serta kunci jawaban & pembahasan.
- **Mode Latihan Terarah**: Pilihan jumlah soal acak (10, 20, 30, 50) per kategori atau campuran dengan umpan balik langsung.
- **Simulasi CAT BKN**: Pilihan paket **Standar BKN (110 soal • 100 menit)**, **Tryout Menengah (60 soal)**, dan **Tryout Cepat (30 soal)** lengkap dengan timer akurat, penanda ragu-ragu, navigasi nomor soal, serta evaluasi Nilai Ambang Batas (Passing Grade).
- **Riwayat Skor**: Menyimpan hasil simulasi CAT di `localStorage`.

## Menjalankan Secara Lokal
```bash
npm install
npm run dev
```

## Regenerasi Bank Soal
```bash
node scripts/generateQuestions.mjs
```
