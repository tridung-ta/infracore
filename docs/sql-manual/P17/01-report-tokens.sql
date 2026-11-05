-- USER RUNS MANUALLY. Agent has not executed this file. Stop on any error.
-- BEFORE: select intended schema in UI; verify name yourself, MariaDB 10.6+, assets InnoDB.
SELECT DATABASE() selected_schema, VERSION() server_version;
SELECT TABLE_NAME,ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('ita_assets','ita_asset_report_tokens');
-- Expected: ita_assets InnoDB only. Confirm unique(store_id,id) with SHOW INDEX before continuing.
SHOW INDEX FROM ita_assets;
-- COMMAND: DDL auto-commits; no transaction rollback protection.
CREATE TABLE ita_asset_report_tokens (
 id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
 store_id INT NOT NULL,
 asset_id BIGINT UNSIGNED NOT NULL,
 token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 public_code VARCHAR(64) NOT NULL,
 public_name VARCHAR(200) NOT NULL,
 active TINYINT NOT NULL DEFAULT 1,
 issued_by INT NOT NULL,
 issued_department_id BIGINT UNSIGNED NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(id), UNIQUE KEY uq_report_token_hash(token_hash),
 UNIQUE KEY uq_report_token_store(store_id,id),
 KEY idx_report_token_asset(store_id,asset_id,active),
 CONSTRAINT fk_report_token_asset FOREIGN KEY(store_id,asset_id) REFERENCES ita_assets(store_id,id),
 CONSTRAINT ck_report_token_active CHECK(active IN(0,1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- AFTER: one empty InnoDB table. Report schema/version/table/engine/count, no token or private data.
SELECT COUNT(*) expected_zero FROM ita_asset_report_tokens;
SHOW CREATE TABLE ita_asset_report_tokens;
