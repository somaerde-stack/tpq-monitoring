# TPQ Monitor Desktop (Tauri v2 + Next.js + SQLite) - v2

Starter source code aplikasi desktop untuk monitoring kehadiran murid, kurikulum TPQ dinamis, dan pencapaian target per bulan / per tahun ajaran.

## Perbaikan di Versi v2
- Menambahkan icon aplikasi lengkap di `src-tauri/icons/` (`icon.ico`, `32x32.png`, `128x128.png`, `128x128@2x.png`) agar build Windows Tauri v2 tidak gagal.
- Mengubah `bundle.targets` menjadi `"nsis"` untuk menghasilkan installer `.exe` Windows.
- Memperbarui `.github/workflows/build-windows.yml` menggunakan Node.js 22, `npm install --legacy-peer-deps` (mencegah konflik peer dependency React 19 & Recharts), dan langsung mengunggah file `.exe` ke **Artifacts** di halaman GitHub Actions.

## Cara Build Installer Windows (.exe) di GitHub Actions
1. Ekstrak seluruh isi zip ini dan push ke repository GitHub Anda.
2. Buka tab **Actions** -> **Build Windows Installer (.exe)** -> **Run workflow**.
3. Setelah selesai (centang hijau), unduh file **`tpq-monitor-windows-exe`** dari bagian **Artifacts** di bawah ringkasan workflow.
