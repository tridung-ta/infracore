-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Sáu tài sản, mỗi bộ phận3
-- Tài khoản: setup/DDL. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: assets0,categories5; chọn năm đánh giá/ngày giả hợp lệ (ví dụ2026/2026-11-02)
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT COUNT(*) n FROM ita_assets; SELECT COUNT(*) n FROM ita_asset_categories;

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
START TRANSACTION;
SET @fixture_year=<<NAM_DANH_GIA>>; SET @fixture_day=CAST('<<NGAY_GIA_YYYY_MM_DD>>' AS DATE);
INSERT INTO ita_assets(id,store_id,asset_code,category_id,name,purchase_date,purchase_price,department_id,status,created_by) VALUES
(3001,1,'TEST-3001',2001,'TEST Asset 3001',DATE_SUB(@fixture_day,INTERVAL 2 YEAR),20000000,1001,'in_use',900001),
(3002,1,'TEST-3002',2001,'TEST Asset 3002',DATE_SUB(@fixture_day,INTERVAL 2 YEAR),20000000,1001,'in_use',900001),
(3003,1,'TEST-3003',2002,'TEST Asset 3003',DATE_SUB(@fixture_day,INTERVAL 2 YEAR),20000000,1001,'in_use',900001),
(3004,1,'TEST-3004',2001,'TEST Asset 3004',DATE_SUB(@fixture_day,INTERVAL 2 YEAR),20000000,1002,'in_use',900001),
(3005,1,'TEST-3005',2002,'TEST Asset 3005',DATE_SUB(@fixture_day,INTERVAL 2 YEAR),20000000,1002,'maintenance',900001),
(3006,1,'TEST-3006',2003,'TEST Asset 3006',STR_TO_DATE(CONCAT(@fixture_year-10,'-01-01'),'%Y-%m-%d'),20000000,1002,'in_use',900001);

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: tổng6,A3/B3;3006category2003giá20triệu/tuổi10năm;3005maintenance
SELECT department_id,COUNT(*) n FROM ita_assets GROUP BY department_id; SELECT id,category_id,status,purchase_date FROM ita_assets ORDER BY id;
-- D. DÁN KẾT QUẢ: mã L10-06-assets.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- SAU C: chỉ khi mọi kết quả đúng, chạy riêng COMMIT; để chốt. Nếu có lỗi/bất ngờ, chạy riêng ROLLBACK; trên CÙNG connection; không chạy tiếp file sau.
-- COMMIT;
-- ROLLBACK;
