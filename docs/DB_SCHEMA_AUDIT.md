# Khảo sát metadata DB dung_infracore

Trong phpMyAdmin chọn dung_infracore, mở tab SQL và chạy các SELECT dưới đây. Chỉ lấy metadata bảng/cột/index, không đọc mật khẩu, key hoặc bản ghi nghiệp vụ. Gửi kết quả hoặc xuất cấu trúc schema (chỉ cấu trúc, không dữ liệu) để đối chiếu code.

## Xác nhận môi trường

```sql
SELECT DATABASE() AS selected_database, VERSION() AS server_version;
```

## Engine và collation toàn schema

```sql
SELECT TABLE_NAME, TABLE_TYPE, ENGINE, TABLE_COLLATION
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'dung_infracore'
ORDER BY TABLE_NAME;
```

## Cột của bảng user và phân quyền hiện có

```sql
SELECT TABLE_NAME, COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE,
       COLUMN_KEY, EXTRA, COLLATION_NAME
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = 'dung_infracore'
  AND (TABLE_NAME IN ('dc_users', 'dc_pm_roles', 'dc_pm_user_roles',
                     'dc_pm_departments', 'dc_trackings', 'dc_store_users')
       OR TABLE_NAME LIKE 'ita\_%')
ORDER BY TABLE_NAME, ORDINAL_POSITION;
```

## Chỉ mục tương ứng

```sql
SELECT TABLE_NAME, INDEX_NAME, NON_UNIQUE, SEQ_IN_INDEX,
       COLUMN_NAME, INDEX_TYPE
FROM information_schema.STATISTICS
WHERE TABLE_SCHEMA = 'dung_infracore'
  AND (TABLE_NAME IN ('dc_users', 'dc_pm_roles', 'dc_pm_user_roles',
                     'dc_pm_departments', 'dc_trackings', 'dc_store_users')
       OR TABLE_NAME LIKE 'ita\_%')
ORDER BY TABLE_NAME, INDEX_NAME, SEQ_IN_INDEX;
```

Tên bảng trong danh sách là ứng viên từ code, không khẳng định tồn tại. Kết quả inventory sẽ xác định bảng cần khảo sát bổ sung. Không chạy migration hoặc seed ở bước này. Backup đầy đủ lưu ngoài repo phải được xác nhận trước bước ghi DB.