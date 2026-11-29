-- Seed demo. Aman dijalankan berulang (INSERT IGNORE).
-- Urutan wajib: users -> karyawan -> hak_akses (data poli ada di Schema.sql / migrasi)
-- Password semua akun demo sama.
-- NIP otomatis berformat KRY-0001 (= idKaryawan); seed menulisnya eksplisit.
-- Role akun hanya: super_admin, admin, dokter. Jabatan (jenisKaryawan) seperti Perawat tetap bebas.

-- Data master unit kerja (hanya 2 poli)
INSERT INTO `poli` (`idPoli`, `namaPoli`) VALUES
(1, 'Poli Umum'),
(2, 'Poli Gigi');

-- Contoh layanan katalog. Tarif tersimpan di layanan.tarif; baris keuangan
-- tetap dihubungkan lewat layanan.idKeuangan untuk kompatibilitas.
-- Layanan 101-103 dipakai juga oleh Seed_jasa_pelayanan.sql (baris layanan
-- di file itu akan otomatis dilewati karena id-nya sudah ada).
INSERT IGNORE INTO `keuangan` (`idTransaksi`, `jenisTransaksi`, `kategori`, `nominal`, `asuransi`, `tglTransaksi`) VALUES
(900001, 'Pendapatan', 'Pemeriksaan', 0, 'BPJS Kesehatan (JKN)', '2026-11-01');

INSERT IGNORE INTO `keuangan` (`idTransaksi`, `jenisTransaksi`, `kategori`, `nominal`, `asuransi`, `tglTransaksi`) VALUES
(900002, 'Pendapatan', 'Tindakan',    250000, 'Umum', '2026-10-01'),
(900003, 'Pendapatan', 'Tindakan',    300000, 'Umum', '2026-10-01'),
(900004, 'Pendapatan', 'Pemeriksaan',  0, 'BPJS Kesehatan (JKN)', '2026-10-01');

-- kodeLayanan = LYN- + idLayanan (3 digit), sama dengan yang dibuat aplikasi.
-- nilaiDiskon selalu dalam persen (0-100).
INSERT IGNORE INTO `layanan`
  (`idLayanan`, `kodeLayanan`, `idPoli`, `idKeuangan`, `namaLayanan`, `kategori`, `tarif`,
   `porsiDokter`, `diskon`, `diskonAktif`, `namaEvent`, `nilaiDiskon`, `mulaiDiskon`, `selesaiDiskon`)
VALUES
(1,   'LYN-001', 1, 900001, 'Pemeriksaan umum', 'Pemeriksaan', 100000, 0, 20, TRUE,  'Promo Pembukaan', 20, '2026-11-01', '2026-12-31'),
(101, 'LYN-101', 2, 900002, 'Tambal gigi',      'Tindakan',    250000, 0, 0,  FALSE, NULL, 0, NULL, NULL),
(102, 'LYN-102', 2, 900003, 'Cabut gigi',       'Tindakan',    300000, 0, 0,  FALSE, NULL, 0, NULL, NULL),
(103, 'LYN-103', 1, 900004, 'Konsultasi gizi',  'Pemeriksaan',  75000, 0, 0,  FALSE, NULL, 0, NULL, NULL);

-- Data master fitur (dibutuhkan aplikasi, bukan data dummy)
INSERT INTO `fitur` (`kodeFitur`, `namaFitur`, `deskripsi`, `grup`, `urutan`, `khususSuperAdmin`) VALUES
('rekap_pasien',     'Rekap Pasien & Detail Layanan', 'Riwayat kunjungan dan layanan per pasien dari CRM', 'Pelayanan Pasien', 1, FALSE),
('input_pasien',     'Input Data Pasien Manual',      'Untuk pasien yang belum terdaftar di web CRM',      'Pelayanan Pasien', 2, FALSE),
('arus_kas',         'Arus Kas',                      'Pemasukan dan pengeluaran klinik',                  'Keuangan',         4, FALSE),
('reimburse',        'Reimburse',                     'Pengajuan dan persetujuan klaim biaya',             'Keuangan',         5, FALSE),
('invoice_digital',  'Invoice Digital',               'Invoice dan tautan rating via WhatsApp',            'Keuangan',         6, FALSE),
('katalog_layanan',  'Katalog Layanan Berdiskon',     'Daftar layanan, tarif, dan diskon',                 'Keuangan',         7, FALSE),
('kelola_karyawan',  'Kelola Karyawan',               'Data karyawan, jabatan, dan legalitas',             'SDM & Laporan',    8, TRUE),
('kinerja_jasa',     'Kinerja & Jasa Pelayanan',      'Penilaian kinerja dan perhitungan jasa',            'SDM & Laporan',    9, FALSE),
('dasbor_eksekutif', 'Dasbor Eksekutif',              'Pendapatan per poli dan total pengeluaran gaji',    'SDM & Laporan',   10, FALSE),
('kelola_hak_akses', 'Kelola Hak Akses',              'Akun dan hak akses karyawan',                       'SDM & Laporan',   11, TRUE);


INSERT INTO users (id_user, email, password, role, is_active, created_at) VALUES
('10000000-0000-4000-8000-000000000001', 'farhan@gmail.com', '$2b$10$.4d2fomSKD9QK217.J9lguM78aEKSBOceC7n/zzhtR1qeEsp4GFy6', 'dokter', TRUE, NOW()),
('10000000-0000-4000-8000-000000000002', 'andi@gmail.com', '$2b$10$.4d2fomSKD9QK217.J9lguM78aEKSBOceC7n/zzhtR1qeEsp4GFy6', 'admin', TRUE, NOW()),
('10000000-0000-4000-8000-000000000003', 'budi@gmail.com', '$2b$10$.4d2fomSKD9QK217.J9lguM78aEKSBOceC7n/zzhtR1qeEsp4GFy6', 'super_admin', TRUE, NOW()),
('10000000-0000-4000-8000-000000000004', 'siti@gmail.com', '$2b$10$.4d2fomSKD9QK217.J9lguM78aEKSBOceC7n/zzhtR1qeEsp4GFy6', 'admin', TRUE, NOW()),
('10000000-0000-4000-8000-000000000005', 'yuli@gmail.com', '$2b$10$.4d2fomSKD9QK217.J9lguM78aEKSBOceC7n/zzhtR1qeEsp4GFy6', 'admin', FALSE, NOW());

INSERT INTO karyawan
  (idKaryawan, id_user, idPoli, NIP, NIK, namaLengkap, jenisKaryawan, noHp, statusAktif, STR, SIP, created_at)
VALUES
(1, '10000000-0000-4000-8000-000000000001', 1, 'KRY-0001', '3174092408890003', 'dr. Farhan Maulana', 'Dokter Umum', '0812-9843-2210', TRUE, 'DEMO-STR-0001', 'DEMO-SIP-0001', NOW()),
(2, '10000000-0000-4000-8000-000000000002', 2, 'KRY-0002', '3174092408890004', 'drg. Sarah Ramadhani', 'Dokter Gigi', '0812-9843-2211', TRUE, 'DEMO-STR-0002', 'DEMO-SIP-0002', NOW()),
(3, '10000000-0000-4000-8000-000000000003', 1, 'KRY-0003', '3174092408890005', 'Budi Santoso', 'Pimpinan Klinik', '0812-9843-2212', TRUE, NULL, NULL, NOW()),
(4, '10000000-0000-4000-8000-000000000004', 1, 'KRY-0004', '3174092408890006', 'Siti Aminah', 'Perawat', '0812-9843-2213', TRUE, 'DEMO-STR-0004', NULL, NOW()),
(5, '10000000-0000-4000-8000-000000000005', 2, 'KRY-0005', '3174092408890007', 'Yuli Hartati', 'Perawat', '0812-9843-2214', TRUE, 'DEMO-STR-0005', NULL, NOW());

-- Contoh hak akses dr. Farhan (6 fitur aktif)
INSERT INTO hak_akses (id_user, kodeFitur, bisaLihat, bisaTambah, bisaUbah, bisaHapus, diubahOleh) VALUES
('10000000-0000-4000-8000-000000000001', 'rekap_pasien',    TRUE, FALSE, TRUE,  FALSE, '10000000-0000-4000-8000-000000000003'),
('10000000-0000-4000-8000-000000000001', 'input_pasien',    TRUE, FALSE, FALSE, FALSE, '10000000-0000-4000-8000-000000000003'),
('10000000-0000-4000-8000-000000000001', 'reimburse',       TRUE, TRUE,  FALSE, FALSE, '10000000-0000-4000-8000-000000000003'),
('10000000-0000-4000-8000-000000000001', 'invoice_digital', TRUE, FALSE, FALSE, FALSE, '10000000-0000-4000-8000-000000000003'),
('10000000-0000-4000-8000-000000000001', 'katalog_layanan', TRUE, FALSE, FALSE, FALSE, '10000000-0000-4000-8000-000000000003'),
('10000000-0000-4000-8000-000000000001', 'kinerja_jasa',    TRUE, FALSE, FALSE, FALSE, '10000000-0000-4000-8000-000000000003'),
('10000000-0000-4000-8000-000000000002', 'rekap_pasien', TRUE, TRUE, TRUE, TRUE, '10000000-0000-4000-8000-000000000003'),
('10000000-0000-4000-8000-000000000002', 'input_pasien', TRUE, TRUE, TRUE, TRUE, '10000000-0000-4000-8000-000000000003'),
('10000000-0000-4000-8000-000000000002', 'katalog_layanan', TRUE, TRUE, TRUE, TRUE, '10000000-0000-4000-8000-000000000003'),
('10000000-0000-4000-8000-000000000004', 'rekap_pasien', TRUE, TRUE, TRUE, TRUE, '10000000-0000-4000-8000-000000000003'),
('10000000-0000-4000-8000-000000000004', 'input_pasien', TRUE, TRUE, TRUE, TRUE, '10000000-0000-4000-8000-000000000003'),
('10000000-0000-4000-8000-000000000004', 'katalog_layanan', TRUE, TRUE, TRUE, TRUE, '10000000-0000-4000-8000-000000000003');

-- ============================================================
-- DATA SEED TAMBAHAN UNTUK PAMERAN PROJECT
-- Melengkapi seed di atas sehingga seluruh tabel terisi:
-- users, password_resets, user_sessions, poli, karyawan, fitur, hak_akses,
-- keuangan, layanan, tarif_jasa, pasien, kunjungan, kunjungan_layanan,
-- rekam_medis, invoice, invoice_detail, rating_kunjungan, klaim_jasa,
-- klaim_jasa_detail, reimburse.
-- Seluruh blok di bawah memakai INSERT IGNORE + ID eksplisit, jadi aman
-- dijalankan berulang. Periode data: 5 Oktober - 29 November 2026.
-- Password akun baru sama dengan akun demo lain.
-- ============================================================

-- ------------------------------------------------------------
-- Akun baru (2 dokter) + riwayat login akun demo
-- ------------------------------------------------------------
INSERT IGNORE INTO `users`
  (`id_user`, `email`, `password`, `role`, `is_active`, `last_login_at`, `created_at`)
VALUES
('10000000-0000-4000-8000-000000000006', 'maya@gmail.com', '$2b$10$.4d2fomSKD9QK217.J9lguM78aEKSBOceC7n/zzhtR1qeEsp4GFy6', 'dokter', TRUE, '2026-11-29 07:50:00', '2026-10-01 08:00:00'),
('10000000-0000-4000-8000-000000000007', 'reza@gmail.com', '$2b$10$.4d2fomSKD9QK217.J9lguM78aEKSBOceC7n/zzhtR1qeEsp4GFy6', 'dokter', TRUE, '2026-11-28 08:55:00', '2026-10-01 08:00:00');

