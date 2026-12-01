-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Từ6lên5000tài sản giả, chỉmột lần
-- Tài khoản: setup/DDL. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: 6assets,PDF0,markerđúng,collision0; không UIcreate trướcload; không đangtestaudit/isolation; các bảngInnoDB
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT COUNT(*) assets_expected_6 FROM ita_assets; SELECT COUNT(*) pdf_expected_0 FROM ita_assets WHERE category_id=2005; SELECT setting_value FROM ita_settings WHERE setting_key='_local_fixture_marker'; SELECT COUNT(*) collisions_expected_0 FROM ita_assets WHERE id BETWEEN 100001 AND 104994; SELECT COUNT(*) collisions_expected_0 FROM ita_tickets WHERE id BETWEEN 200001 AND 204994;

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
START TRANSACTION;
SET @fixture_day=CAST('<<NGAY_GIA_YYYY_MM_DD>>' AS DATE);
INSERT INTO ita_assets(id,store_id,asset_code,category_id,name,purchase_date,purchase_price,department_id,status,created_by)
SELECT 100000+n,1,CONCAT('TEST-',100000+n),IF(n<=500,2005,2001),CONCAT('TEST Asset ',100000+n),DATE_SUB(@fixture_day,INTERVAL 2 YEAR),20000000,IF(n<=500 OR MOD(n,2)=1,1001,1002),'in_use',900001
FROM (SELECT a.d*1000+b.d*100+c.d*10+d.d AS n FROM (SELECT 0 d UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) a CROSS JOIN (SELECT 0 d UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) b CROSS JOIN (SELECT 0 d UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) c CROSS JOIN (SELECT 0 d UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) d) q WHERE n BETWEEN 1 AND 4994;
INSERT INTO ita_tickets(id,store_id,ticket_no,asset_id,type,reported_by,technician_id,issue,status,opened_at,resolved_at,handled_date,cost)
SELECT 200000+(id-100000),1,CONCAT('TEST-TICKET-',200000+(id-100000)),id,'repair',900001,900001,'TEST load fixture','resolved',DATE_SUB(@fixture_day,INTERVAL 30 DAY),DATE_ADD(DATE_SUB(@fixture_day,INTERVAL 30 DAY),INTERVAL 1 HOUR),DATE_SUB(@fixture_day,INTERVAL 30 DAY),100000
FROM ita_assets WHERE id BETWEEN 100001 AND 104994 AND MOD(id-100000,10)=0;
INSERT INTO ita_ticket_events(store_id,ticket_id,from_status,to_status,user_id,created_at)
SELECT 1,id,NULL,'pending',900001,opened_at FROM ita_tickets WHERE id BETWEEN 200001 AND 204994;
INSERT INTO ita_ticket_events(store_id,ticket_id,from_status,to_status,user_id,created_at)
SELECT 1,id,'pending','resolved',900001,resolved_at FROM ita_tickets WHERE id BETWEEN 200001 AND 204994;

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: assets5000/pdf500/added4994/tickets506/events1011; chưa COMMIT nếu bất kỳ số nào khác
SELECT COUNT(*) assets_expected_5000 FROM ita_assets; SELECT COUNT(*) pdf_expected_500 FROM ita_assets WHERE category_id=2005 AND department_id=1001; SELECT COUNT(*) added_expected_4994 FROM ita_assets WHERE id BETWEEN 100001 AND 104994; SELECT COUNT(*) tickets_expected_506 FROM ita_tickets; SELECT COUNT(*) events_expected_1011 FROM ita_ticket_events;
-- D. DÁN KẾT QUẢ: mã L12-01-load-to-5000.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- SAU C: chỉ khi mọi kết quả đúng, chạy riêng COMMIT; để chốt. Nếu có lỗi/bất ngờ, chạy riêng ROLLBACK; trên CÙNG connection; không chạy tiếp file sau.
-- COMMIT;
-- ROLLBACK;
-- Không chạy baseline browser6asset sauload. Không chạy hai lần hoặc xóađểreset. File ngắn dùng deriveddigits không phụ thuộc seq engine/max_recursive_iterations; UI forecast/network cócap riêng, khônggỡguard vì dữliệu5000.
