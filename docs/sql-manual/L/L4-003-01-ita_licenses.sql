-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Migration003: chỉ tạo ita_licenses
-- Tài khoản: setup/DDL. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: table_da_co=0; dependency không có bảng ngoài đã đúng source/InnoDB
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT COUNT(*) AS table_da_co FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_licenses';

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
CREATE TABLE `ita_licenses` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `store_id` INT NOT NULL,
    `software_name` VARCHAR(200) NOT NULL,
    `vendor` VARCHAR(200) NULL,
    `license_key_enc` TEXT NULL COMMENT 'Authenticated ciphertext only; never plaintext',
    `license_type` ENUM('per_device', 'per_user', 'per_department') NOT NULL,
    `total_seats` INT UNSIGNED NOT NULL,
    `start_date` DATE NULL,
    `expire_date` DATE NULL,
    `cost` DECIMAL(18,2) NULL COMMENT 'VND',
    `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
    `created_by` INT NOT NULL COMMENT 'Application-validated dc_users.id',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_ita_licenses_store_id` (`store_id`, `id`),
    KEY `idx_ita_licenses_expiry` (`store_id`, `status`, `expire_date`, `id`),
    CONSTRAINT `ck_ita_licenses_store` CHECK (`store_id` > 0),
    CONSTRAINT `ck_ita_licenses_name` CHECK (CHAR_LENGTH(TRIM(`software_name`)) > 0),
    CONSTRAINT `ck_ita_licenses_seats` CHECK (`total_seats` > 0),
    CONSTRAINT `ck_ita_licenses_cost` CHECK (`cost` IS NULL OR `cost` >= 0),
    CONSTRAINT `ck_ita_licenses_dates` CHECK (`start_date` IS NULL OR `expire_date` IS NULL OR `expire_date` >= `start_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: đúng1bảng InnoDB/utf8mb4_unicode_ci; cột/index theo source; FK=0, CHECK=5
SELECT TABLE_NAME,ENGINE,TABLE_COLLATION FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_licenses';
SHOW COLUMNS FROM `ita_licenses`;
SHOW INDEX FROM `ita_licenses`;
SELECT CONSTRAINT_TYPE,COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='ita_licenses' GROUP BY CONSTRAINT_TYPE;
-- D. DÁN KẾT QUẢ: mã L4-003-01-ita_licenses.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Source: database/migrations/003_ita_allocations_licenses.sql; SHA256=2d1ff7fcc99ff6730c7ccbf02215d33fa889ac260ba5708b8fdd187491ef2be4.
-- Chỉ lấy nguyên CREATE TABLE, bỏ session SET/USE của source; không đổi định nghĩa.