UPDATE `users` SET `last_login_at` = '2026-11-29 07:30:00' WHERE `id_user` = '10000000-0000-4000-8000-000000000003';
UPDATE `users` SET `last_login_at` = '2026-11-29 07:45:00' WHERE `id_user` = '10000000-0000-4000-8000-000000000002';
UPDATE `users` SET `last_login_at` = '2026-11-29 07:40:00' WHERE `id_user` = '10000000-0000-4000-8000-000000000004';
UPDATE `users` SET `last_login_at` = '2026-11-29 07:55:00' WHERE `id_user` = '10000000-0000-4000-8000-000000000001';

-- ------------------------------------------------------------
-- password_resets: OTP lupa kata sandi (sudah kedaluwarsa, berlaku 5 menit)
-- ------------------------------------------------------------
INSERT IGNORE INTO `password_resets`
  (`id`, `email`, `token`, `expires_at`, `created_at`)
VALUES
(1, 'yuli@gmail.com', '$2b$10$.4d2fomSKD9QK217.J9lguM78aEKSBOceC7n/zzhtR1qeEsp4GFy6', '2026-11-10 14:05:00', '2026-11-10 14:00:00'),
(2, 'siti@gmail.com', '$2b$10$.4d2fomSKD9QK217.J9lguM78aEKSBOceC7n/zzhtR1qeEsp4GFy6', '2026-11-21 09:35:00', '2026-11-21 09:30:00');

-- ------------------------------------------------------------
-- user_sessions: sesi login aktif (token disimpan sebagai hash SHA-256)
-- ------------------------------------------------------------
INSERT IGNORE INTO `user_sessions`
  (`id`, `id_user`, `session_token`, `device_info`, `last_active_at`, `created_at`)
VALUES
('a0000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000003', 'f748f9009cc2bd8c39dfb5385c26f0bc052fa919e802f0401f5ac4017061ee13', 'Chrome 131 di Windows 11', '2026-11-29 08:10:00', '2026-11-29 07:30:00'),
('a0000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002', 'a3e41094031b0d2b1ab84fd2734f05dd39783dec263324dc206643bb017444ce', 'Microsoft Edge 131 di Windows 11', '2026-11-29 08:12:00', '2026-11-29 07:45:00'),
('a0000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001', 'db76490172a38ae573099d9410497be791e0870297f0cfa361b3f00e1c0bb8ea', 'Safari di iPhone (iOS 18)', '2026-11-29 08:05:00', '2026-11-29 07:55:00'),
('a0000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000006', 'ffe3e286f04960e3b8f8a1e23649cff10078459443d20e653179a98529bc5654', 'Chrome di Android 14', '2026-11-29 08:08:00', '2026-11-29 07:50:00');

-- ------------------------------------------------------------
-- Karyawan tambahan (2 dokter beserta akun, 1 perawat tanpa akun, 1 perawat nonaktif)
-- ------------------------------------------------------------
INSERT IGNORE INTO `karyawan`
  (`idKaryawan`, `id_user`, `idPoli`, `NIP`, `NIK`, `namaLengkap`, `jenisKaryawan`, `noHp`, `statusAktif`, `STR`, `SIP`)
VALUES
(6, '10000000-0000-4000-8000-000000000006', 1, 'KRY-0006', '3174092408890008', 'dr. Maya Anggraini', 'Dokter Umum', '0812-9843-2215', TRUE, 'DEMO-STR-0006', 'DEMO-SIP-0006'),
(7, '10000000-0000-4000-8000-000000000007', 2, 'KRY-0007', '3174092408890009', 'drg. Reza Pratama', 'Dokter Gigi', '0812-9843-2216', TRUE, 'DEMO-STR-0007', 'DEMO-SIP-0007'),
(8, NULL, 2, 'KRY-0008', '3174092408890010', 'Dewi Lestari', 'Perawat', '0812-9843-2217', TRUE, 'DEMO-STR-0008', NULL),
(9, NULL, 1, 'KRY-0009', '3174092408890011', 'Teguh Wibowo', 'Perawat', '0812-9843-2218', FALSE, 'DEMO-STR-0009', NULL);

-- ------------------------------------------------------------
-- Katalog layanan tambahan: baris keuangan penghubung (pola sama dengan seed di atas)
-- ------------------------------------------------------------
INSERT IGNORE INTO `keuangan`
  (`idTransaksi`, `jenisTransaksi`, `kategori`, `nominal`, `asuransi`, `tglTransaksi`, `deskripsi`)
VALUES
(900005, 'Pendapatan', 'Tindakan', 40000, 'Umum', '2026-10-01', 'Katalog layanan: Tes gula darah'),
(900006, 'Pendapatan', 'Tindakan', 60000, 'Umum', '2026-10-01', 'Katalog layanan: Cek kolesterol'),
(900007, 'Pendapatan', 'Tindakan', 45000, 'Umum', '2026-10-01', 'Katalog layanan: Tes asam urat'),
(900008, 'Pendapatan', 'Tindakan', 200000, 'Umum', '2026-10-01', 'Katalog layanan: Jahit luka ringan'),
(900009, 'Pendapatan', 'Tindakan', 80000, 'Umum', '2026-10-01', 'Katalog layanan: Nebulizer'),
(900010, 'Pendapatan', 'Pemeriksaan', 50000, 'Umum', '2026-10-01', 'Katalog layanan: Surat keterangan sehat'),
(900011, 'Pendapatan', 'Tindakan', 350000, 'Umum', '2026-10-01', 'Katalog layanan: Scaling gigi'),
(900012, 'Pendapatan', 'Pemeriksaan', 90000, 'Umum', '2026-10-01', 'Katalog layanan: Pemeriksaan gigi');

-- ------------------------------------------------------------
-- layanan: 8 layanan baru (2 punya event diskon: 1 berjalan, 1 sudah berakhir)
-- ------------------------------------------------------------
INSERT IGNORE INTO `layanan`
  (`idLayanan`, `kodeLayanan`, `idPoli`, `idKeuangan`, `namaLayanan`, `kategori`, `tarif`, `hargaModal`, `deskripsi`, `statusAktif`, `porsiDokter`, `diskon`, `diskonAktif`, `namaEvent`, `nilaiDiskon`, `mulaiDiskon`, `selesaiDiskon`)
VALUES
(2, 'LYN-002', 1, 900005, 'Tes gula darah', 'Tindakan', 40000, 8000, 'Pemeriksaan gula darah sewaktu atau puasa dengan glukometer', TRUE, 0, 0, FALSE, NULL, 0, NULL, NULL),
(3, 'LYN-003', 1, 900006, 'Cek kolesterol', 'Tindakan', 60000, 15000, 'Pemeriksaan kolesterol total dengan alat point-of-care', TRUE, 0, 0, FALSE, NULL, 0, NULL, NULL),
(4, 'LYN-004', 1, 900007, 'Tes asam urat', 'Tindakan', 45000, 10000, 'Pemeriksaan kadar asam urat darah', TRUE, 0, 0, FALSE, NULL, 0, NULL, NULL),
(5, 'LYN-005', 1, 900008, 'Jahit luka ringan', 'Tindakan', 200000, 45000, 'Penjahitan luka ringan dengan anestesi lokal', TRUE, 0, 0, FALSE, 'Promo Oktober', 10, '2026-10-01', '2026-10-31'),
(6, 'LYN-006', 1, 900009, 'Nebulizer', 'Tindakan', 80000, 20000, 'Terapi uap untuk sesak napas dan batuk berdahak', TRUE, 0, 0, FALSE, NULL, 0, NULL, NULL),
(7, 'LYN-007', 1, 900010, 'Surat keterangan sehat', 'Pemeriksaan', 50000, 2000, 'Penerbitan surat keterangan sehat setelah pemeriksaan', TRUE, 0, 0, FALSE, NULL, 0, NULL, NULL),
(104, 'LYN-104', 2, 900011, 'Scaling gigi', 'Tindakan', 350000, 60000, 'Pembersihan karang gigi dan polishing', TRUE, 0, 15, TRUE, 'Promo Akhir Tahun', 15, '2026-11-25', '2027-01-05'),
(105, 'LYN-105', 2, 900012, 'Pemeriksaan gigi', 'Pemeriksaan', 90000, 5000, 'Pemeriksaan gigi dan mulut oleh dokter gigi', TRUE, 0, 0, FALSE, NULL, 0, NULL, NULL);

-- Melengkapi harga modal dan deskripsi pada 4 layanan dari seed awal
UPDATE `layanan` SET `hargaModal` = 15000, `deskripsi` = 'Pemeriksaan fisik dan konsultasi dokter umum' WHERE `idLayanan` = 1;
UPDATE `layanan` SET `hargaModal` = 45000, `deskripsi` = 'Penambalan gigi berlubang dengan bahan komposit' WHERE `idLayanan` = 101;
UPDATE `layanan` SET `hargaModal` = 30000, `deskripsi` = 'Pencabutan gigi dengan anestesi lokal' WHERE `idLayanan` = 102;
UPDATE `layanan` SET `hargaModal` = 5000, `deskripsi` = 'Konsultasi gizi dan pengaturan pola makan' WHERE `idLayanan` = 103;

-- ------------------------------------------------------------
-- tarif_jasa: persentase jasa dokter/perawat per layanan (Tambal gigi punya riwayat perubahan)
-- ------------------------------------------------------------
INSERT IGNORE INTO `tarif_jasa`
  (`idLayanan`, `jabatan`, `persentase`, `berlakuMulai`, `dibuatOleh`, `created_at`, `updated_at`)
