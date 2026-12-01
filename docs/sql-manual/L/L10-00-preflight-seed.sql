-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Khóa fixture rỗng trước mọi ghi
-- Tài khoản: setup/DDL. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: đúng18bảng dc_users+17ita_, ITA InnoDB, khôngtrigger/view; chưa UI/login/test ghi vào fixture
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT TABLE_NAME,ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() ORDER BY TABLE_NAME;
SELECT TRIGGER_NAME FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA=DATABASE();

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
-- Không có SQL ghi ở bước này. Không reset nếu đã có dữ liệu.

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: mọi count0; không dùng CSV/dump host; L10 sau chạy đúngmột lần
SELECT 'dc_users' AS table_name,COUNT(*) AS n FROM dc_users UNION ALL SELECT 'ita_departments' AS table_name,COUNT(*) AS n FROM `ita_departments` UNION ALL SELECT 'ita_asset_categories' AS table_name,COUNT(*) AS n FROM `ita_asset_categories` UNION ALL SELECT 'ita_settings' AS table_name,COUNT(*) AS n FROM `ita_settings` UNION ALL SELECT 'ita_assets' AS table_name,COUNT(*) AS n FROM `ita_assets` UNION ALL SELECT 'ita_licenses' AS table_name,COUNT(*) AS n FROM `ita_licenses` UNION ALL SELECT 'ita_license_allocations' AS table_name,COUNT(*) AS n FROM `ita_license_allocations` UNION ALL SELECT 'ita_assignments' AS table_name,COUNT(*) AS n FROM `ita_assignments` UNION ALL SELECT 'ita_tickets' AS table_name,COUNT(*) AS n FROM `ita_tickets` UNION ALL SELECT 'ita_ticket_events' AS table_name,COUNT(*) AS n FROM `ita_ticket_events` UNION ALL SELECT 'ita_audit_logs' AS table_name,COUNT(*) AS n FROM `ita_audit_logs` UNION ALL SELECT 'ita_budget_plans' AS table_name,COUNT(*) AS n FROM `ita_budget_plans` UNION ALL SELECT 'ita_import_batches' AS table_name,COUNT(*) AS n FROM `ita_import_batches` UNION ALL SELECT 'ita_user_roles' AS table_name,COUNT(*) AS n FROM `ita_user_roles` UNION ALL SELECT 'ita_user_scopes' AS table_name,COUNT(*) AS n FROM `ita_user_scopes` UNION ALL SELECT 'ita_login_limits' AS table_name,COUNT(*) AS n FROM `ita_login_limits` UNION ALL SELECT 'ita_network_links' AS table_name,COUNT(*) AS n FROM `ita_network_links` UNION ALL SELECT 'ita_user_permissions' AS table_name,COUNT(*) AS n FROM `ita_user_permissions`;
-- D. DÁN KẾT QUẢ: mã L10-00-preflight-seed.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Seed SQL này hỗ trợ007; KHÔNG gọi script LocalFixture cũ vì guard của script chỉ nhận17bảng trước007.
