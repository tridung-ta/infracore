-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Migration003: chỉ tạo ita_assignments
-- Tài khoản: setup/DDL. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: table_da_co=0; dependency ita_assets, ita_departments đã đúng source/InnoDB
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT COUNT(*) AS table_da_co FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_assignments';
SELECT TABLE_NAME,ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('ita_assets','ita_departments');

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
CREATE TABLE `ita_assignments` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `store_id` INT NOT NULL,
    `asset_id` BIGINT UNSIGNED NOT NULL,
    `to_user_id` INT NULL COMMENT 'Application-validated dc_users.id',
    `to_department_id` BIGINT UNSIGNED NULL,
    `assigned_by` INT NOT NULL COMMENT 'Application-validated dc_users.id',
    `assigned_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `due_return` DATE NULL,
    `returned_at` DATETIME NULL,
    `handover_no` VARCHAR(64) NOT NULL,
    `handover_file` VARCHAR(255) NULL COMMENT 'Relative private storage identifier, not a public URL',
    `acknowledged_by` INT NULL COMMENT 'Application-validated dc_users.id',
    `acknowledged_at` DATETIME NULL,
    `note` TEXT NULL,
    `active_asset_id` BIGINT UNSIGNED GENERATED ALWAYS AS (IF(`returned_at` IS NULL, `asset_id`, NULL)) STORED,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_ita_assignments_handover` (`store_id`, `handover_no`),
    UNIQUE KEY `uq_ita_assignments_active_asset` (`store_id`, `active_asset_id`),
    KEY `idx_ita_assignments_asset` (`store_id`, `asset_id`, `returned_at`, `assigned_at`),
    KEY `idx_ita_assignments_department` (`store_id`, `to_department_id`, `returned_at`),
    KEY `idx_ita_assignments_user` (`store_id`, `to_user_id`, `returned_at`),
    KEY `idx_ita_assignments_due` (`store_id`, `returned_at`, `due_return`),
    CONSTRAINT `fk_ita_assignments_asset` FOREIGN KEY (`store_id`, `asset_id`)
        REFERENCES `ita_assets` (`store_id`, `id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `fk_ita_assignments_department` FOREIGN KEY (`store_id`, `to_department_id`)
        REFERENCES `ita_departments` (`store_id`, `id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `ck_ita_assignments_store` CHECK (`store_id` > 0),
    CONSTRAINT `ck_ita_assignments_target` CHECK ((`to_user_id` IS NOT NULL) + (`to_department_id` IS NOT NULL) = 1),
    CONSTRAINT `ck_ita_assignments_handover` CHECK (CHAR_LENGTH(TRIM(`handover_no`)) > 0),
    CONSTRAINT `ck_ita_assignments_return` CHECK (`returned_at` IS NULL OR `returned_at` >= `assigned_at`),
    CONSTRAINT `ck_ita_assignments_due` CHECK (`due_return` IS NULL OR `due_return` >= DATE(`assigned_at`)),
    CONSTRAINT `ck_ita_assignments_ack` CHECK (
        (`acknowledged_by` IS NULL AND `acknowledged_at` IS NULL)
        OR (`acknowledged_by` IS NOT NULL AND `acknowledged_at` IS NOT NULL AND `acknowledged_at` >= `assigned_at`)
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: đúng1bảng InnoDB/utf8mb4_unicode_ci; cột/index theo source; FK=2, CHECK=6
SELECT TABLE_NAME,ENGINE,TABLE_COLLATION FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_assignments';
SHOW COLUMNS FROM `ita_assignments`;
SHOW INDEX FROM `ita_assignments`;
SELECT CONSTRAINT_TYPE,COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='ita_assignments' GROUP BY CONSTRAINT_TYPE;
-- D. DÁN KẾT QUẢ: mã L4-003-03-ita_assignments.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Source: database/migrations/003_ita_allocations_licenses.sql; SHA256=2d1ff7fcc99ff6730c7ccbf02215d33fa889ac260ba5708b8fdd187491ef2be4.
-- Chỉ lấy nguyên CREATE TABLE, bỏ session SET/USE của source; không đổi định nghĩa.