VALUES
(1, 'dokter', 40, '2026-10-01', '10000000-0000-4000-8000-000000000003', '2026-09-30 10:00:00', '2026-09-30 10:00:00'),
(1, 'perawat', 10, '2026-10-01', '10000000-0000-4000-8000-000000000003', '2026-09-30 10:00:00', '2026-09-30 10:00:00'),
(2, 'dokter', 10, '2026-10-01', '10000000-0000-4000-8000-000000000003', '2026-09-30 10:00:00', '2026-09-30 10:00:00'),
(2, 'perawat', 30, '2026-10-01', '10000000-0000-4000-8000-000000000003', '2026-09-30 10:00:00', '2026-09-30 10:00:00'),
(3, 'dokter', 10, '2026-10-01', '10000000-0000-4000-8000-000000000003', '2026-09-30 10:00:00', '2026-09-30 10:00:00'),
(3, 'perawat', 30, '2026-10-01', '10000000-0000-4000-8000-000000000003', '2026-09-30 10:00:00', '2026-09-30 10:00:00'),
(4, 'dokter', 10, '2026-10-01', '10000000-0000-4000-8000-000000000003', '2026-09-30 10:00:00', '2026-09-30 10:00:00'),
(4, 'perawat', 30, '2026-10-01', '10000000-0000-4000-8000-000000000003', '2026-09-30 10:00:00', '2026-09-30 10:00:00'),
(5, 'dokter', 50, '2026-10-01', '10000000-0000-4000-8000-000000000003', '2026-09-30 10:00:00', '2026-09-30 10:00:00'),
(5, 'perawat', 15, '2026-10-01', '10000000-0000-4000-8000-000000000003', '2026-09-30 10:00:00', '2026-09-30 10:00:00'),
(6, 'dokter', 20, '2026-10-01', '10000000-0000-4000-8000-000000000003', '2026-09-30 10:00:00', '2026-09-30 10:00:00'),
(6, 'perawat', 25, '2026-10-01', '10000000-0000-4000-8000-000000000003', '2026-09-30 10:00:00', '2026-09-30 10:00:00'),
(7, 'dokter', 60, '2026-10-01', '10000000-0000-4000-8000-000000000003', '2026-09-30 10:00:00', '2026-09-30 10:00:00'),
(7, 'perawat', 5, '2026-10-01', '10000000-0000-4000-8000-000000000003', '2026-09-30 10:00:00', '2026-09-30 10:00:00'),
(101, 'dokter', 40, '2026-10-01', '10000000-0000-4000-8000-000000000003', '2026-09-30 10:00:00', '2026-09-30 10:00:00'),
(101, 'dokter', 45, '2026-11-01', '10000000-0000-4000-8000-000000000003', '2026-10-30 15:00:00', '2026-10-30 15:00:00'),
(101, 'perawat', 15, '2026-10-01', '10000000-0000-4000-8000-000000000003', '2026-09-30 10:00:00', '2026-09-30 10:00:00'),
(102, 'dokter', 45, '2026-10-01', '10000000-0000-4000-8000-000000000003', '2026-09-30 10:00:00', '2026-09-30 10:00:00'),
(102, 'perawat', 15, '2026-10-01', '10000000-0000-4000-8000-000000000003', '2026-09-30 10:00:00', '2026-09-30 10:00:00'),
(103, 'dokter', 50, '2026-10-01', '10000000-0000-4000-8000-000000000003', '2026-09-30 10:00:00', '2026-09-30 10:00:00'),
(103, 'perawat', 10, '2026-10-01', '10000000-0000-4000-8000-000000000003', '2026-09-30 10:00:00', '2026-09-30 10:00:00'),
(104, 'dokter', 35, '2026-10-01', '10000000-0000-4000-8000-000000000003', '2026-09-30 10:00:00', '2026-09-30 10:00:00'),
(104, 'perawat', 20, '2026-10-01', '10000000-0000-4000-8000-000000000003', '2026-09-30 10:00:00', '2026-09-30 10:00:00'),
(105, 'dokter', 40, '2026-10-01', '10000000-0000-4000-8000-000000000003', '2026-09-30 10:00:00', '2026-09-30 10:00:00'),
(105, 'perawat', 10, '2026-10-01', '10000000-0000-4000-8000-000000000003', '2026-09-30 10:00:00', '2026-09-30 10:00:00');

-- ------------------------------------------------------------
-- pasien: 16 pasien (Umum, BPJS, dan Asuransi Swasta)
-- ------------------------------------------------------------
INSERT IGNORE INTO `pasien`
  (`idPasien`, `namaLengkap`, `NoRM`, `NIK`, `jenisKelamin`, `tempatLahir`, `tanggalLahir`, `golonganDarah`, `statusPernikahan`, `agama`, `pekerjaan`, `noHp`, `email`, `alamat`, `alamatDomisili`, `kecamatan`, `kotaKabupaten`, `provinsi`, `jenisPenjamin`, `noBpjs`, `fktpAsal`, `created_at`, `updated_at`)
