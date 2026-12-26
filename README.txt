BRILink Smart Kasir V2 - Update Koreksi Saldo Digital & Cash

PERUBAHAN:
1. Saldo Digital:
   - Setelah koreksi, saldo tercatat aplikasi disamakan dengan saldo real yang diinput.
   - Kolom saldo real yang dikoreksi otomatis dikosongkan untuk pemeriksaan berikutnya.
   - Riwayat pemeriksaan/koreksi tetap tersimpan.
   - Hasil pemeriksaan lama tidak lagi ditampilkan sebagai saldo real aktif jika saldo aplikasi sudah berubah setelah pemeriksaan.
   - Akun digital yang tidak diisi tetap dianggap sama dengan saldo aplikasi hanya untuk ringkasan; tidak ikut dikoreksi.
2. Cash:
   - Koreksi menyamakan saldo cash aplikasi dengan total pecahan real.
   - Rincian pecahan tetap disimpan setelah koreksi.
   - Jika saldo cash berubah karena transaksi/mutasi setelah pemeriksaan terakhir, ringkasan menampilkan "Perlu hitung ulang" alih-alih menampilkan selisih lama sebagai kurang/lebih baru.
   - Riwayat pemeriksaan dan koreksi tetap tersimpan.
3. Koreksi tidak mengubah laba transaksi.
4. Versi cache Service Worker pada arsip sumber adalah v11.

PEMASANGAN:
1. Ekstrak ZIP.
2. Upload seluruh isi folder brilink-smart-kasir-modern ke root repository GitHub Pages.
3. Replace file lama jika diminta.
4. Commit perubahan.
5. Refresh aplikasi dengan Ctrl + Shift + R.

CATATAN:
- Tetap menggunakan Firebase dan struktur data yang sama.
- Jangan reset Firebase atau mengganti PIN.
- Setelah update, uji dulu dengan nominal kecil dan pastikan kolom saldo real digital kosong setelah koreksi.


OPTIMASI PERFORMA V2 (v12):
1. Render panel dilakukan sesuai tab yang sedang aktif; daftar transaksi, piutang, mutasi, dan refund tidak lagi seluruhnya dibangun ulang setiap ada pembaruan Firebase.
2. Ringkasan saldo dashboard dipisahkan dari form pemeriksaan saldo, sehingga perubahan data saat pengguna berada di menu lain tidak membangun ulang input saldo yang sedang tidak terlihat.
3. Pembaruan tampilan dari Firebase digabungkan per animation frame untuk menghindari render berulang ketika beberapa snapshot datang berdekatan.
4. Riwayat transaksi ditampilkan 50 baris per halaman. Filter, pengurutan, ringkasan, dan ekspor tetap bekerja atas seluruh hasil yang cocok, bukan hanya halaman yang terlihat.
5. Cache Service Worker dinaikkan ke v12 agar aset aplikasi terbaru diambil setelah pembaruan.

CATATAN OPTIMASI:
- Struktur Firebase, rumus transaksi, mutasi saldo, piutang, refund, dan rekonsiliasi tidak diubah.
- Tailwind CDN dan library eksternal belum diganti pada tahap ini karena proses penggantian memerlukan build CSS dan uji visual menyeluruh agar tidak menghilangkan kelas tampilan yang digunakan.
- Uji transaksi nominal kecil, edit/hapus transaksi, pelunasan piutang, transfer, refund, koreksi saldo digital, koreksi cash, serta backup/restore sebelum dipakai operasional.


OPTIMASI PERFORMA LANJUTAN (v13):
1. Hasil filter dan pengurutan transaksi di-cache selama snapshot Firebase dan kriteria filter tidak berubah. Perpindahan halaman tidak mengulang filter/pengurutan 5.000 transaksi.
2. Pencarian teks transaksi memakai jeda singkat 180 ms agar tidak memfilter dan mengurutkan ulang pada setiap ketukan keyboard.
3. Ringkasan akuntansi dashboard (biaya EDC, refund, biaya transfer, profit sebelum/sesudah refund) diperbarui langsung dari data terbaru walaupun panel Refund belum pernah dibuka. Ini juga memperbaiki ketergantungan tampilan ringkasan pada kunjungan ke panel Refund.
4. Cache Service Worker dinaikkan ke v13.
5. Rumus transaksi, mutasi, saldo, piutang, dan skema Firebase tidak diubah.

