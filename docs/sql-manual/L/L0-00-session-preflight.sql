-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; dự kiến infracore_local_uat.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Chạy lại bước này trên MỖI connection/tab LOCAL mới, không áp HOST.
-- Agent CHƯA CHẠY; không có SQL kết nối hoặc credential trong file.
-- A. TRƯỚC — chỉ đọc, cần version10.6.x, port3307 và đúng datadir instance mới.
SELECT DATABASE() AS schema_dang_chon,@@port AS server_port,VERSION() AS server_version,CURRENT_USER() AS account_thuc;
SELECT @@hostname AS server_host,@@datadir AS instance_datadir,@@SESSION.time_zone AS session_tz,@@SESSION.character_set_connection AS charset_hien_tai;
-- Kỳ vọng datadir D:/laragon/data/mariadb-10.6.28, không3306/host.
-- Trước tạo schema DATABASE() có thể NULL; sauL0-01 user bấm chọn schemaLOCAL.
-- B. LỆNH — chỉ chuẩn hóa session đang dùng, không cấu hình global.
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;
SET SESSION time_zone='+00:00';
-- C. SAU — chỉ đọc. Kỳ vọng charsetutf8mb4,collationutf8mb4_unicode_ci,tz+00:00.
SELECT DATABASE(),@@port,@@SESSION.character_set_connection,@@SESSION.collation_connection,@@SESSION.time_zone;
-- D. DÁN KẾT QUẢ: L0-00, schema/port/version/hostname/datadir đã lọc,
-- charset/tz vàstatus; khôngcredential. Saiđích thìDỪNG trước mọiDDL/DML.