VALUES
(1, 'Ahmad Fauzi', 'RM-000001', '3578991403859001', 'L', 'Surabaya', '1985-03-14', 'O+', 'Menikah', 'Islam', 'Wiraswasta', '0812-3300-1101', 'ahmad.fauzi@example.com', 'Jl. Ketintang Baru II No. 21', NULL, 'Gayungan', 'Surabaya', 'Jawa Timur', 'Umum', NULL, NULL, '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
(2, 'Dewi Kartika Sari', 'RM-000002', '3578996207929002', 'P', 'Sidoarjo', '1992-07-22', 'A+', 'Menikah', 'Islam', 'Guru', '0813-3300-1102', 'dewi.kartika.sari@example.com', 'Jl. Jemursari Selatan No. 8', NULL, 'Wonocolo', 'Surabaya', 'Jawa Timur', 'BPJS Kesehatan (JKN)', '0001300000002', 'Puskesmas Jagir', '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
(3, 'Rudi Hermawan', 'RM-000003', '3578990511789003', 'L', 'Gresik', '1978-11-05', 'B+', 'Menikah', 'Islam', 'Karyawan Swasta', '0815-3300-1103', 'rudi.hermawan@example.com', 'Jl. Menganti Raya No. 45', NULL, 'Wiyung', 'Surabaya', 'Jawa Timur', 'Asuransi Swasta', NULL, NULL, '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
(4, 'Putri Ayu Lestari', 'RM-000004', '3578997001019004', 'P', 'Surabaya', '2001-01-30', 'AB+', 'Belum Menikah', 'Islam', 'Mahasiswa', '0857-3300-1104', 'putri.ayu.lestari@example.com', 'Jl. Raya Dukuh Kupang No. 17', NULL, 'Dukuh Pakis', 'Surabaya', 'Jawa Timur', 'Umum', NULL, NULL, '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
(5, 'Bambang Sutrisno', 'RM-000005', '3578990909659005', 'L', 'Mojokerto', '1965-09-09', 'O-', 'Menikah', 'Islam', 'Pensiunan PNS', '0811-3300-1105', 'bambang.sutrisno@example.com', 'Jl. Gayungsari Barat No. 3', NULL, 'Gayungan', 'Surabaya', 'Jawa Timur', 'BPJS Kesehatan (JKN)', '0001300000005', 'Puskesmas Gayungan', '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
(6, 'Siti Nurhaliza', 'RM-000006', '3578995804989006', 'P', 'Surabaya', '1998-04-18', 'A-', 'Belum Menikah', 'Islam', 'Pegawai Bank', '0821-3300-1106', 'siti.nurhaliza@example.com', 'Jl. Pandegiling No. 60', NULL, 'Tegalsari', 'Surabaya', 'Jawa Timur', 'Umum', NULL, NULL, '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
(7, 'Yohanes Prasetyo', 'RM-000007', '3578990212909007', 'L', 'Malang', '1990-12-02', 'B-', 'Menikah', 'Kristen', 'Arsitek', '0878-3300-1107', 'yohanes.prasetyo@example.com', 'Jl. Rungkut Asri Timur No. 9', NULL, 'Rungkut', 'Surabaya', 'Jawa Timur', 'Umum', NULL, NULL, '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
(8, 'Ni Made Ayu Ratna', 'RM-000008', '3578996506879008', 'P', 'Denpasar', '1987-06-25', 'O+', 'Menikah', 'Hindu', 'Pedagang', '0819-3300-1108', 'ni.made.ayu.ratna@example.com', 'Jl. Raya Medokan Sawah No. 33', NULL, 'Rungkut', 'Surabaya', 'Jawa Timur', 'BPJS Kesehatan (JKN)', '0001300000008', 'Puskesmas Medokan Ayu', '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
(9, 'Muhammad Rizky Ramadhan', 'RM-000009', '3578991108069009', 'L', 'Surabaya', '2006-08-11', 'O+', 'Belum Menikah', 'Islam', 'Mahasiswa', '0856-3300-1109', 'rizky.ramadhan@example.com', 'Jl. Raya Menur No. 5', 'Kos Jl. Ketintang Madya No. 12, Surabaya', 'Gubeng', 'Surabaya', 'Jawa Timur', 'Umum', NULL, NULL, '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
(10, 'Linda Wijaya', 'RM-000010', '3578996702809010', 'P', 'Surabaya', '1980-02-27', 'A+', 'Menikah', 'Buddha', 'Pemilik Toko', '0812-3300-1110', 'linda.wijaya@example.com', 'Jl. Kembang Jepun No. 71', NULL, 'Pabean Cantian', 'Surabaya', 'Jawa Timur', 'Asuransi Swasta', NULL, NULL, '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
(11, 'Slamet Riyadi', 'RM-000011', '3578991605729011', 'L', 'Lamongan', '1972-05-16', 'B+', 'Menikah', 'Islam', 'Sopir', '0813-3300-1111', 'slamet.riyadi@example.com', 'Jl. Karang Pilang Tengah No. 14', NULL, 'Karangpilang', 'Surabaya', 'Jawa Timur', 'BPJS Kesehatan (JKN)', '0001300000011', 'Puskesmas Karang Pilang', '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
(12, 'Anisa Rahmawati', 'RM-000012', '3578994310959012', 'P', 'Surabaya', '1995-10-03', 'O+', 'Menikah', 'Islam', 'Staf Administrasi', '0822-3300-1112', 'anisa.rahmawati@example.com', 'Jl. Wiyung Indah No. 6', NULL, 'Wiyung', 'Surabaya', 'Jawa Timur', 'BPJS Kesehatan (JKN)', '0001300000012', 'Puskesmas Wiyung', '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
(13, 'Hendra Gunawan', 'RM-000013', '3578991901889013', 'L', 'Surabaya', '1988-01-19', 'AB-', 'Menikah', 'Katolik', 'Wiraswasta', '0852-3300-1113', 'hendra.gunawan@example.com', 'Jl. Darmo Permai Selatan No. 27', NULL, 'Sukomanunggal', 'Surabaya', 'Jawa Timur', 'Umum', NULL, NULL, '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
(14, 'Nurul Hidayah', 'RM-000014', '3578994803039014', 'P', 'Pasuruan', '2003-03-08', 'A+', 'Belum Menikah', 'Islam', 'Mahasiswa', '0858-3300-1114', 'nurul.hidayah@example.com', 'Jl. Raya Bangil No. 58', 'Kos Jl. Jemursari Utara No. 2, Surabaya', 'Bangil', 'Pasuruan', 'Jawa Timur', 'Umum', NULL, NULL, '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
(15, 'Agus Salim', 'RM-000015', '3578993107699015', 'L', 'Bangkalan', '1969-07-31', 'O+', 'Menikah', 'Islam', 'Buruh', '0813-3300-1115', 'agus.salim@example.com', 'Jl. Kenjeran No. 210', NULL, 'Bulak', 'Surabaya', 'Jawa Timur', 'BPJS Kesehatan (JKN)', '0001300000015', 'Puskesmas Kenjeran', '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
(16, 'Retno Wulandari', 'RM-000016', '3578995212839016', 'P', 'Surabaya', '1983-12-12', 'B+', 'Menikah', 'Islam', 'Dosen', '0812-3300-1116', 'retno.wulandari@example.com', 'Jl. Bendul Merisi Selatan No. 19', NULL, 'Wonocolo', 'Surabaya', 'Jawa Timur', 'Umum', NULL, NULL, '2026-10-01 09:00:00', '2026-10-01 09:00:00');

-- ------------------------------------------------------------
-- keuangan: pemasukan tiap kunjungan selesai (sisa biaya setelah jasa) + pengeluaran operasional
-- ------------------------------------------------------------
INSERT IGNORE INTO `keuangan`
  (`idTransaksi`, `jenisTransaksi`, `kategori`, `nominal`, `tglTransaksi`, `asuransi`, `deskripsi`, `created_at`, `updated_at`)
VALUES
(1001, 'Pendapatan', 'Tindakan', 74000, '2026-10-05', 'Umum', 'Pemasukan klinik kunjungan KJ-20261005-001', '2026-10-05 09:15:00', '2026-10-05 09:15:00'),
(1002, 'Pendapatan', 'Tindakan', 113000, '2026-10-05', 'BPJS Kesehatan (JKN)', 'Pemasukan klinik kunjungan KJ-20261005-002', '2026-10-05 10:00:00', '2026-10-05 10:00:00'),
(1003, 'Pendapatan', 'Tindakan', 157500, '2026-10-07', 'Umum', 'Pemasukan klinik kunjungan KJ-20261007-001', '2026-10-07 10:45:00', '2026-10-07 10:45:00'),
(1004, 'Pendapatan', 'Pemeriksaan', 50000, '2026-10-09', 'BPJS Kesehatan (JKN)', 'Pemasukan klinik kunjungan KJ-20261009-001', '2026-10-09 09:30:00', '2026-10-09 09:30:00'),
(1005, 'Pendapatan', 'Tindakan', 120000, '2026-10-12', 'Umum', 'Pemasukan klinik kunjungan KJ-20261012-001', '2026-10-12 14:15:00', '2026-10-12 14:15:00'),
(1006, 'Pendapatan', 'Tindakan', 113000, '2026-10-14', 'Umum', 'Pemasukan klinik kunjungan KJ-20261014-001', '2026-10-14 09:45:00', '2026-10-14 09:45:00'),
(1007, 'Pendapatan', 'Tindakan', 94000, '2026-10-16', 'BPJS Kesehatan (JKN)', 'Pemasukan klinik kunjungan KJ-20261016-001', '2026-10-16 11:15:00', '2026-10-16 11:15:00'),
(1008, 'Pendapatan', 'Tindakan', 157500, '2026-10-19', 'Asuransi Swasta', 'Pemasukan klinik kunjungan KJ-20261019-001', '2026-10-19 10:15:00', '2026-10-19 10:15:00'),
(1010, 'Pendapatan', 'Pemeriksaan', 80000, '2026-10-23', 'Umum', 'Pemasukan klinik kunjungan KJ-20261023-001', '2026-10-23 09:00:00', '2026-10-23 09:00:00'),
(1011, 'Pendapatan', 'Tindakan', 157500, '2026-10-26', 'Asuransi Swasta', 'Pemasukan klinik kunjungan KJ-20261026-001', '2026-10-26 14:45:00', '2026-10-26 14:45:00'),
(1012, 'Pendapatan', 'Pemeriksaan', 50000, '2026-10-28', 'BPJS Kesehatan (JKN)', 'Pemasukan klinik kunjungan KJ-20261028-001', '2026-10-28 10:30:00', '2026-10-28 10:30:00'),
(1013, 'Pendapatan', 'Tindakan', 76000, '2026-11-02', 'Umum', 'Pemasukan klinik kunjungan KJ-20261102-001', '2026-11-02 09:15:00', '2026-11-02 09:15:00'),
(1014, 'Pendapatan', 'Tindakan', 64000, '2026-11-03', 'BPJS Kesehatan (JKN)', 'Pemasukan klinik kunjungan KJ-20261103-001', '2026-11-03 09:55:00', '2026-11-03 09:55:00'),
(1015, 'Pendapatan', 'Tindakan', 202500, '2026-11-05', 'Umum', 'Pemasukan klinik kunjungan KJ-20261105-001', '2026-11-05 11:00:00', '2026-11-05 11:00:00'),
(1016, 'Pendapatan', 'Tindakan', 67000, '2026-11-06', 'BPJS Kesehatan (JKN)', 'Pemasukan klinik kunjungan KJ-20261106-001', '2026-11-06 13:45:00', '2026-11-06 13:45:00'),
(1017, 'Pendapatan', 'Tindakan', 64000, '2026-11-09', 'Umum', 'Pemasukan klinik kunjungan KJ-20261109-001', '2026-11-09 09:35:00', '2026-11-09 09:35:00'),
(1018, 'Pendapatan', 'Tindakan', 145000, '2026-11-10', 'Umum', 'Pemasukan klinik kunjungan KJ-20261110-001', '2026-11-10 12:15:00', '2026-11-10 12:15:00'),
(1019, 'Pendapatan', 'Tindakan', 84000, '2026-11-12', 'Umum', 'Pemasukan klinik kunjungan KJ-20261112-001', '2026-11-12 10:15:00', '2026-11-12 10:15:00'),
(1020, 'Pendapatan', 'Tindakan', 76000, '2026-11-16', 'BPJS Kesehatan (JKN)', 'Pemasukan klinik kunjungan KJ-20261116-001', '2026-11-16 10:45:00', '2026-11-16 10:45:00'),
(1022, 'Pendapatan', 'Tindakan', 120000, '2026-11-18', 'Umum', 'Pemasukan klinik kunjungan KJ-20261118-001', '2026-11-18 15:45:00', '2026-11-18 15:45:00'),
(1023, 'Pendapatan', 'Pemeriksaan', 40000, '2026-11-20', 'BPJS Kesehatan (JKN)', 'Pemasukan klinik kunjungan KJ-20261120-001', '2026-11-20 09:25:00', '2026-11-20 09:25:00'),
(1024, 'Pendapatan', 'Pemeriksaan', 68000, '2026-11-23', 'BPJS Kesehatan (JKN)', 'Pemasukan klinik kunjungan KJ-20261123-001', '2026-11-23 10:05:00', '2026-11-23 10:05:00'),
(1025, 'Pendapatan', 'Tindakan', 178875, '2026-11-25', 'Umum', 'Pemasukan klinik kunjungan KJ-20261125-001', '2026-11-25 10:45:00', '2026-11-25 10:45:00'),
(1026, 'Pendapatan', 'Tindakan', 76000, '2026-11-26', 'Asuransi Swasta', 'Pemasukan klinik kunjungan KJ-20261126-001', '2026-11-26 12:00:00', '2026-11-26 12:00:00'),
(1027, 'Pendapatan', 'Pemeriksaan', 40000, '2026-11-27', 'Umum', 'Pemasukan klinik kunjungan KJ-20261127-001', '2026-11-27 09:40:00', '2026-11-27 09:40:00'),
(1028, 'Pendapatan', 'Tindakan', 145000, '2026-11-28', 'Umum', 'Pemasukan klinik kunjungan KJ-20261128-001', '2026-11-28 10:15:00', '2026-11-28 10:15:00'),
(2001, 'Pengeluaran', 'Gaji Karyawan', 1800000, '2026-10-30', NULL, 'Gaji karyawan bulan Oktober 2026', '2026-10-30 16:00:00', '2026-10-30 16:00:00'),
(2002, 'Pengeluaran', 'Gaji Karyawan', 1800000, '2026-11-28', NULL, 'Gaji karyawan bulan November 2026', '2026-11-28 16:00:00', '2026-11-28 16:00:00'),
(2003, 'Pengeluaran', 'Pembelian Obat', 420000, '2026-10-08', NULL, 'Pembelian stok obat dan bahan habis pakai ke apotek rekanan', '2026-10-08 16:00:00', '2026-10-08 16:00:00'),
(2004, 'Pengeluaran', 'Pembelian Obat', 380000, '2026-11-06', NULL, 'Pembelian stok obat dan bahan habis pakai ke apotek rekanan', '2026-11-06 16:00:00', '2026-11-06 16:00:00'),
(2005, 'Pengeluaran', 'Operasional', 240000, '2026-10-10', NULL, 'Listrik, air, dan internet bulan Oktober 2026', '2026-10-10 16:00:00', '2026-10-10 16:00:00'),
(2006, 'Pengeluaran', 'Operasional', 250000, '2026-11-10', NULL, 'Listrik, air, dan internet bulan November 2026', '2026-11-10 16:00:00', '2026-11-10 16:00:00'),
(2007, 'Pengeluaran', 'Pembelian Alat Medis', 600000, '2026-10-19', NULL, 'Pembelian autoclave 18 liter untuk Poli Gigi', '2026-10-19 16:00:00', '2026-10-19 16:00:00'),
(2101, 'Pengeluaran', 'Reimburse', 150000, '2026-10-17', NULL, 'Reimburse transportasi seminar - dr. Farhan Maulana', '2026-10-17 16:00:00', '2026-10-17 16:00:00'),
(2102, 'Pengeluaran', 'Reimburse', 185000, '2026-10-24', NULL, 'Reimburse perlengkapan medis - Siti Aminah', '2026-10-24 16:00:00', '2026-10-24 16:00:00'),
(2103, 'Pengeluaran', 'Reimburse', 750000, '2026-11-06', NULL, 'Reimburse pelatihan - drg. Reza Pratama', '2026-11-06 16:00:00', '2026-11-06 16:00:00');

-- ------------------------------------------------------------
-- kunjungan: 31 kunjungan (26 selesai, 2 batal, 3 menunggu pada 29 Nov 2026)
-- ------------------------------------------------------------
INSERT IGNORE INTO `kunjungan`
  (`idKunjungan`, `kodeKunjungan`, `idPoli`, `idLayanan`, `tglKunjungan`, `jamKunjungan`, `idPasien`, `idDokter`, `idPerawat`, `status`, `created_at`, `updated_at`)
VALUES
(1, 'KJ-20261005-001', 1, 1, '2026-10-05', '08:30:00', 1, 1, 9, 'selesai', '2026-10-05 08:10:00', '2026-10-05 09:15:00'),
(2, 'KJ-20261005-002', 1, 1, '2026-10-05', '09:15:00', 5, 1, 9, 'selesai', '2026-10-05 08:55:00', '2026-10-05 10:00:00'),
(3, 'KJ-20261007-001', 2, 105, '2026-10-07', '10:00:00', 4, 7, 5, 'selesai', '2026-10-07 09:40:00', '2026-10-07 10:45:00'),
(4, 'KJ-20261009-001', 1, 1, '2026-10-09', '08:45:00', 2, 6, 9, 'selesai', '2026-10-09 08:25:00', '2026-10-09 09:30:00'),
(5, 'KJ-20261012-001', 2, 102, '2026-10-12', '13:30:00', 9, 7, 8, 'selesai', '2026-10-12 13:10:00', '2026-10-12 14:15:00'),
(6, 'KJ-20261014-001', 1, 1, '2026-10-14', '09:00:00', 7, 1, 4, 'selesai', '2026-10-14 08:40:00', '2026-10-14 09:45:00'),
(7, 'KJ-20261016-001', 1, 1, '2026-10-16', '10:30:00', 11, 6, 4, 'selesai', '2026-10-16 10:10:00', '2026-10-16 11:15:00'),
(8, 'KJ-20261019-001', 2, 104, '2026-10-19', '09:30:00', 10, 7, 5, 'selesai', '2026-10-19 09:10:00', '2026-10-19 10:15:00'),
(9, 'KJ-20261021-001', 1, NULL, '2026-10-21', '11:00:00', 13, 1, 4, 'batal', '2026-10-21 10:40:00', '2026-10-21 10:40:00'),
(10, 'KJ-20261023-001', 1, 1, '2026-10-23', '08:15:00', 14, 6, 4, 'selesai', '2026-10-23 07:55:00', '2026-10-23 09:00:00'),
(11, 'KJ-20261026-001', 2, 105, '2026-10-26', '14:00:00', 3, 2, 8, 'selesai', '2026-10-26 13:40:00', '2026-10-26 14:45:00'),
(12, 'KJ-20261028-001', 1, 1, '2026-10-28', '09:45:00', 12, 1, 4, 'selesai', '2026-10-28 09:25:00', '2026-10-28 10:30:00'),
(13, 'KJ-20261102-001', 1, 1, '2026-11-02', '08:30:00', 16, 6, 4, 'selesai', '2026-11-02 08:10:00', '2026-11-02 09:15:00'),
(14, 'KJ-20261103-001', 1, 1, '2026-11-03', '09:10:00', 8, 1, 4, 'selesai', '2026-11-03 08:50:00', '2026-11-03 09:55:00'),
(15, 'KJ-20261105-001', 2, 105, '2026-11-05', '10:15:00', 6, 7, 8, 'selesai', '2026-11-05 09:55:00', '2026-11-05 11:00:00'),
(16, 'KJ-20261106-001', 1, 1, '2026-11-06', '13:00:00', 15, 6, 4, 'selesai', '2026-11-06 12:40:00', '2026-11-06 13:45:00'),
(17, 'KJ-20261109-001', 1, 1, '2026-11-09', '08:50:00', 1, 1, 4, 'selesai', '2026-11-09 08:30:00', '2026-11-09 09:35:00'),
(18, 'KJ-20261110-001', 2, 105, '2026-11-10', '11:30:00', 4, 7, 5, 'selesai', '2026-11-10 11:10:00', '2026-11-10 12:15:00'),
(19, 'KJ-20261112-001', 1, 1, '2026-11-12', '09:30:00', 9, 6, 4, 'selesai', '2026-11-12 09:10:00', '2026-11-12 10:15:00'),
(20, 'KJ-20261116-001', 1, 1, '2026-11-16', '10:00:00', 5, 1, 4, 'selesai', '2026-11-16 09:40:00', '2026-11-16 10:45:00'),
(21, 'KJ-20261117-001', 2, NULL, '2026-11-17', '14:30:00', 15, 7, 8, 'batal', '2026-11-17 14:10:00', '2026-11-17 14:10:00'),
(22, 'KJ-20261118-001', 2, 102, '2026-11-18', '15:00:00', 13, 2, 5, 'selesai', '2026-11-18 14:40:00', '2026-11-18 15:45:00'),
(23, 'KJ-20261120-001', 1, 1, '2026-11-20', '08:40:00', 2, 6, 4, 'selesai', '2026-11-20 08:20:00', '2026-11-20 09:25:00'),
(24, 'KJ-20261123-001', 1, 1, '2026-11-23', '09:20:00', 12, 1, NULL, 'selesai', '2026-11-23 09:00:00', '2026-11-23 10:05:00'),
(25, 'KJ-20261125-001', 2, 105, '2026-11-25', '10:00:00', 16, 7, 8, 'selesai', '2026-11-25 09:40:00', '2026-11-25 10:45:00'),
(26, 'KJ-20261126-001', 1, 1, '2026-11-26', '11:15:00', 3, 1, 4, 'selesai', '2026-11-26 10:55:00', '2026-11-26 12:00:00'),
(27, 'KJ-20261127-001', 1, 1, '2026-11-27', '08:55:00', 14, 6, 4, 'selesai', '2026-11-27 08:35:00', '2026-11-27 09:40:00'),
(28, 'KJ-20261128-001', 2, 105, '2026-11-28', '09:30:00', 7, 7, 5, 'selesai', '2026-11-28 09:10:00', '2026-11-28 10:15:00'),
(29, 'KJ-20261129-001', 1, NULL, '2026-11-29', '08:00:00', 8, 1, 4, 'menunggu', '2026-11-29 07:40:00', '2026-11-29 07:40:00'),
(30, 'KJ-20261129-002', 1, NULL, '2026-11-29', '08:30:00', 11, 6, 4, 'menunggu', '2026-11-29 08:10:00', '2026-11-29 08:10:00'),
(31, 'KJ-20261129-003', 2, NULL, '2026-11-29', '09:00:00', 9, 7, 5, 'menunggu', '2026-11-29 08:40:00', '2026-11-29 08:40:00');

-- ------------------------------------------------------------
-- kunjungan_layanan: tindakan per kunjungan
-- ------------------------------------------------------------
INSERT IGNORE INTO `kunjungan_layanan`
  (`idKunjunganLayanan`, `idKunjungan`, `idLayanan`, `created_at`)
VALUES
(1, 1, 1, '2026-10-05 08:45:00'),
(2, 1, 2, '2026-10-05 08:45:00'),
(3, 2, 1, '2026-10-05 09:30:00'),
(4, 2, 3, '2026-10-05 09:30:00'),
(5, 2, 4, '2026-10-05 09:30:00'),
(6, 3, 105, '2026-10-07 10:15:00'),
(7, 3, 101, '2026-10-07 10:15:00'),
(8, 4, 1, '2026-10-09 09:00:00'),
(9, 5, 102, '2026-10-12 13:45:00'),
(10, 6, 1, '2026-10-14 09:15:00'),
(11, 6, 5, '2026-10-14 09:15:00'),
(12, 7, 1, '2026-10-16 10:45:00'),
(13, 7, 6, '2026-10-16 10:45:00'),
(14, 8, 104, '2026-10-19 09:45:00'),
(15, 10, 1, '2026-10-23 08:30:00'),
(16, 10, 103, '2026-10-23 08:30:00'),
(17, 11, 105, '2026-10-26 14:15:00'),
(18, 11, 101, '2026-10-26 14:15:00'),
(19, 12, 1, '2026-10-28 10:00:00'),
(20, 13, 1, '2026-11-02 08:45:00'),
(21, 13, 3, '2026-11-02 08:45:00'),
(22, 14, 1, '2026-11-03 09:25:00'),
(23, 14, 2, '2026-11-03 09:25:00'),
(24, 15, 105, '2026-11-05 10:30:00'),
(25, 15, 104, '2026-11-05 10:30:00'),
(26, 16, 1, '2026-11-06 13:15:00'),
(27, 16, 4, '2026-11-06 13:15:00'),
(28, 17, 1, '2026-11-09 09:05:00'),
(29, 17, 2, '2026-11-09 09:05:00'),
(30, 18, 105, '2026-11-10 11:45:00'),
(31, 18, 101, '2026-11-10 11:45:00'),
(32, 19, 1, '2026-11-12 09:45:00'),
(33, 19, 6, '2026-11-12 09:45:00'),
(34, 20, 1, '2026-11-16 10:15:00'),
(35, 20, 3, '2026-11-16 10:15:00'),
(36, 22, 102, '2026-11-18 15:15:00'),
(37, 23, 1, '2026-11-20 08:55:00'),
(38, 24, 1, '2026-11-23 09:35:00'),
(39, 24, 7, '2026-11-23 09:35:00'),
(40, 25, 105, '2026-11-25 10:15:00'),
(41, 25, 104, '2026-11-25 10:15:00'),
(42, 26, 1, '2026-11-26 11:30:00'),
(43, 26, 3, '2026-11-26 11:30:00'),
(44, 27, 1, '2026-11-27 09:10:00'),
(45, 28, 105, '2026-11-28 09:45:00'),
(46, 28, 101, '2026-11-28 09:45:00'),
(47, 29, 1, '2026-11-29 08:15:00');

-- ------------------------------------------------------------
-- rekam_medis: pemeriksaan + diagnosa (kunjungan 29 baru diisi perawat, diagnosa belum ada)
-- ------------------------------------------------------------
INSERT IGNORE INTO `rekam_medis`
  (`idRekamMedis`, `idKunjungan`, `idDokter`, `idPerawat`, `tekananDarah`, `suhu`, `nadi`, `lajuNapas`, `beratBadan`, `tinggiBadan`, `keluhan`, `diagnosa`, `catatanDokter`, `resepObat`, `idPemasukan`, `created_at`, `updated_at`)
VALUES
(1, 1, 1, 9, '138/88', 36.7, 84, 20, 82.7, 170.0, 'Sering haus, sering buang air kecil, dan mudah lelah sejak 2 minggu terakhir. Gula darah sewaktu 262 mg/dL.', 'Diabetes melitus tipe 2 (E11)', 'Edukasi diet rendah gula dan aktivitas fisik rutin. Kontrol ulang 1 bulan.', 'Metformin 500 mg 2x1 sesudah makan (30 tab)', 1001, '2026-10-05 08:40:00', '2026-10-05 09:05:00'),
(2, 2, 1, 9, '152/94', 36.5, 78, 20, 74.0, 165.0, 'Pusing dan tengkuk terasa berat. Kolesterol total 248 mg/dL, asam urat 6,8 mg/dL.', 'Hipertensi derajat 1 disertai dislipidemia (I10, E78.5)', 'Kurangi garam dan makanan berlemak. Kontrol tekanan darah rutin.', 'Amlodipin 5 mg 1x1 pagi (30 tab); Simvastatin 10 mg 1x1 malam (30 tab)', 1002, '2026-10-05 09:25:00', '2026-10-05 09:50:00'),
(3, 3, 7, 5, '110/70', NULL, 76, NULL, NULL, NULL, 'Gigi geraham kiri bawah berlubang dan ngilu saat minum dingin.', 'Karies dentin gigi 36 (K02.1)', 'Penambalan komposit gigi 36. Sikat gigi 2x sehari dan kontrol 6 bulan.', NULL, 1003, '2026-10-07 10:10:00', '2026-10-07 10:35:00'),
(4, 4, 6, 9, '116/76', 37.8, 92, 22, 58.6, 158.0, 'Batuk pilek dan nyeri tenggorokan 3 hari, demam ringan.', 'ISPA (J06.9)', 'Istirahat cukup dan banyak minum air putih.', 'Paracetamol 500 mg 3x1 bila demam; Ambroxol 30 mg 3x1; CTM 4 mg 1x1 malam hari', 1004, '2026-10-09 08:55:00', '2026-10-09 09:20:00'),
(5, 5, 7, 8, '118/76', NULL, 80, NULL, NULL, NULL, 'Gigi geraham kanan bawah berlubang besar dan sering nyeri berdenyut.', 'Nekrosis pulpa gigi 46 (K04.1)', 'Ekstraksi gigi 46 dengan anestesi lokal tanpa komplikasi. Gigit tampon 30 menit.', 'Amoksisilin 500 mg 3x1 (15 tab); Asam mefenamat 500 mg 3x1 bila nyeri', 1005, '2026-10-12 13:40:00', '2026-10-12 14:05:00'),
(6, 6, 1, 4, '122/80', 36.6, 82, 18, 69.7, 175.0, 'Luka sobek di lengan bawah kiri akibat pecahan kaca, perdarahan sudah berhenti.', 'Vulnus laceratum regio antebrachii sinistra (S51.8)', 'Luka dibersihkan dan dijahit 4 jahitan. Kontrol dan lepas jahitan 7 hari. Disarankan vaksin tetanus bila belum pernah.', 'Amoksisilin 500 mg 3x1 (15 tab); Asam mefenamat 500 mg 3x1 bila nyeri', 1006, '2026-10-14 09:10:00', '2026-10-14 09:35:00'),
(7, 7, 6, 4, '130/84', 37.4, 98, 26, 68.0, 168.0, 'Batuk berdahak dan sesak napas ringan sejak 4 hari.', 'Bronkitis akut (J20.9)', 'Nebulisasi dilakukan dan sesak berkurang. Hindari asap rokok dan debu.', 'Salbutamol 2 mg 3x1; Ambroxol 30 mg 3x1; Paracetamol 500 mg 3x1 bila demam', 1007, '2026-10-16 10:40:00', '2026-10-16 11:05:00'),
(8, 8, 7, 5, '124/80', NULL, 74, NULL, NULL, NULL, 'Karang gigi menumpuk dan gusi mudah berdarah saat menyikat gigi.', 'Kalkulus gigi generalisata dengan gingivitis (K03.6, K05.1)', 'Scaling seluruh rahang dilakukan. Edukasi teknik menyikat gigi dan penggunaan benang gigi.', NULL, 1008, '2026-10-19 09:40:00', '2026-10-19 10:05:00'),
(10, 10, 6, 4, '108/68', 36.6, 76, 18, 49.4, 156.0, 'Nyeri ulu hati, mual, dan perut kembung terutama setelah makan pedas.', 'Dispepsia (K30)', 'Konsultasi gizi: makan teratur dengan porsi kecil tapi sering, hindari kopi dan makanan pedas.', 'Antasida 3x1 tablet kunyah sebelum makan; Omeprazol 20 mg 1x1 pagi (14 kapsul)', 1010, '2026-10-23 08:25:00', '2026-10-23 08:50:00'),
(11, 11, 2, 8, '134/86', NULL, 82, NULL, NULL, NULL, 'Gigi geraham kiri atas berlubang dan nyeri saat makan manis.', 'Karies profunda gigi 26 (K02.1)', 'Penambalan dilakukan. Kontrol 2 minggu untuk menilai perlunya perawatan saluran akar.', 'Asam mefenamat 500 mg 3x1 bila nyeri', 1011, '2026-10-26 14:10:00', '2026-10-26 14:35:00'),
(12, 12, 1, 4, '112/72', 36.9, 80, 18, 57.0, 159.0, 'Hidung tersumbat dan bersin-bersin sejak 2 hari.', 'Nasofaringitis akut / common cold (J00)', 'Istirahat dan perbanyak asupan cairan.', 'Paracetamol 500 mg 3x1 bila demam; Vitamin C 500 mg 1x1', 1012, '2026-10-28 09:55:00', '2026-10-28 10:20:00'),
(13, 13, 6, 4, '126/82', 36.6, 80, 18, 61.3, 161.0, 'Kontrol berkala dengan riwayat kolesterol tinggi. Kolesterol total 232 mg/dL.', 'Dislipidemia (E78.5)', 'Diet rendah lemak jenuh dan olahraga 30 menit, 3x seminggu. Cek ulang 3 bulan.', 'Simvastatin 10 mg 1x1 malam (30 tab)', 1013, '2026-11-02 08:40:00', '2026-11-02 09:05:00'),
(14, 14, 1, 4, '128/84', 36.6, 82, 20, 63.6, 157.0, 'Kontrol gula darah. Gula darah sewaktu 188 mg/dL.', 'Diabetes melitus tipe 2 (E11)', 'Lanjutkan terapi, jaga pola makan, kontrol 1 bulan.', 'Metformin 500 mg 2x1 sesudah makan (30 tab)', 1014, '2026-11-03 09:20:00', '2026-11-03 09:45:00'),
(15, 15, 7, 8, '110/70', NULL, 72, NULL, NULL, NULL, 'Gusi bengkak dan berdarah, napas tidak segar.', 'Gingivitis marginalis kronis (K05.1)', 'Scaling dan instruksi kebersihan mulut. Disarankan obat kumur antiseptik.', 'Obat kumur klorheksidin 0,2% 2x sehari selama 7 hari', 1015, '2026-11-05 10:25:00', '2026-11-05 10:50:00'),
(16, 16, 6, 4, '142/90', 36.7, 86, 20, 63.7, 166.0, 'Nyeri dan bengkak pada sendi jempol kaki kanan sejak kemarin. Asam urat 8,9 mg/dL.', 'Gout arthritis akut (M10)', 'Hindari jeroan, kacang-kacangan, dan makanan tinggi purin.', 'Natrium diklofenak 50 mg 2x1 sesudah makan (10 tab); Allopurinol 100 mg 1x1 setelah nyeri reda', 1016, '2026-11-06 13:10:00', '2026-11-06 13:35:00'),
(17, 17, 1, 4, '132/86', 36.6, 80, 18, 83.0, 170.0, 'Kontrol diabetes, keluhan haus berkurang. Gula darah sewaktu 176 mg/dL.', 'Diabetes melitus tipe 2 (E11) - kontrol', 'Gula darah membaik. Pertahankan diet dan olahraga.', 'Metformin 500 mg 2x1 sesudah makan (30 tab)', 1017, '2026-11-09 09:00:00', '2026-11-09 09:25:00'),
(18, 18, 7, 5, '108/70', NULL, 74, NULL, NULL, NULL, 'Gigi geraham kanan bawah berlubang kecil.', 'Karies email gigi 46 (K02.0)', 'Tambal komposit gigi 46.', NULL, 1018, '2026-11-10 11:40:00', '2026-11-10 12:05:00'),
(19, 19, 6, 4, '120/78', 36.8, 96, 24, 66.6, 173.0, 'Sesak napas dan mengi setelah terpapar debu.', 'Asma bronkial serangan ringan (J45.9)', 'Nebulisasi dan edukasi menghindari pencetus.', 'Salbutamol 2 mg 3x1 bila sesak (15 tab)', 1019, '2026-11-12 09:40:00', '2026-11-12 10:05:00'),
(20, 20, 1, 4, '140/88', 36.6, 76, 18, 73.4, 165.0, 'Kontrol hipertensi. Kolesterol total 221 mg/dL.', 'Hipertensi derajat 1 (I10) - kontrol', 'Tekanan darah mulai terkontrol. Lanjutkan obat dan diet rendah garam.', 'Amlodipin 5 mg 1x1 pagi (30 tab); Simvastatin 10 mg 1x1 malam (30 tab)', 1020, '2026-11-16 10:10:00', '2026-11-16 10:35:00'),
(22, 22, 2, 5, '126/84', NULL, 78, NULL, NULL, NULL, 'Gigi geraham kanan atas goyang dan nyeri saat mengunyah.', 'Periodontitis kronis gigi 17 dengan mobilitas derajat 3 (K05.3)', 'Ekstraksi gigi 17 tanpa komplikasi.', 'Amoksisilin 500 mg 3x1 (15 tab); Asam mefenamat 500 mg 3x1 bila nyeri', 1022, '2026-11-18 15:10:00', '2026-11-18 15:35:00'),
(23, 23, 6, 4, '114/74', 36.6, 78, 18, 58.3, 158.0, 'Sakit kepala sebelah disertai mual, kambuh saat kelelahan.', 'Migrain tanpa aura (G43.0)', 'Istirahat cukup, hindari pemicu seperti kurang tidur dan stres.', 'Paracetamol 500 mg 3x1 bila nyeri; Domperidon 10 mg 3x1 bila mual', 1023, '2026-11-20 08:50:00', '2026-11-20 09:15:00'),
(24, 24, 1, NULL, '110/70', 36.5, 74, 16, 57.6, 159.0, 'Pemeriksaan kesehatan untuk keperluan melamar pekerjaan.', 'Sehat, pemeriksaan kesehatan umum (Z00.0)', 'Pemeriksaan fisik dalam batas normal. Surat keterangan sehat diterbitkan.', NULL, 1024, '2026-11-23 09:30:00', '2026-11-23 09:55:00'),
(25, 25, 7, 8, '122/78', NULL, 72, NULL, NULL, NULL, 'Karang gigi menumpuk dan gusi sering berdarah.', 'Kalkulus gigi dengan gingivitis ringan (K03.6)', 'Scaling dan polishing. Edukasi kebersihan mulut.', NULL, 1025, '2026-11-25 10:10:00', '2026-11-25 10:35:00'),
(26, 26, 1, 4, '146/92', 36.6, 80, 20, 87.7, 172.0, 'Pusing dan tengkuk tegang. Kolesterol total 236 mg/dL.', 'Hipertensi derajat 1 (I10)', 'Mulai terapi, kurangi garam, kontrol 2 minggu.', 'Amlodipin 5 mg 1x1 pagi (14 tab)', 1026, '2026-11-26 11:25:00', '2026-11-26 11:50:00'),
(27, 27, 6, 4, '106/68', 36.6, 74, 18, 50.0, 156.0, 'Kontrol keluhan ulu hati, sudah membaik.', 'Dispepsia fungsional - kontrol (K30)', 'Lanjutkan pola makan teratur.', 'Antasida 3x1 tablet kunyah bila perlu', 1027, '2026-11-27 09:05:00', '2026-11-27 09:30:00'),
(28, 28, 7, 5, '120/78', NULL, 78, NULL, NULL, NULL, 'Gigi geraham atas kanan berlubang kecil.', 'Karies email gigi 15 (K02.0)', 'Tambal komposit gigi 15.', NULL, 1028, '2026-11-28 09:40:00', '2026-11-28 10:05:00'),
(29, 29, 1, 4, '134/86', 36.7, 84, 20, 63.6, 157.0, 'Kontrol diabetes rutin, tidak ada keluhan baru.', NULL, NULL, NULL, NULL, '2026-11-29 08:10:00', '2026-11-29 08:35:00');

-- ------------------------------------------------------------
-- hak_akses: melengkapi akses admin, perawat, dan dokter baru (kinerja_jasa dokter/perawat bisa mengajukan klaim)
-- ------------------------------------------------------------
INSERT IGNORE INTO `hak_akses`
  (`id_user`, `kodeFitur`, `bisaLihat`, `bisaTambah`, `bisaUbah`, `bisaHapus`, `diubahOleh`, `created_at`, `updated_at`)
VALUES
('10000000-0000-4000-8000-000000000006', 'rekap_pasien', TRUE, FALSE, TRUE, FALSE, '10000000-0000-4000-8000-000000000003', '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
('10000000-0000-4000-8000-000000000006', 'input_pasien', TRUE, FALSE, FALSE, FALSE, '10000000-0000-4000-8000-000000000003', '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
('10000000-0000-4000-8000-000000000006', 'reimburse', TRUE, TRUE, FALSE, FALSE, '10000000-0000-4000-8000-000000000003', '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
('10000000-0000-4000-8000-000000000006', 'invoice_digital', TRUE, FALSE, FALSE, FALSE, '10000000-0000-4000-8000-000000000003', '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
('10000000-0000-4000-8000-000000000006', 'katalog_layanan', TRUE, FALSE, FALSE, FALSE, '10000000-0000-4000-8000-000000000003', '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
('10000000-0000-4000-8000-000000000006', 'kinerja_jasa', TRUE, TRUE, FALSE, FALSE, '10000000-0000-4000-8000-000000000003', '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
('10000000-0000-4000-8000-000000000007', 'rekap_pasien', TRUE, FALSE, TRUE, FALSE, '10000000-0000-4000-8000-000000000003', '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
('10000000-0000-4000-8000-000000000007', 'input_pasien', TRUE, FALSE, FALSE, FALSE, '10000000-0000-4000-8000-000000000003', '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
('10000000-0000-4000-8000-000000000007', 'reimburse', TRUE, TRUE, FALSE, FALSE, '10000000-0000-4000-8000-000000000003', '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
('10000000-0000-4000-8000-000000000007', 'invoice_digital', TRUE, FALSE, FALSE, FALSE, '10000000-0000-4000-8000-000000000003', '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
('10000000-0000-4000-8000-000000000007', 'katalog_layanan', TRUE, FALSE, FALSE, FALSE, '10000000-0000-4000-8000-000000000003', '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
('10000000-0000-4000-8000-000000000007', 'kinerja_jasa', TRUE, TRUE, FALSE, FALSE, '10000000-0000-4000-8000-000000000003', '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
('10000000-0000-4000-8000-000000000002', 'invoice_digital', TRUE, TRUE, TRUE, TRUE, '10000000-0000-4000-8000-000000000003', '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
('10000000-0000-4000-8000-000000000002', 'arus_kas', TRUE, TRUE, FALSE, FALSE, '10000000-0000-4000-8000-000000000003', '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
('10000000-0000-4000-8000-000000000002', 'reimburse', TRUE, FALSE, TRUE, FALSE, '10000000-0000-4000-8000-000000000003', '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
('10000000-0000-4000-8000-000000000002', 'kinerja_jasa', TRUE, FALSE, FALSE, FALSE, '10000000-0000-4000-8000-000000000003', '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
('10000000-0000-4000-8000-000000000004', 'invoice_digital', TRUE, TRUE, TRUE, FALSE, '10000000-0000-4000-8000-000000000003', '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
('10000000-0000-4000-8000-000000000004', 'reimburse', TRUE, TRUE, FALSE, FALSE, '10000000-0000-4000-8000-000000000003', '2026-10-01 09:00:00', '2026-10-01 09:00:00'),
('10000000-0000-4000-8000-000000000004', 'kinerja_jasa', TRUE, TRUE, FALSE, FALSE, '10000000-0000-4000-8000-000000000003', '2026-10-01 09:00:00', '2026-10-01 09:00:00');

-- Dokter dari seed awal juga perlu bisa mengajukan klaim jasa
UPDATE `hak_akses` SET `bisaTambah` = TRUE WHERE `id_user` = '10000000-0000-4000-8000-000000000001' AND `kodeFitur` = 'kinerja_jasa';

-- ------------------------------------------------------------
-- invoice: 24 invoice (22 sudah dikirim via WhatsApp, 2 belum dikirim); kunjungan 27-28 belum dibuatkan invoice
-- ------------------------------------------------------------
INSERT IGNORE INTO `invoice`
  (`idInvoice`, `nomorInvoice`, `idKunjungan`, `idKeuangan`, `tanggal`, `subtotal`, `totalDiskon`, `totalBayar`, `tokenPublik`, `statusKirim`, `waktuKirim`, `dibuatOleh`, `created_at`, `updated_at`)
VALUES
(1, 'INV-20261005-001', 1, NULL, '2026-10-05', 140000, 0, 140000, '9c36b6a19e4910194ef3082c61cb70cd', TRUE, '2026-10-05 09:50:00', '10000000-0000-4000-8000-000000000002', '2026-10-05 09:40:00', '2026-10-05 09:50:00'),
(2, 'INV-20261005-002', 2, NULL, '2026-10-05', 205000, 0, 205000, '935dd6fcbd56c9460ef3c5a89a8dd250', TRUE, '2026-10-05 10:35:00', '10000000-0000-4000-8000-000000000004', '2026-10-05 10:25:00', '2026-10-05 10:35:00'),
(3, 'INV-20261007-001', 3, NULL, '2026-10-07', 340000, 0, 340000, 'e77524192c151ac28639efb6edca63ec', TRUE, '2026-10-07 11:20:00', '10000000-0000-4000-8000-000000000002', '2026-10-07 11:10:00', '2026-10-07 11:20:00'),
(4, 'INV-20261009-001', 4, NULL, '2026-10-09', 100000, 0, 100000, 'edda259e881b4cb7f9ad84c0a062f3d7', TRUE, '2026-10-09 10:05:00', '10000000-0000-4000-8000-000000000004', '2026-10-09 09:55:00', '2026-10-09 10:05:00'),
(5, 'INV-20261012-001', 5, NULL, '2026-10-12', 300000, 0, 300000, '127ed87af6f2bc690a08397ddfa5c52c', TRUE, '2026-10-12 14:50:00', '10000000-0000-4000-8000-000000000002', '2026-10-12 14:40:00', '2026-10-12 14:50:00'),
(6, 'INV-20261014-001', 6, NULL, '2026-10-14', 300000, 20000, 280000, 'b81ef07188319707a1b83299bfbbb502', TRUE, '2026-10-14 10:20:00', '10000000-0000-4000-8000-000000000004', '2026-10-14 10:10:00', '2026-10-14 10:20:00'),
(7, 'INV-20261016-001', 7, NULL, '2026-10-16', 180000, 0, 180000, 'a72e4d19cbb1cf7b2229db0f6ac3d147', TRUE, '2026-10-16 11:50:00', '10000000-0000-4000-8000-000000000002', '2026-10-16 11:40:00', '2026-10-16 11:50:00'),
(8, 'INV-20261019-001', 8, NULL, '2026-10-19', 350000, 0, 350000, '92e397a5ef1f53499be68703cfa2e0d4', TRUE, '2026-10-19 10:50:00', '10000000-0000-4000-8000-000000000004', '2026-10-19 10:40:00', '2026-10-19 10:50:00'),
(9, 'INV-20261023-001', 10, NULL, '2026-10-23', 175000, 0, 175000, 'e86d18258dd8ea1f2b106606a653dd7d', TRUE, '2026-10-23 09:35:00', '10000000-0000-4000-8000-000000000002', '2026-10-23 09:25:00', '2026-10-23 09:35:00'),
(10, 'INV-20261026-001', 11, NULL, '2026-10-26', 340000, 0, 340000, 'fcc8ee15e6918823059f44e682b7e303', TRUE, '2026-10-26 15:20:00', '10000000-0000-4000-8000-000000000004', '2026-10-26 15:10:00', '2026-10-26 15:20:00'),
(11, 'INV-20261028-001', 12, NULL, '2026-10-28', 100000, 0, 100000, '401942041998b654e19f2048af2e044f', TRUE, '2026-10-28 11:05:00', '10000000-0000-4000-8000-000000000002', '2026-10-28 10:55:00', '2026-10-28 11:05:00'),
(12, 'INV-20261102-001', 13, NULL, '2026-11-02', 160000, 20000, 140000, '141434351d473d9bc04f10b29434f6d8', TRUE, '2026-11-02 09:50:00', '10000000-0000-4000-8000-000000000004', '2026-11-02 09:40:00', '2026-11-02 09:50:00'),
(13, 'INV-20261103-001', 14, NULL, '2026-11-03', 140000, 20000, 120000, '0d3b046757e1ef5a782581521c065cee', TRUE, '2026-11-03 10:30:00', '10000000-0000-4000-8000-000000000002', '2026-11-03 10:20:00', '2026-11-03 10:30:00'),
(14, 'INV-20261105-001', 15, NULL, '2026-11-05', 440000, 0, 440000, '5f1752f235294046ad6e6dab8a6ebda2', TRUE, '2026-11-05 11:35:00', '10000000-0000-4000-8000-000000000004', '2026-11-05 11:25:00', '2026-11-05 11:35:00'),
(15, 'INV-20261106-001', 16, NULL, '2026-11-06', 145000, 20000, 125000, '95cefb9456ada11c3c5bcbf33ba30a20', TRUE, '2026-11-06 14:20:00', '10000000-0000-4000-8000-000000000002', '2026-11-06 14:10:00', '2026-11-06 14:20:00'),
(16, 'INV-20261109-001', 17, NULL, '2026-11-09', 140000, 20000, 120000, 'd61c815da9d49a891d88eb791cd9832f', TRUE, '2026-11-09 10:10:00', '10000000-0000-4000-8000-000000000004', '2026-11-09 10:00:00', '2026-11-09 10:10:00'),
(17, 'INV-20261110-001', 18, NULL, '2026-11-10', 340000, 0, 340000, '307eb5288a5dbcb688f50e8d8598a044', TRUE, '2026-11-10 12:50:00', '10000000-0000-4000-8000-000000000002', '2026-11-10 12:40:00', '2026-11-10 12:50:00'),
(18, 'INV-20261112-001', 19, NULL, '2026-11-12', 180000, 20000, 160000, '374a81ef13f9f5bdde37259304fdabb3', TRUE, '2026-11-12 10:50:00', '10000000-0000-4000-8000-000000000004', '2026-11-12 10:40:00', '2026-11-12 10:50:00'),
(19, 'INV-20261116-001', 20, NULL, '2026-11-16', 160000, 20000, 140000, '404dfcf64cd6bf1464420f2534eadccc', TRUE, '2026-11-16 11:20:00', '10000000-0000-4000-8000-000000000002', '2026-11-16 11:10:00', '2026-11-16 11:20:00'),
(20, 'INV-20261118-001', 22, NULL, '2026-11-18', 300000, 0, 300000, '25feadefba5af8bf8d192e9f1647f4b5', TRUE, '2026-11-18 16:20:00', '10000000-0000-4000-8000-000000000004', '2026-11-18 16:10:00', '2026-11-18 16:20:00'),
(21, 'INV-20261120-001', 23, NULL, '2026-11-20', 100000, 20000, 80000, '52ad3aeac9d090fc46aeddbfcab89ca4', TRUE, '2026-11-20 10:00:00', '10000000-0000-4000-8000-000000000002', '2026-11-20 09:50:00', '2026-11-20 10:00:00'),
(22, 'INV-20261123-001', 24, NULL, '2026-11-23', 150000, 20000, 130000, '2e1c930bd2a251c5832798f6f6a0ad8e', TRUE, '2026-11-23 10:40:00', '10000000-0000-4000-8000-000000000004', '2026-11-23 10:30:00', '2026-11-23 10:40:00'),
(23, 'INV-20261125-001', 25, NULL, '2026-11-25', 440000, 52500, 387500, '35cf947042ded926dcb384b28cdfcc69', FALSE, NULL, '10000000-0000-4000-8000-000000000002', '2026-11-25 11:10:00', '2026-11-25 11:10:00'),
(24, 'INV-20261126-001', 26, NULL, '2026-11-26', 160000, 20000, 140000, '4beed2925bf99a2af8ec0bf2f7c5acb9', FALSE, NULL, '10000000-0000-4000-8000-000000000004', '2026-11-26 12:25:00', '2026-11-26 12:25:00');

-- ------------------------------------------------------------
-- invoice_detail: snapshot tarif dan diskon event saat invoice dibuat
-- ------------------------------------------------------------
INSERT IGNORE INTO `invoice_detail`
  (`idInvoiceDetail`, `idInvoice`, `namaLayanan`, `tarif`, `diskonPersen`, `potongan`, `subtotal`)
VALUES
(1, 1, 'Pemeriksaan umum', 100000, 0, 0, 100000),
(2, 1, 'Tes gula darah', 40000, 0, 0, 40000),
(3, 2, 'Pemeriksaan umum', 100000, 0, 0, 100000),
(4, 2, 'Cek kolesterol', 60000, 0, 0, 60000),
(5, 2, 'Tes asam urat', 45000, 0, 0, 45000),
(6, 3, 'Pemeriksaan gigi', 90000, 0, 0, 90000),
(7, 3, 'Tambal gigi', 250000, 0, 0, 250000),
(8, 4, 'Pemeriksaan umum', 100000, 0, 0, 100000),
(9, 5, 'Cabut gigi', 300000, 0, 0, 300000),
(10, 6, 'Pemeriksaan umum', 100000, 0, 0, 100000),
(11, 6, 'Jahit luka ringan', 200000, 10, 20000, 180000),
(12, 7, 'Pemeriksaan umum', 100000, 0, 0, 100000),
(13, 7, 'Nebulizer', 80000, 0, 0, 80000),
(14, 8, 'Scaling gigi', 350000, 0, 0, 350000),
(15, 9, 'Pemeriksaan umum', 100000, 0, 0, 100000),
(16, 9, 'Konsultasi gizi', 75000, 0, 0, 75000),
(17, 10, 'Pemeriksaan gigi', 90000, 0, 0, 90000),
(18, 10, 'Tambal gigi', 250000, 0, 0, 250000),
(19, 11, 'Pemeriksaan umum', 100000, 0, 0, 100000),
(20, 12, 'Pemeriksaan umum', 100000, 20, 20000, 80000),
(21, 12, 'Cek kolesterol', 60000, 0, 0, 60000),
(22, 13, 'Pemeriksaan umum', 100000, 20, 20000, 80000),
(23, 13, 'Tes gula darah', 40000, 0, 0, 40000),
(24, 14, 'Pemeriksaan gigi', 90000, 0, 0, 90000),
(25, 14, 'Scaling gigi', 350000, 0, 0, 350000),
(26, 15, 'Pemeriksaan umum', 100000, 20, 20000, 80000),
(27, 15, 'Tes asam urat', 45000, 0, 0, 45000),
(28, 16, 'Pemeriksaan umum', 100000, 20, 20000, 80000),
(29, 16, 'Tes gula darah', 40000, 0, 0, 40000),
(30, 17, 'Pemeriksaan gigi', 90000, 0, 0, 90000),
(31, 17, 'Tambal gigi', 250000, 0, 0, 250000),
(32, 18, 'Pemeriksaan umum', 100000, 20, 20000, 80000),
(33, 18, 'Nebulizer', 80000, 0, 0, 80000),
(34, 19, 'Pemeriksaan umum', 100000, 20, 20000, 80000),
(35, 19, 'Cek kolesterol', 60000, 0, 0, 60000),
(36, 20, 'Cabut gigi', 300000, 0, 0, 300000),
(37, 21, 'Pemeriksaan umum', 100000, 20, 20000, 80000),
(38, 22, 'Pemeriksaan umum', 100000, 20, 20000, 80000),
(39, 22, 'Surat keterangan sehat', 50000, 0, 0, 50000),
(40, 23, 'Pemeriksaan gigi', 90000, 0, 0, 90000),
(41, 23, 'Scaling gigi', 350000, 15, 52500, 297500),
(42, 24, 'Pemeriksaan umum', 100000, 20, 20000, 80000),
(43, 24, 'Cek kolesterol', 60000, 0, 0, 60000);

-- ------------------------------------------------------------
-- rating_kunjungan: penilaian pasien lewat tautan invoice (18 dari 22 invoice terkirim)
-- ------------------------------------------------------------
INSERT IGNORE INTO `rating_kunjungan`
  (`idRating`, `idKunjungan`, `idDokter`, `idPerawat`, `nilaiDokter`, `nilaiPerawat`, `nilaiKlinik`, `ulasan`, `created_at`)
VALUES
(1, 1, 1, 9, 5, 5, 5, 'Dokter ramah dan penjelasannya mudah dipahami. Pelayanan cepat.', '2026-10-06 18:31:00'),
(2, 2, 1, 9, 5, 4, 5, NULL, '2026-10-06 19:17:00'),
(3, 3, 7, 5, 5, 5, 4, 'Penambalan tidak sakit, dokternya sabar.', '2026-10-08 20:03:00'),
(4, 4, 6, 9, 4, 4, 4, 'Antrean agak lama tetapi pelayanannya baik.', '2026-10-10 18:49:00'),
(6, 6, 1, 4, 5, 5, 5, 'Lukanya ditangani dengan cepat dan rapi.', '2026-10-15 19:06:00'),
(7, 7, 6, 4, 4, 5, 4, NULL, '2026-10-17 20:37:00'),
(8, 8, 7, 5, 5, 5, 5, 'Klinik bersih dan nyaman, hasil scaling memuaskan.', '2026-10-20 19:38:00'),
(10, 10, 6, 4, 5, 4, 4, 'Konsultasi gizinya sangat membantu.', '2026-10-24 18:25:00'),
(11, 11, 2, 8, 4, 4, 3, 'Ruang tunggu terasa sempit, selebihnya baik.', '2026-10-28 00:11:00'),
(13, 13, 6, 4, 5, 5, 5, NULL, '2026-11-03 18:43:00'),
(14, 14, 1, 4, 4, 4, 4, 'Pelayanan ramah.', '2026-11-04 19:24:00'),
(15, 15, 7, 8, 5, 5, 4, NULL, '2026-11-06 20:30:00'),
(17, 17, 1, 4, 5, 5, 5, 'Dokter sangat teliti dan sabar menjelaskan.', '2026-11-10 19:07:00'),
(19, 19, 6, 4, 3, 4, 3, 'Menunggu cukup lama untuk dipanggil.', '2026-11-13 19:49:00'),
(20, 20, 1, 4, 5, 5, 5, NULL, '2026-11-17 20:20:00'),
(22, 22, 2, 5, 4, 5, 4, 'Pencabutan gigi cepat dan minim rasa sakit.', '2026-11-20 01:22:00'),
(23, 23, 6, 4, 5, 4, 5, 'Dokter mendengarkan keluhan dengan baik.', '2026-11-21 19:03:00'),
(24, 24, 1, NULL, 5, NULL, 5, 'Proses cepat, surat keterangan sehat langsung jadi.', '2026-11-24 19:44:00');

-- ------------------------------------------------------------
-- klaim_jasa: 8 pengajuan pencairan jasa (dicairkan, disetujui, diajukan, ditolak)
-- ------------------------------------------------------------
INSERT IGNORE INTO `klaim_jasa`
  (`idKlaim`, `idKaryawan`, `totalNominal`, `status`, `created_at`, `updated_at`)
VALUES
(1, 1, 264500, 'dicairkan', '2026-11-03 09:00:00', '2026-11-06 14:00:00'),
(2, 6, 173500, 'dicairkan', '2026-11-03 09:30:00', '2026-11-06 14:00:00'),
(3, 7, 393500, 'dicairkan', '2026-11-03 10:00:00', '2026-11-06 14:00:00'),
(4, 4, 94500, 'dicairkan', '2026-11-03 10:30:00', '2026-11-06 14:00:00'),
(5, 1, 72000, 'disetujui', '2026-11-16 09:00:00', '2026-11-18 11:00:00'),
(6, 6, 154500, 'diajukan', '2026-11-23 09:00:00', '2026-11-23 09:00:00'),
(7, 7, 307000, 'ditolak', '2026-11-16 10:00:00', '2026-11-17 13:00:00'),
(8, 4, 149500, 'diajukan', '2026-11-21 09:00:00', '2026-11-21 09:00:00');

-- ------------------------------------------------------------
-- klaim_jasa_detail: rincian per tindakan (snapshot biaya, persentase, nominal)
-- ------------------------------------------------------------
INSERT IGNORE INTO `klaim_jasa_detail`
  (`idKlaim`, `idKunjunganLayanan`, `biayaTindakan`, `persentase`, `nominal`)
VALUES
(1, 1, 100000, 40, 40000),
(1, 2, 40000, 10, 4000),
(1, 3, 100000, 40, 40000),
(1, 4, 60000, 10, 6000),
(1, 5, 45000, 10, 4500),
(1, 10, 100000, 40, 40000),
(1, 11, 180000, 50, 90000),
(1, 19, 100000, 40, 40000),
(2, 8, 100000, 40, 40000),
(2, 12, 100000, 40, 40000),
(2, 13, 80000, 20, 16000),
(2, 15, 100000, 40, 40000),
(2, 16, 75000, 50, 37500),
(3, 6, 90000, 40, 36000),
(3, 7, 250000, 40, 100000),
(3, 9, 300000, 45, 135000),
(3, 14, 350000, 35, 122500),
(4, 10, 100000, 10, 10000),
(4, 11, 180000, 15, 27000),
(4, 12, 100000, 10, 10000),
(4, 13, 80000, 25, 20000),
(4, 15, 100000, 10, 10000),
(4, 16, 75000, 10, 7500),
(4, 19, 100000, 10, 10000),
(5, 22, 80000, 40, 32000),
(5, 23, 40000, 10, 4000),
(5, 28, 80000, 40, 32000),
(5, 29, 40000, 10, 4000),
(6, 20, 80000, 40, 32000),
(6, 21, 60000, 10, 6000),
(6, 26, 80000, 40, 32000),
(6, 27, 45000, 10, 4500),
(6, 32, 80000, 40, 32000),
(6, 33, 80000, 20, 16000),
(6, 37, 80000, 40, 32000),
(7, 24, 90000, 40, 36000),
(7, 25, 350000, 35, 122500),
(7, 30, 90000, 40, 36000),
(7, 31, 250000, 45, 112500),
(8, 20, 80000, 10, 8000),
(8, 21, 60000, 30, 18000),
(8, 22, 80000, 10, 8000),
(8, 23, 40000, 30, 12000),
(8, 26, 80000, 10, 8000),
(8, 27, 45000, 30, 13500),
(8, 28, 80000, 10, 8000),
(8, 29, 40000, 30, 12000),
(8, 32, 80000, 10, 8000),
(8, 33, 80000, 25, 20000),
(8, 34, 80000, 10, 8000),
(8, 35, 60000, 30, 18000),
(8, 37, 80000, 10, 8000);

-- ------------------------------------------------------------
-- reimburse: 3 disetujui (terhubung ke arus kas), 1 ditolak, 2 masih diajukan
-- ------------------------------------------------------------
INSERT IGNORE INTO `reimburse`
  (`idReimburse`, `idKaryawan`, `tglPengajuan`, `kategori`, `nominal`, `keterangan`, `buktiPath`, `status`, `alasanTolak`, `diverifikasiOleh`, `tglVerifikasi`, `idKeuangan`, `created_at`, `updated_at`)
VALUES
(1, 1, '2026-10-15', 'Transportasi', 150000, 'Transport menghadiri seminar penyakit tropis di Surabaya', NULL, 'disetujui', NULL, '10000000-0000-4000-8000-000000000003', '2026-10-17 10:00:00', 2101, '2026-10-15 13:00:00', '2026-10-17 10:00:00'),
(2, 4, '2026-10-22', 'Perlengkapan Medis', 185000, 'Pembelian sarung tangan dan masker cadangan untuk Poli Umum', NULL, 'disetujui', NULL, '10000000-0000-4000-8000-000000000003', '2026-10-24 09:30:00', 2102, '2026-10-22 15:00:00', '2026-10-24 09:30:00'),
(3, 7, '2026-11-04', 'Pelatihan', 750000, 'Biaya workshop endodontik dasar', NULL, 'disetujui', NULL, '10000000-0000-4000-8000-000000000003', '2026-11-06 10:15:00', 2103, '2026-11-04 12:00:00', '2026-11-06 10:15:00'),
(4, 6, '2026-11-10', 'Transportasi', 120000, 'Transport kunjungan pasien di luar klinik', NULL, 'ditolak', 'Bukti pembayaran tidak terlampir', '10000000-0000-4000-8000-000000000003', '2026-11-12 09:30:00', NULL, '2026-11-10 17:00:00', '2026-11-12 09:30:00'),
(5, 4, '2026-11-24', 'Perlengkapan Medis', 340000, 'Pembelian tensimeter digital cadangan', NULL, 'diajukan', NULL, NULL, NULL, NULL, '2026-11-24 14:00:00', '2026-11-24 14:00:00'),
(6, 1, '2026-11-26', 'Pelatihan', 500000, 'Biaya pelatihan ACLS online', NULL, 'diajukan', NULL, NULL, NULL, NULL, '2026-11-26 11:00:00', '2026-11-26 11:00:00');