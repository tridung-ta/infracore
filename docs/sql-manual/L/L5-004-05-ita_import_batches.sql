-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Migration004: chỉ tạo ita_import_batches
-- Tài khoản: setup/DDL. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: table_da_co=0; dependency không có bảng ngoài đã đúng source/InnoDB
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT COUNT(*) AS table_da_co FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_import_batches';

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
CREATE TABLE `ita_import_batches` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `store_id` INT NOT NULL,
    `user_id` INT NOT NULL COMMENT 'Application-validated dc_users.id',
    `filename` VARCHAR(255) NOT NULL COMMENT 'Display name only; never execute as a path',
    `staging_file` VARCHAR(255) NULL COMMENT 'Relative private storage identifier',
    `total_rows` INT UNSIGNED NOT NULL DEFAULT 0,
    `ok_rows` INT UNSIGNED NOT NULL DEFAULT 0,
    `error_rows` INT UNSIGNED NOT NULL DEFAULT 0,
    `status` ENUM('uploaded', 'validated', 'importing', 'completed', 'failed', 'cancelled') NOT NULL DEFAULT 'uploaded',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `expires_at` DATETIME NULL,
    PRIMARY KEY (`id`),
    KEY `idx_ita_imports_user` (`store_id`, `user_id`, `created_at`, `id`),
    KEY `idx_ita_imports_status` (`store_id`, `status`, `created_at`, `id`),
    CONSTRAINT `ck_ita_imports_store` CHECK (`store_id` > 0),
    CONSTRAINT `ck_ita_imports_rows` CHECK (`ok_rows` + `error_rows` <= `total_rows`),
    CONSTRAINT `ck_ita_imports_expiry` CHECK (`expires_at` IS NULL OR `expires_at` >= `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: đúng1bảng InnoDB/utf8mb4_unicode_ci; cột/index theo source; FK=0, CHECK=3
SELECT TABLE_NAME,ENGINE,TABLE_COLLATION FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_import_batches';
SHOW COLUMNS FROM `ita_import_batches`;
SHOW INDEX FROM `ita_import_batches`;
SELECT CONSTRAINT_TYPE,COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='ita_import_batches' GROUP BY CONSTRAINT_TYPE;
-- D. DÁN KẾT QUẢ: mã L5-004-05-ita_import_batches.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Source: database/migrations/004_ita_operations.sql; SHA256=3efbb41b7f96b4965194594430633aa167f9b83299d54696414e6ed5a53354a6.
-- Chỉ lấy nguyên CREATE TABLE, bỏ session SET/USE của source; không đổi định nghĩa.
