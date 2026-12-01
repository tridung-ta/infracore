-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Sự kiện lịch sử hợp lệ theo CHECK
-- Tài khoản: setup/DDL. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: events0,tickets7
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT COUNT(*) n FROM ita_ticket_events; SELECT COUNT(*) n FROM ita_tickets;

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
START TRANSACTION;
INSERT INTO ita_ticket_events(store_id,ticket_id,from_status,to_status,user_id,created_at) SELECT store_id,id,NULL,'pending',900001,opened_at FROM ita_tickets WHERE store_id=1 AND id IN (4001,4002,4003,4011,4012,4013,4020);
INSERT INTO ita_ticket_events(store_id,ticket_id,from_status,to_status,user_id,created_at) SELECT store_id,id,'pending','resolved',technician_id,resolved_at FROM ita_tickets WHERE store_id=1 AND id IN (4001,4002,4003,4011,4012,4013);

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: tổng13event,6phiếu*2+pending*1
SELECT ticket_id,COUNT(*) n FROM ita_ticket_events GROUP BY ticket_id ORDER BY ticket_id;
-- D. DÁN KẾT QUẢ: mã L10-08-ticket-events.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- SAU C: chỉ khi mọi kết quả đúng, chạy riêng COMMIT; để chốt. Nếu có lỗi/bất ngờ, chạy riêng ROLLBACK; trên CÙNG connection; không chạy tiếp file sau.
-- COMMIT;
-- ROLLBACK;
