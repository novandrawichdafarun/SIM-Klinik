-- Jalankan sekali pada database yang sudah dibuat sebelum field harga modal ditambahkan.
ALTER TABLE `layanan`
  ADD COLUMN `hargaModal` DECIMAL(15,2) NOT NULL DEFAULT 0 AFTER `tarif`,
  ADD CONSTRAINT `chk_layanan_harga_modal` CHECK (`hargaModal` >= 0);
