# LOCAL ONLY — L1: xuất cấu trúc từ host, import vào LOCAL bằng user

Chưa chạy. Bước export host chỉ đọc cấu trúc, KHÔNG lấy rows/credential. Dùng phiên HOST riêng, kiểm DATABASE() hiển thị đúng host đã chọn; không lẫn tab LOCAL3307.

## A — trước, chỉ đọc trên HOST
```sql
SELECT DATABASE() AS schema_dang_chon, VERSION() AS version;
SHOW TABLE STATUS WHERE Name='dc_users';
SHOW COLUMNS FROM dc_users;
SHOW INDEX FROM dc_users;
```
Kỳ vọng bảng dc_users thực, ghi engine/cột/default/index; không SELECT hàng hoặc password/hash.

## B — thao tác GUI, không có SQL ghi trên HOST
phpMyAdmin: chọn riêng bảng dc_users → Export → Custom → SQL → chỉ Structure; bỏ Data, CREATE DATABASE, thêm lệnh đổi DB, triggers/routines/events. HeidiSQL: Export database as SQL, chọn riêng dc_users, Structure only, không Data/Database create. Lưu riêng ngoài Git trên D. Không gửi file chứa dữ liệu/hashes.

Mở file bằng editor và tìm/loại khỏi bản local: INSERT/REPLACE/UPDATE/DELETE, row data, DEFINER, CREATE DATABASE, lệnh đổi schema, DROP/TRUNCATE/IF NOT EXISTS và SET liên quan host. Không bỏ âm thầm engine/index/column default. Bản import chỉ đúng một CREATE TABLE dc_users nguyên cấu trúc đã review. Nếu cột bắt buộc extra hoặc width không khớp, dừng và gửi CHỈ danh sách cột/type/default/engine, không credential.

## C — trước và sau import LOCAL
Trên LOCAL3307, bấm chọn schema mới:
```sql
SELECT DATABASE(),@@port,VERSION();
SELECT COUNT(*) AS bang_da_co FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='dc_users';
```
Kỳ vọng0. Copy riêng CREATE TABLE đã kiểm vào GUI. DDL lỗi: DỪNG, không retry hay đổi engine.
```sql
SELECT DATABASE(),@@port;
SHOW COLUMNS FROM dc_users;
SHOW INDEX FROM dc_users;
SELECT ENGINE,TABLE_COLLATION FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='dc_users';
SELECT COUNT(*) AS rows_expected_0 FROM dc_users;
```
Kỳ vọng0rows, cột/index/engine khớp cấu trúc xuất. Các migration005–007 KHÔNG bổ sung password_hash/last_login/type vào native; nếu thiếu, dừng để soạn thay đổi riêng, không ALTER tự đoán.

## D — kết quả gửi lại
Gửi L1: schema/port/version, tên cột/type/default, engine và rowcount0, status/error. Không gửi rows/password/hash hoặc nội dung file private.
