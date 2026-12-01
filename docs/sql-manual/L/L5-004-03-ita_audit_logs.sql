-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Migration004: chỉ tạo ita_audit_logs
-- Tài khoản: setup/DDL. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: table_da_co=0; dependency không có bảng ngoài đã đúng source/InnoDB
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT COUNT(*) AS table_da_co FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_audit_logs';

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
CREATE TABLE `ita_audit_logs` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `store_id` INT NOT NULL,
    `user_id` INT NOT NULL COMMENT 'Application-validated dc_users.id; no IP collected',
    `action` VARCHAR(64) NOT NULL,
    `entity_type` VARCHAR(64) NOT NULL,
    `entity_id` BIGINT UNSIGNED NOT NULL,
    `before_json` LONGTEXT NULL,
    `after_json` LONGTEXT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_ita_audit_user` (`store_id`, `user_id`, `created_at`, `id`),
    KEY `idx_ita_audit_entity` (`store_id`, `entity_type`, `entity_id`, `created_at`),
    KEY `idx_ita_audit_created` (`store_id`, `created_at`, `id`),
    CONSTRAINT `ck_ita_audit_store` CHECK (`store_id` > 0),
    CONSTRAINT `ck_ita_audit_action` CHECK (CHAR_LENGTH(TRIM(`action`)) > 0),
    CONSTRAINT `ck_ita_audit_entity` CHECK (CHAR_LENGTH(TRIM(`entity_type`)) > 0),
    CONSTRAINT `ck_ita_audit_before_json` CHECK (`before_json` IS NULL OR JSON_VALID(`before_json`)),
    CONSTRAINT `ck_ita_audit_after_json` CHECK (`after_json` IS NULL OR JSON_VALID(`after_json`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: đúng1bảng InnoDB/utf8mb4_unicode_ci; cột/index theo source; FK=0, CHECK=5
SELECT TABLE_NAME,ENGINE,TABLE_COLLATION FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_audit_logs';
SHOW COLUMNS FROM `ita_audit_logs`;
SHOW INDEX FROM `ita_audit_logs`;
SELECT CONSTRAINT_TYPE,COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='ita_audit_logs' GROUP BY CONSTRAINT_TYPE;
-- D. DÁN KẾT QUẢ: mã L5-004-03-ita_audit_logs.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Source: database/migrations/004_ita_operations.sql; SHA256=3efbb41b7f96b4965194594430633aa167f9b83299d54696414e6ed5a53354a6.
-- Chỉ lấy nguyên CREATE TABLE, bỏ session SET/USE của source; không đổi định nghĩa.
