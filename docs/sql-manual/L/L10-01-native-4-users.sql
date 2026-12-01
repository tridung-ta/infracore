-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Tạo đúng4user GIẢ; có thể MyISAM nên KHÔNG hứa rollback
-- Tài khoản: setup/DDL. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: native_rows=0; đủ10cột base, id auto_increment, password chứaMD5 32ký tự, password_hash đủbcrypt; extra_bat_buoc_chua_ho_tro khôngrow; extra chỉallowlist đãreview
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT COLUMN_NAME,COLUMN_TYPE,IS_NULLABLE,COLUMN_DEFAULT,EXTRA FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='dc_users' ORDER BY ORDINAL_POSITION;
SELECT COLUMN_NAME AS extra_bat_buoc_chua_ho_tro FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='dc_users' AND IS_NULLABLE='NO' AND COLUMN_DEFAULT IS NULL AND EXTRA NOT LIKE '%auto_increment%' AND EXTRA NOT LIKE '%GENERATED%' AND COLUMN_NAME NOT IN ('id','store_id','username','email','fullname','status','password','password_hash','last_login','type') AND COLUMN_NAME NOT IN ('code','qrcode','active_2fa','address','tel','avatar','cell','properties','date_created');
SELECT COUNT(*) AS native_rows FROM dc_users;

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
SET @test_password='<<MAT_KHAU_TEST_GIA_12_64_ASCII>>';
SELECT GROUP_CONCAT(CONCAT('`',COLUMN_NAME,'`') ORDER BY ORDINAL_POSITION),GROUP_CONCAT(CASE COLUMN_NAME WHEN 'code' THEN '''''' WHEN 'qrcode' THEN '''''' WHEN 'active_2fa' THEN '0' WHEN 'address' THEN '''''' WHEN 'tel' THEN '''''' WHEN 'avatar' THEN '''''' WHEN 'cell' THEN '''''' WHEN 'properties' THEN '''a:0:{}''' WHEN 'date_created' THEN 'UTC_TIMESTAMP()' END ORDER BY ORDINAL_POSITION) INTO @extra_cols,@extra_values FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='dc_users' AND IS_NULLABLE='NO' AND COLUMN_DEFAULT IS NULL AND EXTRA NOT LIKE '%auto_increment%' AND EXTRA NOT LIKE '%GENERATED%' AND COLUMN_NAME NOT IN ('id','store_id','username','email','fullname','status','password','password_hash','last_login','type');
SET @native_sql=CONCAT('INSERT INTO dc_users (`id`,`store_id`,`username`,`email`,`fullname`,`status`,`password`,`password_hash`,`last_login`,`type`',IF(@extra_cols IS NULL,'',CONCAT(',',@extra_cols)),') VALUES (',
  '900001,1,''test-admin'',''test-admin@example.invalid'',''TEST admin'',1,',QUOTE(MD5(@test_password)),',',QUOTE(''),',',QUOTE('2000-01-01 00:00:00'),',1',IF(@extra_values IS NULL,'',CONCAT(',',@extra_values)),')');
PREPARE local_native FROM @native_sql; EXECUTE local_native; DEALLOCATE PREPARE local_native;
SET @native_sql=CONCAT('INSERT INTO dc_users (`id`,`store_id`,`username`,`email`,`fullname`,`status`,`password`,`password_hash`,`last_login`,`type`',IF(@extra_cols IS NULL,'',CONCAT(',',@extra_cols)),') VALUES (',
  '900002,1,''test-manager-a'',''test-manager-a@example.invalid'',''TEST manager-a'',1,',QUOTE(MD5(@test_password)),',',QUOTE(''),',',QUOTE('2000-01-01 00:00:00'),',1',IF(@extra_values IS NULL,'',CONCAT(',',@extra_values)),')');
PREPARE local_native FROM @native_sql; EXECUTE local_native; DEALLOCATE PREPARE local_native;
SET @native_sql=CONCAT('INSERT INTO dc_users (`id`,`store_id`,`username`,`email`,`fullname`,`status`,`password`,`password_hash`,`last_login`,`type`',IF(@extra_cols IS NULL,'',CONCAT(',',@extra_cols)),') VALUES (',
  '900003,1,''test-manager-b'',''test-manager-b@example.invalid'',''TEST manager-b'',1,',QUOTE(MD5(@test_password)),',',QUOTE(''),',',QUOTE('2000-01-01 00:00:00'),',1',IF(@extra_values IS NULL,'',CONCAT(',',@extra_values)),')');
PREPARE local_native FROM @native_sql; EXECUTE local_native; DEALLOCATE PREPARE local_native;
SET @native_sql=CONCAT('INSERT INTO dc_users (`id`,`store_id`,`username`,`email`,`fullname`,`status`,`password`,`password_hash`,`last_login`,`type`',IF(@extra_cols IS NULL,'',CONCAT(',',@extra_cols)),') VALUES (',
  '900004,1,''test-support'',''test-support@example.invalid'',''TEST support'',1,',QUOTE(MD5(@test_password)),',',QUOTE(''),',',QUOTE('2000-01-01 00:00:00'),',1',IF(@extra_values IS NULL,'',CONCAT(',',@extra_values)),')');
PREPARE local_native FROM @native_sql; EXECUTE local_native; DEALLOCATE PREPARE local_native;
SET @test_password=NULL,@native_sql=NULL;

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: đúng4id900001..900004, username test-admin/test-manager-a/test-manager-b/test-support,store1,status1,type1; n4
SELECT id,store_id,username,email,status,type FROM dc_users ORDER BY id;
SELECT COUNT(*) AS n FROM dc_users;
-- D. DÁN KẾT QUẢ: mã L10-01-native-4-users.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Chỉ password GIẢ mới user chọn; không gửi lại. Không dùng PASSWORD() MariaDB như bcryptPHP. Seed dùng nativeMD5+password_hash rỗng để loginPHP nâng cấp; không dùng credentialhost. Nếu lỗi sau1rowMyISAM: dừng, báo rows đã tạo, không retry/rollback giả/cleanup. DynamicSQL chỉ thêm cột bắt buộc allowlist; không SELECT @native_sql.
