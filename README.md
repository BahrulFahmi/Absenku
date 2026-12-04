# AbsenKu

Sistem informasi absensi dan manajemen karyawan berbasis web (React + Vite).

- Portal karyawan: absen masuk/pulang dengan selfie dan GPS, istirahat, pengajuan cuti/izin/lembur, slip gaji.
- Panel HR/admin: dashboard, karyawan, organisasi, lokasi & radius, jadwal shift, persetujuan, penggajian, laporan, pengumuman, notifikasi WhatsApp, audit log.
- Semua aturan waktu bisa diatur: jam shift, jendela check-in, toleransi telat, pulang cepat, istirahat, lembur, hari libur, zona waktu.

Versi ini adalah demo: data contoh disimpan di `localStorage` browser.

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # hasil di dist/
```

Gateway WhatsApp opsional ada di `server/wa-gateway.mjs` (butuh `WA_TOKEN` dan `WA_PHONE_ID` sebagai variabel lingkungan; jangan taruh token di kode frontend).
