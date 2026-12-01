-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Bảy phiếu và lịch sử3năm ngân sách
-- Tài khoản: setup/DDL. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: tickets0,assets6; dùng đúng năm/ngày đã chọnL10-06, không dựa sessiontab khác
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT COUNT(*) n FROM ita_tickets; SELECT COUNT(*) n FROM ita_assets;

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
START TRANSACTION;
SET @fixture_year=<<NAM_DANH_GIA>>; SET @fixture_day=CAST('<<NGAY_GIA_YYYY_MM_DD>>' AS DATE);
INSERT INTO ita_tickets(id,store_id,ticket_no,asset_id,type,reported_by,technician_id,issue,status,opened_at,resolved_at,handled_date,cost) VALUES
(4001,1,'TEST-TICKET-4001',3002,'repair',900001,900004,'TEST fixture','resolved',DATE_SUB(@fixture_day,INTERVAL 60 DAY),DATE_ADD(DATE_SUB(@fixture_day,INTERVAL 60 DAY),INTERVAL 1 HOUR),DATE_SUB(@fixture_day,INTERVAL 60 DAY),1000000),
(4002,1,'TEST-TICKET-4002',3002,'repair',900001,900004,'TEST fixture','resolved',DATE_SUB(@fixture_day,INTERVAL 120 DAY),DATE_ADD(DATE_SUB(@fixture_day,INTERVAL 120 DAY),INTERVAL 1 HOUR),DATE_SUB(@fixture_day,INTERVAL 120 DAY),1000000),
(4003,1,'TEST-TICKET-4003',3002,'repair',900001,900004,'TEST fixture','resolved',DATE_SUB(@fixture_day,INTERVAL 180 DAY),DATE_ADD(DATE_SUB(@fixture_day,INTERVAL 180 DAY),INTERVAL 1 HOUR),DATE_SUB(@fixture_day,INTERVAL 180 DAY),1000000),
(4011,1,'TEST-TICKET-4011',3006,'repair',900001,900001,'TEST budget history','resolved',STR_TO_DATE(CONCAT(@fixture_year-1,'-07-15 03:00:00'),'%Y-%m-%d %H:%i:%s'),DATE_ADD(STR_TO_DATE(CONCAT(@fixture_year-1,'-07-15 03:00:00'),'%Y-%m-%d %H:%i:%s'),INTERVAL 1 HOUR),DATE(STR_TO_DATE(CONCAT(@fixture_year-1,'-07-15 03:00:00'),'%Y-%m-%d %H:%i:%s')),3000000),
(4012,1,'TEST-TICKET-4012',3006,'periodic',900001,900001,'TEST budget history','resolved',STR_TO_DATE(CONCAT(@fixture_year-2,'-07-15 03:00:00'),'%Y-%m-%d %H:%i:%s'),DATE_ADD(STR_TO_DATE(CONCAT(@fixture_year-2,'-07-15 03:00:00'),'%Y-%m-%d %H:%i:%s'),INTERVAL 1 HOUR),DATE(STR_TO_DATE(CONCAT(@fixture_year-2,'-07-15 03:00:00'),'%Y-%m-%d %H:%i:%s')),3000000),
(4013,1,'TEST-TICKET-4013',3006,'repair',900001,900001,'TEST budget history','resolved',STR_TO_DATE(CONCAT(@fixture_year-3,'-07-15 03:00:00'),'%Y-%m-%d %H:%i:%s'),DATE_ADD(STR_TO_DATE(CONCAT(@fixture_year-3,'-07-15 03:00:00'),'%Y-%m-%d %H:%i:%s'),INTERVAL 1 HOUR),DATE(STR_TO_DATE(CONCAT(@fixture_year-3,'-07-15 03:00:00'),'%Y-%m-%d %H:%i:%s')),3000000),
(4020,1,'TEST-TICKET-4020',3005,'periodic',900001,900001,'TEST pending','pending',@fixture_day,NULL,NULL,0);

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: 7phiếu,6resolved+1pending;3006có3năm lịch hoàn chỉnh*3triệu
SELECT id,asset_id,status,opened_at,resolved_at,cost FROM ita_tickets ORDER BY id;
-- D. DÁN KẾT QUẢ: mã L10-07-tickets.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- SAU C: chỉ khi mọi kết quả đúng, chạy riêng COMMIT; để chốt. Nếu có lỗi/bất ngờ, chạy riêng ROLLBACK; trên CÙNG connection; không chạy tiếp file sau.
-- COMMIT;
-- ROLLBACK;
