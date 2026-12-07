# Kasus B — Pertidaksamaan dan Harga Mutlak

Aplikasi web interaktif untuk **Quiz 3 Matematika Dasar (RL118), Kasus B**.
Aplikasi menerima input pertidaksamaan **linear** `ax + b (op) c` dan
**harga mutlak** `|ax + b| (op) c` dengan `op ∈ {<, ≤, >, ≥}`, lalu menampilkan
langkah penyelesaian, himpunan penyelesaian, grafik, dan garis bilangan.

Dibuat dengan **Vite + React (JavaScript)**.

## Fitur

| Fitur | Keterangan |
| --- | --- |
| Input dapat diubah | Nilai `a`, `b`, `c`, jenis pertidaksamaan, dan tanda pertidaksamaan bisa diganti bebas — hasil dihitung ulang secara langsung (tidak ada jawaban statis). |
| Langkah penyelesaian | Pertidaksamaan linear: pindahkan konstanta → bagi koefisien (tanda berbalik bila `a < 0`) → tulis interval. Harga mutlak: pecah menjadi dua kasus `ax + b` dan `−(ax + b)` → irisan (untuk `<`, `≤`) atau gabungan (untuk `>`, `≥`) → HP. |
| Himpunan Penyelesaian | Notasi interval, mis. `(−∞, −3] ∪ [2, ∞)`. |
| Grafik | Kurva `y = ax + b` atau `y = |ax + b|` (bentuk V) beserta garis `y = c` dan daerah `x` yang memenuhi. |
| Garis bilangan | Bulatan **penuh** untuk `≤ / ≥` (titik batas termasuk) dan bulatan **kosong** untuk `< / >`, dengan daerah penyelesaian diarsir. |
| Kasus khusus | `∅` (himpunan kosong) dan `ℝ` (semua bilangan real) ditampilkan eksplisit, termasuk saat `a = 0`. |
| Verifikasi | Tabel substitusi titik di dalam dan di luar HP untuk membuktikan hasil tidak salah hitung. |
| Hitungan eksak | Semua perhitungan memakai pecahan eksak (tanpa galat pembulatan), mis. `|3x − 1| ≤ 0` menghasilkan `[1/3, 1/3]`. |

## Menjalankan

Butuh **Node.js 18+**.

```bash
npm install
npm run dev      # http://localhost:5173
```

Build produksi dan pratinjau:

```bash
npm run build
npm run preview
```

## Contoh yang disediakan (tombol pratinjau di aplikasi)

| Input | Himpunan Penyelesaian |
| --- | --- |
| `3x − 2 ≥ 4` | `[2, ∞)` |
| `−2x + 4 > 0` | `(−∞, 2)` — tanda berbalik saat dibagi bilangan negatif |
| `|x − 2| < 3` | `(−1, 5)` — irisan dua kasus |
| `|2x + 1| ≥ 5` | `(−∞, −3] ∪ [2, ∞)` — gabungan dua kasus |
| `|x + 1| < −2` | `∅` — himpunan kosong |
| `|x + 1| ≥ −2` | `ℝ` — semua bilangan real |
| `|x| ≤ 0` | `[0, 0]` — HP satu titik |
| `x + 1 ≤ 3` | `(−∞, 2]` |

## Struktur proyek

```
├── index.html
├── vite.config.js
├── src
│   ├── main.jsx              # entry point React
│   ├── App.jsx               # tata letak + panel input + panel hasil
│   ├── index.css             # seluruh styling
│   ├── solver.js             # logika matematika (Fraction, solveLinear, solveAbsolute, verifikasi)
│   └── components
│       ├── GraphChart.jsx    # grafik y = ax+b / |ax+b| vs y = c
│       └── NumberLine.jsx    # garis bilangan dengan bulatan penuh/kosong
```

## Catatan matematika

Untuk `|u| (op) c` dengan `c ≥ 0`:

- `|u| < c` dan `|u| ≤ c` ⟺ `−c (op) u (op) c` → **irisan** kedua kasus.
- `|u| > c` dan `|u| ≥ c` ⟺ `u (op) c` **atau** `u (op) −c` → **gabungan** kedua kasus.

Kasus khusus yang ditangani:

- `c < 0` pada `<` / `≤` → `∅`.
- `c < 0` pada `>` / `≥` → `ℝ`; `c = 0` pada `≥` → `ℝ`, pada `>` → `ℝ \ {titik nol}`.
- `a = 0` → pertidaksamaan tidak memuat `x`: hasilnya `∅` atau `ℝ` bergantung benar/salahnya pernyataan numerik.
- `a < 0` → tanda pertidaksamaan **berbalik** saat kedua ruas dibagi `a`.

---

Quiz 3 Matematika Dasar (RL118) — Kasus B.
