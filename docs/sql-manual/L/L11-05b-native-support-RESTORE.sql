-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Phase phụ nativeinactive cho browsermới, không tăngsốuser
-- Tài khoản: setup/DDL. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: đúngtest-support, status0; khôngtestwritekhác, khôiphụcbước05bluônsẵnsàng
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT id,username,status FROM dc_users WHERE id=900004 AND store_id=1;

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
UPDATE dc_users SET status=1 WHERE id=900004 AND store_id=1 AND username='test-support' AND status=0;

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: status1; đã phục hồi native test-support.
-- Không chạy lại phase native-inactive ở trạng thái này. Có thể kiểm login phục hồi
-- bằng test password riêng sau khi mọi mapping/grant/isolation đã được khôi phục.
SELECT id,username,status FROM dc_users WHERE id=900004 AND store_id=1;
-- D. DÁN KẾT QUẢ: mã L11-05b-native-support-RESTORE.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- NativecóthểMyISAM, UPDATEautocommitkhôngrollback. Userchạythủcôngriêng; browserkhôngSQL. Khônggửirowskhác hoặcpassword. KhôngchạytrongHOST.
