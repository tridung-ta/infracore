# LOCAL ONLY — lưu fixture sạch ngay sau L10

Chỉ user thực hiện trên MariaDB 127.0.0.1:3307. Agent chưa chạy lệnh, không kết nối DB hoặc đọc credential. Thực hiện sau mọi COMMIT L10 và readback L10-11 đúng, **trước login/browser/L11/L12**. Dừng Apache/writer local; không động mysqld3306. Dump này có hash mật khẩu test, vẫn phải giữ private ngoài Git/webroot.

## A — Kiểm trước, chỉ đọc

Trong phiên HeidiSQL local bền vững, chọn schema fixture; chạy L10-11 và các SELECT điều kiện browser trong README. Kỳ vọng 4 users, 2 departments, 6 assets, 7 tickets, 13 events, 2 licenses, 2 links; scope 3/3. Kiểm audit/limiter rỗng trước lần login đầu. Kiểm engine dc_users: nếu MyISAM, transaction snapshot không bảo vệ bảng này; phải giữ mọi writer dừng suốt export. Không xuất mysql/system grants hoặc cấu hình host.

## B — Xuất cấu trúc + dữ liệu, chọn một cách

**HeidiSQL:** Tools → Export database as SQL; chỉ chọn schema fixture và 18 bảng ứng dụng; Structure + Data; output file mới `D:\laragon\private\fixture-clean-post-L10.sql`. Bỏ Create database/Drop database/Drop tables/Use database; không routines/events/triggers ngoài inventory. Không ghi đè dump có sẵn. Kiểm quyền thư mục chỉ tài khoản PC, không dùng nơi public.

**mariadb-dump.exe (tên thay thế mysqldump.exe trong gói MariaDB):** dùng đường dẫn thực trong `D:\laragon\bin\mysql\mariadb-10.6.28-winx64\bin\`. User xác nhận binary tồn tại. Ví dụ PowerShell sau chỉ là hướng dẫn, thay schema bằng tên vừa kiểm; `--password` hỏi tương tác, không đặt password trên command line:

```powershell
& 'D:\laragon\bin\mysql\mariadb-10.6.28-winx64\bin\mariadb-dump.exe' --protocol=tcp --host=127.0.0.1 --port=3307 --user=ita_local_setup --password --default-character-set=utf8mb4 --skip-lock-tables --skip-add-locks --skip-add-drop-table --skip-triggers --no-tablespaces --hex-blob --result-file='D:\laragon\private\fixture-clean-post-L10.sql' '<<SCHEMA_DANG_CHON>>'
```

Không dùng `--databases` (tránh CREATE DATABASE/USE). Với `--skip-lock-tables`, chỉ nhất quán khi writer đã dừng; không gọi đây là snapshot online. Nếu quyền/export lỗi thì dừng, không mở rộng grant để né. Không gửi dump cho agent.

## C — Kiểm sau

User kiểm exit code/export thành công, file không rỗng, 18 CREATE TABLE và dữ liệu đúng inventory; không CREATE DATABASE/USE/DROP/DEFINER/credential host. Dump do công cụ sinh có thể chứa SET SESSION ở đầu: khi import phải chạy **toàn bộ dump trong một phiên mariadb.exe/HeidiSQL**, không chia qua nhiều Go phpMyAdmin. Đây là artifact private user tạo, không phải file SQL agent đã kiểm hash. Tính SHA-256 bằng Get-FileHash, lưu metadata private cạnh dump. Readback nguồn vẫn như A; chỉ xác nhận khôi phục được sau khi import vào schema mới và kiểm readback, không chỉ từ exit code export.

## Chạy lại browser với schema MỚI, không DROP

1. Giữ nguyên schema cũ và kết quả lỗi. Chọn tên mới, ví dụ `infracore_local_uat_r02`; user tạo schema trống bằng bản sao L0-01, placeholder mới. Tạo/grant quyền theo L0/L9 cho schema mới, đúng hai principal, không grant toàn máy. Không chạy lại seed lên dữ liệu đã import.
2. Chọn schema mới trong HeidiSQL, kiểm DATABASE()/@@port và bảng=0; import dump sạch trong cùng phiên. Không dùng SOURCE/USE. DDL tự commit nên lỗi import thì dừng, không chạy lại lên schema dở hoặc xóa bảng; ghi errno và chọn schema mới khác sau khi review.
3. Đối chiếu inventory/engine/ID/count/marker theo L10-11 và README trên schema mới; kiểm grants runtime đúng schema mới. Không coi hash dump thay thế readback.
4. User dừng Apache; đổi **ITA_DB_NAME** trong vhost private sang schema mới, giữ host127.0.0.1/port3307; không đưa password vào tài liệu. Kiểm syntax và khởi động lại để worker nhận env mới. Không sửa PHP/.htaccess dự án.
5. Sao chép bài browser sang file private mới ngoài webroot. Sửa `c.schema` **và literal guard `c.schema!==...`** cùng tên mới; chuỗi `ack` phải là `Tôi tự chạy SQL và cho phép browser ghi fixture local infracore_local_uat_r02`. Giữ nguyên mọi assertion quyền/CSRF/version/payload và total6/scope3. Không sửa file test gốc để chấp nhận mọi schema.
6. User xác nhận mới bằng câu `Tôi xác nhận cho chạy trên DB local infracore_local_uat_r02`, chỉ rõ chính user chạy browser ghi fixture; câu này không tự hủy quy tắc agent không kết nối DB/dùng credential. Điền các cờ/test password trong bản private sau xác nhận. Chạy baseline trước L12; native-inactive sau baseline, user thực hiện L11-05a và luôn khôi phục bằng L11-05b.
7. Browser tạo audit/revision/limiter và nâng hash: schema sau test không còn sạch. Mỗi rerun dùng schema mới khác từ dump sạch, không reset/xóa dữ liệu cũ. Giữ kết quả thất bại ban đầu.

## D — Kết quả gửi lại

Chỉ gửi mã bước, schema/port, thời điểm, trạng thái writer, tool/version, exit code/errno, inventory/count trước/sau, SHA-256 và kết quả import/readback. Không gửi dump, password/hash, private env hoặc raw log nhạy cảm.
