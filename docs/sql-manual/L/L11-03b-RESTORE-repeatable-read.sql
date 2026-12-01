-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Khôi phục globalRR đúngbaseline đãkhóa03a
-- Tài khoản: root local. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: đúnginstanceLOCAL đãtest, baseline03alàRR; dùngcảkhifaulttestlỗi; nếuinitialkhôngRRđãphảidừng03a
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT @@GLOBAL.tx_isolation,@@SESSION.tx_isolation,@@datadir;

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
SET GLOBAL TRANSACTION ISOLATION LEVEL REPEATABLE READ;

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: REPEATABLE-READ; mởconnectionmới kiểmSESSIONRR, gọi lạiHTTPdashboardthànhcông, khôngchỉrootSESSIONcũ
SELECT @@GLOBAL.tx_isolation AS global_expected_RR;
-- D. DÁN KẾT QUẢ: mã L11-03b-RESTORE-repeatable-read.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- KhôngđểGLOBALRCsaukếtthúc. KhôngchạyHOST. Khôngtuyênbốappđạt nếu chỉđổiGLOBALnhưngchưakiểmconnection/requestmới.