BATASAN:
- Firebase masih memakai listener root `value`, sehingga seluruh node `v2` tetap diunduh ulang ketika ada perubahan. Memecah listener dan skema data memerlukan migrasi terencana serta uji kompatibilitas multi-perangkat; tidak dilakukan diam-diam.
- Tailwind CDN masih dipakai. Penggantian ke CSS hasil build perlu pipeline build dan uji visual menyeluruh.


OPTIMASI PERFORMA LANJUTAN (v15):
1. Indeks pencarian transaksi dibuat sekali per snapshot state. Teks pencarian gabungan dan status piutang tidak perlu dihitung ulang setiap kali pengguna mengubah kata kunci/filter.
2. Indeks disimpan dalam WeakMap yang mengikuti umur objek state, sehingga indeks snapshot lama dapat dilepas oleh garbage collector ketika tidak lagi digunakan.
3. Perubahan filter atau snapshot data otomatis mengembalikan pagination ke halaman pertama agar hasil tidak terlihat kosong akibat posisi halaman lama.
4. Cache Service Worker dinaikkan ke v15.
5. Tidak mengubah data transaksi, rumus profit, biaya sistem, refund EDC, saldo, piutang, transfer, maupun struktur Firebase.

PENGUJIAN v15:
- Pemeriksaan sintaks JavaScript inline berhasil dengan Node.js.
- Pemeriksaan struktur ZIP berhasil.
- Belum dilakukan benchmark pada perangkat Android atau uji integrasi dengan Firebase produksi.


PERFORMANCE OPTIMIZATION V16
- Firebase login bootstrap now uses one value listener from the initial read onward.
- Removed the separate once('value') followed by a second on('value') subscription.
- Existing stores are read through the same listener; new stores are initialized with the existing DEFAULT structure.
- Firebase path, data schema, ledger calculations, transaction persistence, and business rules are unchanged.
- Service Worker cache version updated to v16.


PERFORMANCE OPTIMIZATION V17
- Removed Tailwind browser runtime CDN and its preconnect.
- Added local static CSS utilities for detected classes, including dark, hover, and responsive variants.
- Added static stylesheet to the Service Worker cache.
- Firebase schema, ledger calculations, transactions, debts, refunds, transfers, and persistence functions were not intentionally modified.
- Visual regression testing on actual browsers/devices is still required before production use.


PERFORMANCE OPTIMIZATION V18
- Avoided rescanning all existing record arrays for missing IDs on every Firebase value snapshot; normalization of existing record IDs now runs once per login session.
- persist() retains ensureIds() inside the Firebase transaction as a safety net.
- Replaced spread/map-based ID maximum calculation with a single-pass loop to reduce temporary arrays and argument expansion for large histories.
- Firebase schema/path and ledger calculations are unchanged.
- Cross-device and real Firebase testing remains required, especially when older app versions write concurrently.


UPDATE TARIF PLN (v21)
- Jenis PLN menjadi 4: PLN Token, PLN Token (EDC), PLN Tagihan, PLN Tagihan (EDC).
  Tanpa label (EDC) berarti non-EDC; frasa Non-EDC tidak lagi ditulis untuk PLN.
- Tarif non-EDC tetap: <=100rb 3.000, <=500rb 4.000, <=1jt 5.000, <=2jt 7.000.
- Tarif EDC (Token dan Tagihan sama) = non-EDC + 1.500 per tier:
  <=100rb 4.500, <=500rb 5.500, <=1jt 6.500, <=2jt 8.500.
  Potongan sistem EDC 3.000.
- Transaksi lama bernama 'PLN Tagihan (Non-EDC / App)' tetap dikenali tarif dan ikonnya.
- Cache Service Worker dinaikkan ke v21.


REVISI TARIF PLN EDC (v22)
- Tarif PLN EDC per tier (4.500 / 5.500 / 6.500 / 8.500) sekarang masuk ke
  potongan sistem, bukan admin pelanggan. Kolom admin PLN EDC terisi 0.
- Tarif PLN non-EDC tidak berubah.
- Cache Service Worker dinaikkan ke v22.
