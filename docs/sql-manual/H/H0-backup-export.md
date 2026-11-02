# HOST ONLY — H0: backup trước khi sẵn sàng deploy

Chỉ DB HOST dung_infracore do user chọn qua GUI; chưa chạy. Không seed, cấp/thu quyền, CHECK sai, đổi isolation hoặc load trên host.

## A — kiểm trước, chỉ đọc
```sql
SELECT DATABASE() AS schema_dang_chon,VERSION() AS version,@@hostname AS server_host;
SELECT TABLE_NAME,ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() ORDER BY TABLE_NAME;
```
User xác nhận đúng host/schema, quyền Export và cửa sổ dừng writer nếu có MyISAM. Không coi transaction snapshot là đủ bảo vệ MyISAM.

## B — thao tác GUI Export, không SQL ghi

Export đầy đủ Structure + Data cho bản backup PRIVATE; giữ charset/index/FK/engine. Kiểm tùy chọn nhất quán theo engine; ghi thời điểm source/DB và sao lưu source/config riêng. Lưu ngoài Git/webroot trên D; không gửi backup/dữ liệu thật/credential cho agent. Không import lại lên host để thử; kiểm phục hồi là lượt riêng cần duyệt.

## C — kiểm sau, không SQL ghi

Kiểm file đã tải: kích thước khác0, mở được nếu nén, SHA-256 tự tính; đủ bảng/dữ liệu theo tùy chọn, không bị cắt do timeout. Giữ xác nhận Export và lịch writer, không gọi đó là restore đã test. Kiểm đúng tab:

```sql
SELECT DATABASE() AS schema_sau_export,VERSION() AS version;
SELECT COUNT(*) AS so_bang FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_TYPE='BASE TABLE';
```

Kỳ vọng cùng schema/version, số bảng khớp bản export và kiểm trước. Khác kỳ vọng: dừng trước H2.

## D — gửi lại
Gửi H0: môi trường, thời điểm, status, size/hash, số bảng/engine và phần backup chưa kiểm. Không gửi SQL data/password/key/config.
