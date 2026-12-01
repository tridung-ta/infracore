-- HOST ONLY — chỉ DB HOST dung_infracore; chỉ khi user sẵn sàng deploy.
-- phpMyAdmin dùng được cho DDL tự commit; mỗi lần Go có thể là connection mới.
-- Không dựa vào SET SESSION/transaction từ lần Go trước; xem quy tắc README.
-- ỨNG VIÊN, chưa được chọn: chỉ tạo ita_network_links nếu H1 chứng minh bảng thiếu
-- Tài khoản: DDL host do user chọn. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: table_da_co=0; dependency ita_assets đã đúng source/InnoDB
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT COUNT(*) AS table_da_co FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_network_links';
SELECT TABLE_NAME,ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('ita_assets');

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
CREATE TABLE `ita_network_links` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `store_id` INT NOT NULL,
  `source_asset_id` BIGINT UNSIGNED NOT NULL,
  `target_asset_id` BIGINT UNSIGNED NOT NULL,
  `link_type` ENUM('ethernet','fiber','wireless') NOT NULL,
  `source_port` VARCHAR(64) NOT NULL DEFAULT '',
  `target_port` VARCHAR(64) NOT NULL DEFAULT '',
  `capacity_label` VARCHAR(64) NOT NULL DEFAULT '',
  `note` TEXT NOT NULL,
  `is_deleted` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `active_slot` TINYINT GENERATED ALWAYS AS
      (CASE WHEN `is_deleted` = 0 THEN 1 ELSE NULL END) STORED,
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
      ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_ita_network_pair` (`store_id`,`source_asset_id`,`target_asset_id`,`active_slot`),
  KEY `idx_ita_network_list` (`store_id`,`is_deleted`,`id`),
  KEY `idx_ita_network_target` (`store_id`,`target_asset_id`),
  CONSTRAINT `fk_ita_network_source` FOREIGN KEY (`store_id`,`source_asset_id`)
      REFERENCES `ita_assets` (`store_id`,`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_ita_network_target` FOREIGN KEY (`store_id`,`target_asset_id`)
      REFERENCES `ita_assets` (`store_id`,`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `ck_ita_network_store` CHECK (`store_id` > 0),
  CONSTRAINT `ck_ita_network_pair` CHECK (`source_asset_id` < `target_asset_id`),
  CONSTRAINT `ck_ita_network_deleted` CHECK (`is_deleted` IN (0,1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: đúng1bảng InnoDB/utf8mb4_unicode_ci; cột/index theo source; FK=2, CHECK=3
SELECT TABLE_NAME,ENGINE,TABLE_COLLATION FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_network_links';
SHOW COLUMNS FROM `ita_network_links`;
SHOW INDEX FROM `ita_network_links`;
SELECT CONSTRAINT_TYPE,COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='ita_network_links' GROUP BY CONSTRAINT_TYPE;
-- D. DÁN KẾT QUẢ: mã H2-006-01-ita_network_links-NEU_THIEU.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Source: database/migrations/006_ita_network_links.sql; SHA256=4bf5576a053ed2731da4dad7b39a22187b840b86cd9fe153723cd47e224b043f.
-- Chỉ lấy nguyên CREATE TABLE, bỏ session SET/USE của source; không đổi định nghĩa.
-- Nếu bảng đã có dù khác định nghĩa: KHÔNG chạy CREATE/không ALTER tự đoán. Gửi metadata H1 đã lọc để chọn phương án.
