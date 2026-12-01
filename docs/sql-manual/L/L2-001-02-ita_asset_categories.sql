-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Migration001: chỉ tạo ita_asset_categories
-- Tài khoản: setup/DDL. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: table_da_co=0; dependency không có bảng ngoài đã đúng source/InnoDB
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT COUNT(*) AS table_da_co FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_asset_categories';

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
CREATE TABLE `ita_asset_categories` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `store_id` INT NOT NULL,
    `code` VARCHAR(50) NOT NULL,
    `name` VARCHAR(150) NOT NULL,
    `is_software` TINYINT UNSIGNED NOT NULL DEFAULT 0,
    `default_lifespan_years` DECIMAL(5,2) NULL,
    `maintenance_cycle_months` SMALLINT UNSIGNED NULL,
    `default_replacement_cost` DECIMAL(18,2) NULL COMMENT 'VND',
    `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_ita_categories_store_id` (`store_id`, `id`),
    UNIQUE KEY `uq_ita_categories_store_code` (`store_id`, `code`),
    KEY `idx_ita_categories_status` (`store_id`, `status`, `id`),
    CONSTRAINT `ck_ita_categories_store` CHECK (`store_id` > 0),
    CONSTRAINT `ck_ita_categories_code` CHECK (CHAR_LENGTH(TRIM(`code`)) > 0),
    CONSTRAINT `ck_ita_categories_name` CHECK (CHAR_LENGTH(TRIM(`name`)) > 0),
    CONSTRAINT `ck_ita_categories_software` CHECK (`is_software` IN (0, 1)),
    CONSTRAINT `ck_ita_categories_lifespan` CHECK (`default_lifespan_years` IS NULL OR `default_lifespan_years` > 0),
    CONSTRAINT `ck_ita_categories_cycle` CHECK (`maintenance_cycle_months` IS NULL OR `maintenance_cycle_months` > 0),
    CONSTRAINT `ck_ita_categories_cost` CHECK (`default_replacement_cost` IS NULL OR `default_replacement_cost` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: đúng1bảng InnoDB/utf8mb4_unicode_ci; cột/index theo source; FK=0, CHECK=7
SELECT TABLE_NAME,ENGINE,TABLE_COLLATION FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_asset_categories';
SHOW COLUMNS FROM `ita_asset_categories`;
SHOW INDEX FROM `ita_asset_categories`;
SELECT CONSTRAINT_TYPE,COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='ita_asset_categories' GROUP BY CONSTRAINT_TYPE;
-- D. DÁN KẾT QUẢ: mã L2-001-02-ita_asset_categories.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Source: database/migrations/001_ita_foundation.sql; SHA256=51c64d5b1b02377187d4e3039cd7c2eb6cd9ab5cf516f99dcb220fd1af4e24c0.
-- Chỉ lấy nguyên CREATE TABLE, bỏ session SET/USE của source; không đổi định nghĩa.
