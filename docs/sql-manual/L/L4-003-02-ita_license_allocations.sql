-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Migration003: chỉ tạo ita_license_allocations
-- Tài khoản: setup/DDL. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: table_da_co=0; dependency ita_assets, ita_departments, ita_licenses đã đúng source/InnoDB
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT COUNT(*) AS table_da_co FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_license_allocations';
SELECT TABLE_NAME,ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('ita_assets','ita_departments','ita_licenses');

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
CREATE TABLE `ita_license_allocations` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `store_id` INT NOT NULL,
    `license_id` BIGINT UNSIGNED NOT NULL,
    `asset_id` BIGINT UNSIGNED NULL,
    `user_id` INT NULL COMMENT 'Application-validated dc_users.id',
    `department_id` BIGINT UNSIGNED NULL,
    `allocated_by` INT NOT NULL COMMENT 'Application-validated dc_users.id',
    `allocated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `released_at` DATETIME NULL,
    `active_asset_id` BIGINT UNSIGNED GENERATED ALWAYS AS (IF(`released_at` IS NULL, `asset_id`, NULL)) STORED,
    `active_user_id` INT GENERATED ALWAYS AS (IF(`released_at` IS NULL, `user_id`, NULL)) STORED,
    `active_department_id` BIGINT UNSIGNED GENERATED ALWAYS AS (IF(`released_at` IS NULL, `department_id`, NULL)) STORED,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_ita_license_active_asset` (`store_id`, `license_id`, `active_asset_id`),
    UNIQUE KEY `uq_ita_license_active_user` (`store_id`, `license_id`, `active_user_id`),
    UNIQUE KEY `uq_ita_license_active_department` (`store_id`, `license_id`, `active_department_id`),
    KEY `idx_ita_license_allocations_license` (`store_id`, `license_id`, `released_at`),
    KEY `idx_ita_license_allocations_asset` (`store_id`, `asset_id`, `released_at`),
    KEY `idx_ita_license_allocations_user` (`store_id`, `user_id`, `released_at`),
    KEY `idx_ita_license_allocations_department` (`store_id`, `department_id`, `released_at`),
    CONSTRAINT `fk_ita_allocations_license` FOREIGN KEY (`store_id`, `license_id`)
        REFERENCES `ita_licenses` (`store_id`, `id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `fk_ita_allocations_asset` FOREIGN KEY (`store_id`, `asset_id`)
        REFERENCES `ita_assets` (`store_id`, `id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `fk_ita_allocations_department` FOREIGN KEY (`store_id`, `department_id`)
        REFERENCES `ita_departments` (`store_id`, `id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `ck_ita_allocations_store` CHECK (`store_id` > 0),
    CONSTRAINT `ck_ita_allocations_target` CHECK (
        (`asset_id` IS NOT NULL) + (`user_id` IS NOT NULL) + (`department_id` IS NOT NULL) = 1
    ),
    CONSTRAINT `ck_ita_allocations_dates` CHECK (`released_at` IS NULL OR `released_at` >= `allocated_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: đúng1bảng InnoDB/utf8mb4_unicode_ci; cột/index theo source; FK=3, CHECK=3
SELECT TABLE_NAME,ENGINE,TABLE_COLLATION FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_license_allocations';
SHOW COLUMNS FROM `ita_license_allocations`;
SHOW INDEX FROM `ita_license_allocations`;
SELECT CONSTRAINT_TYPE,COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='ita_license_allocations' GROUP BY CONSTRAINT_TYPE;
-- D. DÁN KẾT QUẢ: mã L4-003-02-ita_license_allocations.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Source: database/migrations/003_ita_allocations_licenses.sql; SHA256=2d1ff7fcc99ff6730c7ccbf02215d33fa889ac260ba5708b8fdd187491ef2be4.
-- Chỉ lấy nguyên CREATE TABLE, bỏ session SET/USE của source; không đổi định nghĩa.
