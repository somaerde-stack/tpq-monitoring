# TPQ Monitor Desktop (Tauri v2 + Next.js + SQLite)

Starter source code aplikasi desktop untuk monitoring kehadiran murid, kurikulum TPQ dinamis, dan pencapaian target per bulan / per tahun ajaran.

## Cara Menjalankan di Lokal (Pengembangan)
1. Install dependensi:
   ```bash
   npm install
   ```
2. Jalankan mode dev Tauri desktop:
   ```bash
   npm run tauri dev
   ```

## Cara Build Installer Windows (.exe) Tanpa Build Lokal
1. Upload folder ini ke repository GitHub Anda.
2. Buka tab **Actions** di GitHub.
3. Jalankan workflow **Build Windows Installer (.exe)** (sudah tersedia di `.github/workflows/build-windows.yml`).
4. Unduh file `.exe` / `.msi` dari tab **Releases** atau **Artifacts**.
