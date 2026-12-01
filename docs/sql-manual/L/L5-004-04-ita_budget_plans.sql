-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Migration004: chỉ tạo ita_budget_plans
-- Tài khoản: setup/DDL. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: table_da_co=0; dependency ita_departments đã đúng source/InnoDB
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT COUNT(*) AS table_da_co FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_budget_plans';
SELECT TABLE_NAME,ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('ita_departments');

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
CREATE TABLE `ita_budget_plans` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `store_id` INT NOT NULL,
    `year` SMALLINT UNSIGNED NOT NULL,
    `department_id` BIGINT UNSIGNED NOT NULL,
    `planned_headcount_increase` INT UNSIGNED NOT NULL DEFAULT 0,
    `note` TEXT NULL,
    `status` ENUM('draft', 'finalized') NOT NULL DEFAULT 'draft',
    `calculation_snapshot_json` LONGTEXT NULL COMMENT 'Immutable inputs/results when finalized; application enforces freeze',
    `finalized_at` DATETIME NULL,
    `created_by` INT NOT NULL COMMENT 'Application-validated dc_users.id',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_ita_budget_department_year` (`store_id`, `year`, `department_id`),
    KEY `idx_ita_budget_department` (`store_id`, `department_id`, `year`),
    CONSTRAINT `fk_ita_budget_department` FOREIGN KEY (`store_id`, `department_id`)
        REFERENCES `ita_departments` (`store_id`, `id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `ck_ita_budget_store` CHECK (`store_id` > 0),
    CONSTRAINT `ck_ita_budget_year` CHECK (`year` BETWEEN 2000 AND 2200),
    CONSTRAINT `ck_ita_budget_snapshot` CHECK (`calculation_snapshot_json` IS NULL OR JSON_VALID(`calculation_snapshot_json`)),
    CONSTRAINT `ck_ita_budget_finalized` CHECK (
        (`status` = 'draft' AND `finalized_at` IS NULL)
        OR (`status` = 'finalized' AND `finalized_at` IS NOT NULL AND `calculation_snapshot_json` IS NOT NULL)
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: đúng1bảng InnoDB/utf8mb4_unicode_ci; cột/index theo source; FK=1, CHECK=4
SELECT TABLE_NAME,ENGINE,TABLE_COLLATION FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_budget_plans';
SHOW COLUMNS FROM `ita_budget_plans`;
SHOW INDEX FROM `ita_budget_plans`;
SELECT CONSTRAINT_TYPE,COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='ita_budget_plans' GROUP BY CONSTRAINT_TYPE;
-- D. DÁN KẾT QUẢ: mã L5-004-04-ita_budget_plans.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Source: database/migrations/004_ita_operations.sql; SHA256=3efbb41b7f96b4965194594430633aa167f9b83299d54696414e6ed5a53354a6.
-- Chỉ lấy nguyên CREATE TABLE, bỏ session SET/USE của source; không đổi định nghĩa.
