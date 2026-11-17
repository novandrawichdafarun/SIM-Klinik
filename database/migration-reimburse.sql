CREATE TABLE IF NOT EXISTS `reimburse` (
  `idReimburse` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `idKaryawan` INT UNSIGNED NOT NULL,
  `tglPengajuan` DATE NOT NULL,
  `kategori` VARCHAR(50) NOT NULL,
  `nominal` DECIMAL(15,2) NOT NULL,
  `keterangan` TEXT NULL,
  `buktiPath` VARCHAR(255) NULL,
  `status` VARCHAR(20) NOT NULL DEFAULT 'diajukan',
  `alasanTolak` VARCHAR(255) NULL,
  `diverifikasiOleh` CHAR(36) NULL,
  `tglVerifikasi` DATETIME NULL,
  `idKeuangan` BIGINT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`idReimburse`),
  KEY `idx_reimburse_status` (`status`),
  KEY `idx_reimburse_karyawan` (`idKaryawan`),
  CONSTRAINT `fk_reimburse_karyawan`
    FOREIGN KEY (`idKaryawan`) REFERENCES `karyawan` (`idKaryawan`),
  CONSTRAINT `fk_reimburse_verifikator`
    FOREIGN KEY (`diverifikasiOleh`) REFERENCES `users` (`id_user`),
  CONSTRAINT `fk_reimburse_keuangan`
    FOREIGN KEY (`idKeuangan`) REFERENCES `keuangan` (`idTransaksi`),
  CONSTRAINT `chk_reimburse_status`
    CHECK (`status` IN ('diajukan', 'disetujui', 'ditolak')),
  CONSTRAINT `chk_reimburse_nominal`
    CHECK (`nominal` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
