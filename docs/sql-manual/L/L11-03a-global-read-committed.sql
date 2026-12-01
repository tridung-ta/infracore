-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Isolationfault toàninstanceLOCAL RIÊNG, khôngHOST/3306
-- Tài khoản: root local. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: globalREPEATABLE-READvàđúngdatadirD:/laragon/data/mariadb-10.6.28;instancekhôngappkhác; dừngwrite,sẵn03brestore; rootcóquyềnGLOBAL
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT @@GLOBAL.tx_isolation AS global_isolation,@@SESSION.tx_isolation AS session_isolation,@@datadir AS instance_datadir;

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
SET GLOBAL TRANSACTION ISOLATION LEVEL READ COMMITTED;

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: globalREAD-COMMITTED; sessionrootcũ cóthểvẫnRR—khôngdùngsessionnàyđểkếtluậnapp
SELECT @@GLOBAL.tx_isolation AS global_isolation,@@SESSION.tx_isolation AS session_cu_khong_doi;
-- D. DÁN KẾT QUẢ: mã L11-03a-global-read-committed.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Mởconnection mới để SELECT @@SESSION.tx_isolation=READ-COMMITTED; requestHTTPmới dùngruntimeapp khôngpersistent theoItaDb. UI dashboard/report/forecastkỳvọng503trướcSnapshot, khôngghinghiệpvụ. ChưaHTTPthìghiCHƯAKIỂM. TrongfinallyLUÔN03b. Khôngsửaconfigpersist/mysqlservice hoặcguardđểné503.
