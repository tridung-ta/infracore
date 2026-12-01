-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Migration002: chỉ tạo ita_assets
-- Tài khoản: setup/DDL. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: table_da_co=0; dependency ita_asset_categories, ita_departments đã đúng source/InnoDB
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT COUNT(*) AS table_da_co FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_assets';
SELECT TABLE_NAME,ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('ita_asset_categories','ita_departments');

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
CREATE TABLE `ita_assets` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `store_id` INT NOT NULL,
    `asset_code` VARCHAR(64) NOT NULL,
    `category_id` BIGINT UNSIGNED NOT NULL,
    `name` VARCHAR(200) NOT NULL,
    `brand` VARCHAR(100) NULL,
    `model` VARCHAR(150) NULL,
    `serial_no` VARCHAR(150) NULL,
    `specs` TEXT NULL,
    `os` VARCHAR(120) NULL,
    `purchase_date` DATE NULL,
    `purchase_price` DECIMAL(18,2) NULL COMMENT 'VND',
    `warranty_end` DATE NULL,
    `vendor` VARCHAR(200) NULL,
    `department_id` BIGINT UNSIGNED NULL,
    `current_user_id` INT NULL COMMENT 'Application-validated dc_users.id',
    `status` ENUM('in_use', 'maintenance', 'broken', 'retired') NOT NULL DEFAULT 'in_use',
    `status_reason` TEXT NULL,
    `location` VARCHAR(255) NULL,
    `last_maintenance_at` DATETIME NULL,
    `next_maintenance_due` DATE NULL,
    `is_deleted` TINYINT UNSIGNED NOT NULL DEFAULT 0,
    `created_by` INT NOT NULL COMMENT 'Application-validated dc_users.id',
    `updated_by` INT NULL COMMENT 'Application-validated dc_users.id',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_ita_assets_store_id` (`store_id`, `id`),
    UNIQUE KEY `uq_ita_assets_store_code` (`store_id`, `asset_code`),
    KEY `idx_ita_assets_department` (`store_id`, `department_id`, `is_deleted`, `status`, `id`),
    KEY `idx_ita_assets_category` (`store_id`, `category_id`, `is_deleted`, `id`),
    KEY `idx_ita_assets_status` (`store_id`, `is_deleted`, `status`, `id`),
    KEY `idx_ita_assets_purchase` (`store_id`, `is_deleted`, `purchase_date`, `id`),
    KEY `idx_ita_assets_warranty` (`store_id`, `is_deleted`, `warranty_end`, `id`),
    KEY `idx_ita_assets_maintenance` (`store_id`, `is_deleted`, `next_maintenance_due`, `id`),
    KEY `idx_ita_assets_current_user` (`store_id`, `current_user_id`, `is_deleted`, `id`),
    KEY `idx_ita_assets_serial` (`store_id`, `serial_no`),
    CONSTRAINT `fk_ita_assets_category` FOREIGN KEY (`store_id`, `category_id`)
        REFERENCES `ita_asset_categories` (`store_id`, `id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `fk_ita_assets_department` FOREIGN KEY (`store_id`, `department_id`)
        REFERENCES `ita_departments` (`store_id`, `id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `ck_ita_assets_store` CHECK (`store_id` > 0),
    CONSTRAINT `ck_ita_assets_code` CHECK (CHAR_LENGTH(TRIM(`asset_code`)) > 0),
    CONSTRAINT `ck_ita_assets_name` CHECK (CHAR_LENGTH(TRIM(`name`)) > 0),
    CONSTRAINT `ck_ita_assets_price` CHECK (`purchase_price` IS NULL OR `purchase_price` >= 0),
    CONSTRAINT `ck_ita_assets_deleted` CHECK (`is_deleted` IN (0, 1)),
    CONSTRAINT `ck_ita_assets_retired_reason` CHECK (
        `status` <> 'retired' OR (`status_reason` IS NOT NULL AND CHAR_LENGTH(TRIM(`status_reason`)) > 0)
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: đúng1bảng InnoDB/utf8mb4_unicode_ci; cột/index theo source; FK=2, CHECK=6
SELECT TABLE_NAME,ENGINE,TABLE_COLLATION FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_assets';
SHOW COLUMNS FROM `ita_assets`;
SHOW INDEX FROM `ita_assets`;
SELECT CONSTRAINT_TYPE,COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='ita_assets' GROUP BY CONSTRAINT_TYPE;
-- D. DÁN KẾT QUẢ: mã L3-002-01-ita_assets.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Source: database/migrations/002_ita_assets.sql; SHA256=d01f25b79d121c441f14bf11bee1b9dbf07fd20450d256768700c5eb951731c7.
-- Chỉ lấy nguyên CREATE TABLE, bỏ session SET/USE của source; không đổi định nghĩa.
