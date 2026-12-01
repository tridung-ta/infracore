-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Readback sau mọi COMMIT seed
-- Tài khoản: setup/DDL. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: manual-six-assets-v1; không dùng LocalFixture.php cũ
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT setting_key,setting_value FROM ita_settings WHERE setting_key='_local_fixture_marker';

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
-- Không ghi; không tự tạo snapshot/draft ngân sách hoặc audit nghiệp vụ giả.

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: 4users/2depts/6assets/7tickets/13events/2licenses/2links;scopeA3/B3;permissions0 cho bài rolefallback
SELECT 'users' item,COUNT(*) n FROM dc_users UNION ALL SELECT 'departments',COUNT(*) FROM ita_departments UNION ALL SELECT 'assets',COUNT(*) FROM ita_assets UNION ALL SELECT 'tickets',COUNT(*) FROM ita_tickets UNION ALL SELECT 'events',COUNT(*) FROM ita_ticket_events UNION ALL SELECT 'licenses',COUNT(*) FROM ita_licenses UNION ALL SELECT 'network',COUNT(*) FROM ita_network_links;
SELECT department_id,COUNT(*) n FROM ita_assets GROUP BY department_id;
SELECT COUNT(*) AS perms_expected_0 FROM ita_user_permissions;
-- D. DÁN KẾT QUẢ: mã L10-11-final-readback.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Để xem ví dụ135.3triệu: UI chọn bộphậnB1002+loại2003, năm đánh giá đãchốt, kế hoạch tăng3người, đơn giá20triệu, lifespan5,units1.5,maintenance3triệu/3năm,contingency10%. Tạo draft/tính qua UI khi được phép; không ghi snapshot/finalizeSQL. Năm khác hoặc filterkhác không tự suy135.3triệu. CờcapabilitiesOFF cho browser baseline; cờON cần preset quyền riêng, không bật tự động từ bảng007rỗng.
