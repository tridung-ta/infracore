-- USER RUNS MANUALLY. Stop on any error.
-- BEFORE: zero matching rows, intended schema selected.
SELECT DATABASE() selected_schema;
SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_incident_limits';
-- COMMAND: DDL auto-commits. Stable limiter keys, no raw IP stored.
CREATE TABLE ita_incident_limits (
 store_id INT NOT NULL,
 limit_key CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 bucket_start BIGINT UNSIGNED NOT NULL,
 hits INT UNSIGNED NOT NULL,
 PRIMARY KEY(store_id,limit_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- AFTER: zero rows, InnoDB. Report schema/table/engine/count only.
SELECT COUNT(*) expected_zero FROM ita_incident_limits;
SHOW CREATE TABLE ita_incident_limits;
