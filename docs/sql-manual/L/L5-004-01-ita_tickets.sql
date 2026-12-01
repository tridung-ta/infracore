-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Migration004: chỉ tạo ita_tickets
-- Tài khoản: setup/DDL. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: table_da_co=0; dependency ita_assets đã đúng source/InnoDB
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT COUNT(*) AS table_da_co FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_tickets';
SELECT TABLE_NAME,ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('ita_assets');

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
CREATE TABLE `ita_tickets` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `store_id` INT NOT NULL,
    `ticket_no` VARCHAR(64) NOT NULL,
    `asset_id` BIGINT UNSIGNED NOT NULL,
    `type` ENUM('repair', 'periodic') NOT NULL DEFAULT 'repair',
    `reported_by` INT NOT NULL COMMENT 'Application-validated dc_users.id',
    `technician_id` INT NULL COMMENT 'Application-validated dc_users.id',
    `issue` TEXT NOT NULL,
    `severity` ENUM('low', 'medium', 'high', 'critical') NOT NULL DEFAULT 'medium',
    `status` ENUM('pending', 'resolved', 'failed') NOT NULL DEFAULT 'pending',
    `opened_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `handled_date` DATE NULL,
    `resolved_at` DATETIME NULL,
    `cost` DECIMAL(18,2) NOT NULL DEFAULT 0 COMMENT 'VND',
    `resolution_note` TEXT NULL,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_ita_tickets_store_id` (`store_id`, `id`),
    UNIQUE KEY `uq_ita_tickets_number` (`store_id`, `ticket_no`),
    KEY `idx_ita_tickets_asset_status` (`store_id`, `asset_id`, `status`, `opened_at`),
    KEY `idx_ita_tickets_technician` (`store_id`, `technician_id`, `status`, `opened_at`),
    KEY `idx_ita_tickets_opened` (`store_id`, `opened_at`, `id`),
    KEY `idx_ita_tickets_status` (`store_id`, `status`, `opened_at`, `id`),
    CONSTRAINT `fk_ita_tickets_asset` FOREIGN KEY (`store_id`, `asset_id`)
        REFERENCES `ita_assets` (`store_id`, `id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `ck_ita_tickets_store` CHECK (`store_id` > 0),
    CONSTRAINT `ck_ita_tickets_number` CHECK (CHAR_LENGTH(TRIM(`ticket_no`)) > 0),
    CONSTRAINT `ck_ita_tickets_issue` CHECK (CHAR_LENGTH(TRIM(`issue`)) > 0),
    CONSTRAINT `ck_ita_tickets_cost` CHECK (`cost` >= 0),
    CONSTRAINT `ck_ita_tickets_resolved` CHECK (`resolved_at` IS NULL OR `resolved_at` >= `opened_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: đúng1bảng InnoDB/utf8mb4_unicode_ci; cột/index theo source; FK=1, CHECK=5
SELECT TABLE_NAME,ENGINE,TABLE_COLLATION FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_tickets';
SHOW COLUMNS FROM `ita_tickets`;
SHOW INDEX FROM `ita_tickets`;
SELECT CONSTRAINT_TYPE,COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='ita_tickets' GROUP BY CONSTRAINT_TYPE;
-- D. DÁN KẾT QUẢ: mã L5-004-01-ita_tickets.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Source: database/migrations/004_ita_operations.sql; SHA256=3efbb41b7f96b4965194594430633aa167f9b83299d54696414e6ed5a53354a6.
-- Chỉ lấy nguyên CREATE TABLE, bỏ session SET/USE của source; không đổi định nghĩa.
