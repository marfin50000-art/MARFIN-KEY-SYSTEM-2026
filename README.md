# MARFIN GET KEY UNIVERSAL

Website lisensi online untuk mengelola key APK dan file. Backend menggunakan Vercel Functions + Upstash Redis REST.

## Deploy
1. Buat database Redis di Upstash.
2. Import folder project ini ke repository GitHub baru.
3. Import repository ke Vercel.
4. Tambahkan Environment Variables berikut di Vercel (Production, Preview bila diperlukan):
   - `UPSTASH_REDIS_REST_URL` = REST URL dari Upstash
   - `UPSTASH_REDIS_REST_TOKEN` = REST token dari Upstash
   - `ADMIN_TOKEN` = token admin acak yang panjang (minimal 32 karakter)
   - `REDIS_PREFIX` = `marfin:getkey` (opsional)
5. Deploy ulang setelah mengisi environment variables.
6. Buka `/admin.html` untuk login dan mendaftarkan APK/file. Buka `/` untuk halaman aktivasi pengguna.
7. Cek `/api/health` untuk memastikan database tersambung.

## API
- `GET /api/apps` — daftar aplikasi aktif.
- `POST /api/apps` — admin: tambah aplikasi. Header `x-admin-token`.
- `GET /api/keys` — admin: daftar key.
- `POST /api/keys` — admin: generate key. JSON: `{ "appId":"marfin-tool", "count":1, "days":30, "maxDevices":1 }`. Gunakan `days:"permanent"` untuk permanen.
- `PATCH /api/keys` — admin: ubah status. JSON: `{ "code":"MARFIN-...", "status":"blocked" }`.
- `DELETE /api/keys` — admin: hapus key. JSON: `{ "code":"MARFIN-..." }`.
- `POST /api/activate` — validasi dan ikat key ke perangkat. JSON: `{ "appId":"marfin-tool", "key":"MARFIN-...", "deviceId":"device-unique-id" }`.

## Penting: batasan perlindungan
Sistem ini dapat menerbitkan dan memvalidasi lisensi untuk banyak aplikasi/file. Namun sistem tidak otomatis mengunci APK atau file yang sudah ada. Setiap APK harus diintegrasikan dengan pemanggilan API validasi (contoh Kotlin ada di `android/MarfinKeyClient.kt`) dan fitur sensitif harus menunggu hasil validasi. File biasa hanya dapat dijaga melalui halaman unduhan/akses; setelah file diunduh, server tidak dapat memaksakan pemeriksaan key kecuali file tersebut memang memiliki mekanisme lisensi sendiri. Jangan menaruh `ADMIN_TOKEN` di dalam APK atau kode frontend.

## Keamanan produksi yang disarankan
Gunakan HTTPS, simpan token admin hanya sebagai environment variable, batasi CORS bila memakai domain terpisah, tambahkan rate limiting dan log audit sebelum layanan dibuka untuk umum. Validasi klien dapat dimodifikasi pada APK yang sudah di-decompile; untuk fitur bernilai tinggi, lindungi operasi penting di server, bukan hanya di sisi aplikasi.
