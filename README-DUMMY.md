# ZY STREAM – Firebase Dummy API

Tidak perlu Node.js, server, API JSON statis, maupun service account.

## Pemasangan
Salin `admin.html`, `index.html`, `admin-auto-sync.js`, serta folder `dummy-media/` ke root repository GitHub Pages yang sama. `player-kick.js` dan README lama tetap ada di paket penuh. Commit, tunggu Pages menerbitkan perubahan, lalu buka admin (refresh jika masih versi lama).

## Pengujian
1. Pilih channel pada Admin Studio (misalnya stream_1).
2. Pada Auto Stream Sync · Dummy API, klik Belum ada sumber.
3. Buka player tes dari tombol di panel. Pertahankan tab admin terbuka.
4. Klik KICK muncul: player tes memutar video lokal A.
5. Klik Beralih ke backup: player tes berpindah ke video lokal B.
6. Klik Field sumber baru: detektor mencatat field source dan memilih video B.
7. Klik Akhiri tes: player berhenti. Tidak ada perubahan pada siaran asli.

Data Firebase: `autoSyncDummy/stream_1/api`, `detection`, `config`, dan `viewers`/`chat` untuk halaman uji. Alamat normal tanpa `?dummy=stream_1` memakai data produksi seperti sebelumnya. Panel memakai transaksi Firebase untuk menerapkan perubahan API sekali per revisi; dua tab tidak menimpa revisi yang lebih baru. Mode KICK dan backup memakai video dummy buatan sendiri, bukan pemutar KICK asli.

Monitor Fanverse asli opsional: klik Mulai monitor. Hanya metadata; tidak mengganti URL player. CORS dan akses Firebase masih diperlukan. Firebase Rules harus mengizinkan admin yang sah membaca/menulis node pengujian dan penonton yang sah membaca config; jangan membuka izin tulis publik. ZIP asli tidak memiliki Firebase Auth admin, sehingga sebaiknya amankan Admin Studio dan rules sebelum produksi. Paket tidak mengubah rules Firebase atau mengakses database asli. Pengujian sintaks dan simulasi logika dilakukan lokal; integrasi browser/Firebase belum diuji langsung.
