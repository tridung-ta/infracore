-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Năm loại giả
-- Tài khoản: setup/DDL. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: n0
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT COUNT(*) n FROM ita_asset_categories;

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
START TRANSACTION;
INSERT INTO ita_asset_categories(id,store_id,code,name,is_software,default_lifespan_years,maintenance_cycle_months,default_replacement_cost) VALUES
(2001,1,'TEST-COMPUTER','TEST COMPUTER',0,5,12,20000000),
(2002,1,'TEST-NETWORK','TEST NETWORK',0,8,12,20000000),
(2003,1,'TEST-BUDGET','TEST BUDGET',0,5,12,20000000),
(2004,1,'TEST-SOFTWARE','TEST SOFTWARE',1,5,12,20000000),
(2005,1,'TEST-PDF-500','TEST PDF-500',0,5,12,20000000);

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: 5loại2001..2005
SELECT id,code,is_software FROM ita_asset_categories ORDER BY id;
-- D. DÁN KẾT QUẢ: mã L10-04-categories.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- SAU C: chỉ khi mọi kết quả đúng, chạy riêng COMMIT; để chốt. Nếu có lỗi/bất ngờ, chạy riêng ROLLBACK; trên CÙNG connection; không chạy tiếp file sau.
-- COMMIT;
-- ROLLBACK;
