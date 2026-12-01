-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Mapping4user và scope3user
-- Tài khoản: setup/DDL. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: cảhai0, native4/dept2 đãcommit
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT COUNT(*) n FROM ita_user_roles; SELECT COUNT(*) n FROM ita_user_scopes;

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
START TRANSACTION;
INSERT INTO ita_user_roles(store_id,user_id,role) VALUES (1,900001,'admin_it'),(1,900002,'system_manager'),(1,900003,'system_manager'),(1,900004,'support_technician');
INSERT INTO ita_user_scopes(store_id,user_id,department_id) VALUES (1,900002,1001),(1,900003,1002),(1,900004,1001);

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: roles4,scope3; managerA/support=A,managerB=B,adminstore
SELECT user_id,role,enabled,auth_revision FROM ita_user_roles ORDER BY user_id; SELECT user_id,department_id,active FROM ita_user_scopes ORDER BY user_id;
-- D. DÁN KẾT QUẢ: mã L10-03-roles-scopes.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- SAU C: chỉ khi mọi kết quả đúng, chạy riêng COMMIT; để chốt. Nếu có lỗi/bất ngờ, chạy riêng ROLLBACK; trên CÙNG connection; không chạy tiếp file sau.
-- COMMIT;
-- ROLLBACK;
