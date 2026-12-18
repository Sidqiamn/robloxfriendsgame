# Lari Bertiga (React)

Butuh [Node.js](https://nodejs.org) versi LTS terbaru.

```bash
npm install
npm run dev
```

Buka alamat yang muncul di terminal (biasanya http://localhost:5173).
Untuk membuat versi siap unggah ke hosting: `npm run build`, hasilnya ada di folder `dist`.

## Isi folder

- `src/LariBertiga.jsx`: tampilan game (menu, skor, jeda, hasil akhir)
- `src/mesin.js`: mesin game (lompat, rintangan, kecepatan, gambar)
- `src/tokoh.js`: nama, warna, dan kemampuan karakter
- `src/gambar/`: gambar karakter
- `src/index.css`: gaya tampilan

## Mengatur kecepatan

Di `src/mesin.js`, cari `Math.min(1150,360+6.5*lama)`:

- `360`: kecepatan awal
- `6.5`: tambahan kecepatan tiap detik
- `1150`: batas tertinggi

Gambar karakter memakai foto wajah asli. Minta izin orangnya sebelum game dipasang di internet.
