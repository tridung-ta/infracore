# DB local — kế hoạch bring-up để duyệt, CHƯA CHẠY

**Điều chỉnh02/11/2026:** user tự chạy mọi SQL bằng phpMyAdmin/HeidiSQL; agent không kết nối DB, không chạy SQL hoặc dùng credential, kể cả sau khi đọc bản kế hoạch này. Bộ mới [sql-manual/README.md](sql-manual/README.md) thay cách thực thi bên dưới: L0–L12 gồm001–007/seed SQL thủ công18bảng, H0–H3 host chỉ metadata/DDL thiếu. Không gọi LocalFixture PHP cũ17bảng hoặc chạy lệnh CLI seed trong tài liệu lịch sử này. Browser mới chỉ soạn cho user tự chạy trên fixture đã review; mặc định chặn trước request.

Ngày: 02/11/2026. Source tham chiếu: `ca9dcefc33feba928b64489dc71d1edbeba6cc56` cùng working diff ghi trong báo cáo PHP. Tài liệu này **không cấp quyền kết nối, tạo schema/user/grant, import, migration hoặc seed**.

Chỉ bắt đầu sau câu user gửi trong chat:

> Tôi xác nhận cho chạy trên DB local infracore_local_uat

Không coi việc đọc/duyệt tài liệu hoặc tham số `--ack` trong ví dụ là xác nhận. Mọi lệnh bên dưới là kế hoạch tương lai, chưa chạy. Không dùng credential, file private cũ hoặc dump dữ liệu host.

## 1. Khóa môi trường và đầu vào trước khi ghi

1. Chốt source commit/diff; giữ nguyên thay đổi không liên quan. Dừng Apache trong lúc chuẩn bị để tránh login ghi native ngoài dự kiến.
2. Instance riêng: MariaDB 10.6.28, executable `D:\laragon\bin\mysql\mariadb-10.6.28-winx64\bin\mariadbd.exe`, defaults-file `D:\laragon\etc\mysql\infracore-mariadb.ini`, datadir `D:\laragon\data\mariadb-10.6.28`, **127.0.0.1:3307**. Không kết nối/dừng/gỡ instance 3306; không tunnel/port-forward.
3. Sau đúng xác nhận, khởi động instance riêng và xác minh PID/listener, `VERSION()`, `@@port`, `@@datadir`, `@@hostname`, `USER()`, `CURRENT_USER()`. Hostname/version một mình không chứng minh isolation; đối chiếu process/datadir và kết nối TCP127.0.0.1:3307.
4. Root chỉ dùng quản trị schema/account/grant; client config root hiện có trong `.tmp\private`, không đưa vào env app. Không in password ra chat/log hoặc truyền password literal qua command line.
5. Cần bản **CREATE TABLE dc_users chỉ cấu trúc** đã review, có index/default/engine/collation và các cột password_hash/last_login/type theo source. Không rows, credential/hash thật, trigger/routine/event hoặc DEFINER. Không tự lấy dữ liệu host hoặc đoán schema. Nếu chưa có bản hợp lệ thì dừng import; không ALTER bảng cũ làm lối tắt.
6. Private mới dưới `D:\laragon\private` (ngoài DocumentRoot/workspace), ACL chỉ tài khoản PC. File đã giữ `ita_database.local.php.saved-20261031` chỉ là bản chuyển nguyên từ workspace; **không đọc/copy/tái sử dụng** cho DB mới. User không gửi nội dung file này.

## 2. Schema mới và hai tài khoản riêng

Schema dự kiến: **infracore_local_uat**, utf8mb4/utf8mb4_unicode_ci. Kiểm chưa tồn tại trước CREATE; nếu đã có thì dừng, không DROP/reset/IF NOT EXISTS để bỏ qua. Kế hoạch SQL quản trị:

```sql
CREATE DATABASE `infracore_local_uat`
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Hai principal dự kiến, chưa tạo: `ita_local_setup`@`127.0.0.1` và `ita_local_runtime`@`127.0.0.1`. Sinh hai password độc lập khi được phép, lưu private user-only; không dùng placeholder như mật khẩu thật. Client kết nối TCP, không dựa localhost/named pipe hoặc quyền account root.

- **Setup/DDL**: chỉ schema mới; CREATE, ALTER, INDEX, REFERENCES, SELECT, INSERT, UPDATE để import và fixture. Không GRANT OPTION, FILE, SUPER, quyền global, DROP/DELETE/TRUNCATE. Chỉ root quản trị có thể tạo schema/user/cấp quyền; setup không phải credential ứng dụng.
- **Runtime**: grant từng bảng/cột dưới đây, không INSERT/UPDATE ở mức `schema.*`, không DDL/DELETE hoặc kế thừa role rộng. Khi kiểm audit failure cần tài khoản quản trị local riêng thay grant và phục hồi có ghi nhận, không nới runtime để che lỗi.
- Kiểm SHOW GRANTS và role/effective grants của đúng principal thực; đừng chỉ kiểm quyền tài khoản GUI. MariaDB có thể chuẩn hóa identity host; nếu `CURRENT_USER()` không đúng principal dự kiến thì dừng và đối chiếu, không mở `@'%'`.

### Ma trận runtime dự kiến sau sáu migration nền

| Bảng | Quyền dự kiến | Căn cứ/giới hạn |
|---|---|---|
| dc_users | SELECT cột id,store_id,username,email,fullname,status,type,password,password_hash; UPDATE(last_login,password_hash,username,fullname,email,password,status); INSERT các cột đã được source và schema cho phép | Login UPDATE last_login/password_hash; profile UPDATE username/fullname/email; reset UPDATE password/password_hash; create INSERT và UPDATE status. Không UPDATE id/store_id/type hoặc DELETE. Xem đoạn dưới về cột INSERT động |
| ita_departments | SELECT | Không tự thêm UPDATE chỉ vì SELECT FOR UPDATE |
| ita_asset_categories | SELECT, INSERT, UPDATE | Quản lý loại theo source |
| ita_settings | SELECT, INSERT, UPDATE | Cấu hình/định mức theo source |
| ita_assets | SELECT, INSERT, UPDATE | Xóa mềm bằng UPDATE |
| ita_licenses | SELECT, INSERT, UPDATE | Không DELETE |
| ita_license_allocations | SELECT, INSERT, UPDATE | Cấp/thu hồi |
| ita_assignments | SELECT, INSERT, UPDATE | Phân bổ/thu hồi |
| ita_tickets | SELECT, INSERT, UPDATE | Phiếu/bảo trì |
| ita_ticket_events | SELECT, INSERT | Append-only, không UPDATE/DELETE |
| ita_audit_logs | SELECT, INSERT | Append-only, không UPDATE/DELETE |
| ita_budget_plans | SELECT, INSERT, UPDATE | Kế hoạch/ngân sách |
| ita_import_batches | SELECT, INSERT, UPDATE | Import |
| ita_user_roles | SELECT, INSERT, UPDATE | Mapping/revision |
| ita_user_scopes | SELECT, INSERT, UPDATE | Phạm vi bộ phận |
| ita_login_limits | SELECT, INSERT, UPDATE | Limiter |
| ita_network_links | SELECT, INSERT, UPDATE | Sơ đồ mạng |

Ma trận cập nhật theo source, **không dùng nguyên baseline cũ chỉ cho UPDATE(last_login,password_hash)** cho các chức năng tạo/sửa/reset tài khoản đã thêm. Native INSERT tối thiểu gồm store_id,username,fullname,email,password,password_hash,type,status. `ItaUserCreationInput::nativeFields()` còn có allowlist cho cột bắt buộc thiếu default: code,qrcode,active_2fa,address,tel,avatar,cell,properties,date_created. Chỉ grant INSERT thêm đúng cột thực sự cần sau review CREATE TABLE; cột bắt buộc ngoài allowlist hoặc width không phù hợp thì dừng, không grant rộng/ALTER để chữa. Với đợt chỉ kiểm shell/Phase14 thư viện, chưa bắt buộc chạy chức năng tạo tài khoản mới.

Ví dụ hình thức GRANT sau khi đã review identity/schema, **chưa thực thi**:

```sql
GRANT SELECT ON `infracore_local_uat`.`ita_departments`
  TO 'ita_local_runtime'@'127.0.0.1';
GRANT SELECT, INSERT ON `infracore_local_uat`.`ita_audit_logs`
  TO 'ita_local_runtime'@'127.0.0.1';
```

Không dùng `GRANT ALL`. Rà từng query với grants thật sau xác nhận; thiếu quyền thì ghi errno/query/table đã lọc, không tự nới. Tham khảo LOCAL_LOCK_GRANTS_REVIEW nhưng không coi phân tích source là kiểm khóa MariaDB thực.

## 3. Import dc_users và sáu migration theo thứ tự

Sau xác nhận, tạo thư mục mới `D:\laragon\private\local-db-bring-up-<moc-thuc>`; không ghi đè thư mục cũ. Không sửa file SQL/PHP dự án. Kiểm CREATE TABLE dc_users chỉ tạo đúng bảng này trong schema mới, không USE schema host/CREATE DATABASE/DEFINER/rows; giữ engine gốc theo schema đã duyệt (MyISAM nếu đúng bản đã xuất), không chuyển engine để giả rollback.

| Thứ tự | Source | Bản sao local dự kiến |
|---|---|---|
| 0 | dc_users structure-only đã review | dc_users.structure.local.sql |
| 1 | database/migrations/001_ita_foundation.sql | 001_ita_foundation.local.sql |
| 2 | database/migrations/002_ita_assets.sql | 002_ita_assets.local.sql |
| 3 | database/migrations/003_ita_allocations_licenses.sql | 003_ita_allocations_licenses.local.sql |
| 4 | database/migrations/004_ita_operations.sql | 004_ita_operations.local.sql |
| 5 | database/migrations/005_ita_auth.sql | 005_ita_auth.local.sql |
| 6 | database/migrations/006_ita_network_links.sql | 006_ita_network_links.local.sql |

Mỗi migration001–006 hiện có đúng USE dung_infracore. Khi được giao chạy, chỉ đổi **câu USE duy nhất** trong bản sao thành `USE infracore_local_uat`, giữ mọi nội dung DDL/nghiệp vụ khác. Kiểm số câu thay đúng1/file, diff và SHA-256 source/copy; scan không còn đích USE host. Chưa tạo bản sao trong nhiệm vụ soạn kế hoạch này.

Trước từng file, xác minh DATABASE() trên đúng connection là schema local, số bảng/trạng thái trước import, dùng setup credential riêng. CLI MariaDB10.6 có `--abort-source-on-error`, đã chỉ đọc help để xác nhận; lệnh tương lai dùng `--defaults-file=<private-setup.ini>` trước các option khác, `--batch --abort-source-on-error --database=infracore_local_uat --execute="SOURCE D:/laragon/private/<moc>/<file>.sql"`; **không --force**, kiểm exit/status sau từng file trước sang file tiếp. Không gộp grant/schema/seed thành một lệnh khó kiểm.

Sau sáu file: đối chiếu **16 bảng ita_ + dc_users =17 bảng**, định nghĩa/engine/collation/constraint/index với source. Bảng ITA InnoDB; không suy con số bảng thành schema đạt. DDL implicit commit; có lỗi hoặc schema dở thì dừng, lưu phần đã chạy, không retry/drop/truncate để làm sạch. Dữ liệu native MyISAM không được rollback bởi transaction ITA.

### Điểm dừng riêng: migration007 và capabilities

Source hiện có `007_ita_user_permissions.sql` và các chức năng account/capabilities dùng `ita_user_permissions`. **Sáu migration trên không tạo bảng này**; fixture hiện chỉ biết nền16 bảng ITA. Không tự thêm007, chạy backfill host hoặc bật cờ `ITA_CAPABILITIES_ENABLED` trong lượt xác nhận sáu migration. Nếu cần UAT đầy đủ phần quyền/tài khoản mới, user cần duyệt bổ sung007, cách dựng quyền fake và grants SELECT/INSERT/UPDATE riêng bảng này; phải rà tương thích fixture trước. Không lấy quyền47 trên host làm dữ liệu local hoặc tuyên bố UAT toàn Phase14 đạt khi chưa có phần này. Xem PHASE14_SQL_MANUAL để tham khảo source, không chạy script host nguyên bản.

## 4. Env vhost và fixture private, chưa ghi

Chỉ sau schema/grants kiểm xong mới chuẩn bị file mới `D:\laragon\private\infracore-db-env.conf`, ACL chỉ PC, Include trong đúng vhost infracore.test **sau** các SetEnv rỗng hiện có để không bị override sai. Không dùng file đã giữ riêng, không tạo lại includes/ita_database.local.php, không phpinfo/debug hoặc dump env ra chat. Các tên biến cần điền:

```text
ITA_DB_HOST=127.0.0.1
ITA_DB_PORT=3307
ITA_DB_NAME=infracore_local_uat
ITA_DB_USER=ita_local_runtime
ITA_DB_PASSWORD=<password runtime moi, chi luu private>
ITA_STORE_ID=1
ITA_AUTH_KEY=<khoa local moi it nhat 32 ky tu>
ITA_LICENSE_KEY=<base64 cua 32 byte ngau nhien local>
```

Đây là danh sách key/value, **không phải cú pháp SetEnv đã ghi**. Khi ghi thật phải escape/quote đúng Apache, kiểm `httpd -t`, không truyền root/setup vào app, giữ auth/license key ổn định cho fixture. HTTPS443, Require local, AllowOverride All, Options -Indexes và deny sensitive giữ nguyên. Không bật HTTP/legacy. `.ita-enabled` đã tồn tại, `.ita-legacy-enabled` không có ở lượt rà; kiểm lại trước chạy, không tự đổi marker để chữa lỗi.

Tạo JSON fixture **mới** ở `D:\laragon\private\infracore-local-fixture.json` khi được phép, theo mẫu LOCAL_RUN: purpose=infracore-local-fixture-v1, local_only=true, no_tunnel=true, connection_role=setup, host=127.0.0.1, port=3307, name=infracore_local_uat, user/password setup, test_password giả12–64byte, test_license_key khớp app local, legacy_defaults fake được review từ cấu trúc thật. JSON ngoài mọi webroot/workspace, ACL chỉPC. Không gửi JSON/password/key cho agent qua chat hoặc commit.

**Điểm cần cấu hình trước kiểm import:** guard `ItaImportStorage` yêu cầu sys_get_temp_dir ngoài DocumentRoot. PHP ini runtime hiện dùng `.tmp/process` trong workspace để kiểm login; khi duyệt DB/import cần đổi riêng PHP Laragon sang `D:/laragon/tmp/php-unit` hoặc thư mục staging user-only khác ngoài webroot trên D, kiểm CLI và Apache thực. Không sửa guard hoặc PHP ứng dụng. Lượt unit02/11 đã dùng sys_temp_dir ngoài webroot bằng flag per-process, không chứng minh Apache import sẵn sàng.

## 5. Seed nhỏ sau xác nhận, không load/reset

1. Xác minh dc_users và16 bảng ita_ rỗng theo contract fixture, engine/width/legacy_defaults phù hợp. Không xóa dữ liệu để ép rỗng.
2. Dùng PHP83 đường dẫn đầy đủ, temp ngoài webroot. `--action=plan` chỉ in kế hoạch, không kết nối; plan không thay quyền chạy DB.
3. Chỉ khi câu xác nhận đã có và đúng schema, lệnh seed tương lai:

```powershell
& 'D:\laragon\bin\php\php-8.3.36-Win32-vs16-x64\php.exe' `
  -d sys_temp_dir=D:/laragon/tmp/php-unit `
  'D:\InfraCore\scripts\local\ita_local_fixture.php' `
  --action=seed --db=infracore_local_uat `
  --config='D:\laragon\private\infracore-local-fixture.json' --execute `
  --ack='Tôi xác nhận cho chạy trên DB local infracore_local_uat'
```

4. Seed dự kiến4user giả,2bộ phận,6tài sản và fixture lịch sử theo source; kiểm số thực/role/scope/license/ticket/audit sau chạy, không ghi PASS từ kế hoạch. Không chạy load5000 hoặc tạo thêm tài khoản ngoài fixture ở bước này.
5. Nếu seed dở sau native MyISAM INSERT: giữ bằng chứng riêng, dừng, không chạy lại/upsert/cleanup/reset; cần phương án và xác nhận mới. Không rollback giả hoặc backfill audit như thể người dùng thao tác.
6. Kiểm shell/modal/Tom Select chỉ sau env/session/fixture/đúng endpoint được rà. **ita_phase02_browser hiện chưa chạy trực tiếp được với fixture này:** test cũ hard-code origin18769, identities admin/manager/support, tổng13asset/scope6; LocalFixture tạo test-admin/test-manager-a/test-manager-b/test-support, tổng6asset/scope3. Cần kế hoạch harness/contract được review riêng sau khi duyệt DB; không chỉ đổi URL, đổi expected hoặc nới assertion để lấy PASS. Chưa sửa test đó trong lượt này. Login sẽ ghi last_login/password_hash theo contract, nên không thuộc lượt no-DB. Lưu kết quả local tách host; race/EXPLAIN/CHECK/tải lớn theo LOCAL_DB_TEST_PLAN, không mở rộng tự động.

## 6. Bàn giao cần duyệt trước khi chạy

- [ ] User gửi đúng câu xác nhận với tên infracore_local_uat.
- [ ] Source/diff, schema dc_users structure-only và private paths được review.
- [ ] Chốt chỉ nền001–006 hay thêm kế hoạch007/capabilities riêng.
- [ ] Chốt ma trận grants theo source/schema, hai principal thật và keys local; không lấy credential host.
- [ ] Temp import ngoài DocumentRoot; TLS/deny sensitive và cổng3307 kiểm lại.
- [ ] Rà harness/contract của ita_phase02_browser so với fixture mới; không lấy thay selector/origin làm đủ điều kiện chạy bài auth/DB cũ.
- [ ] Ghi lệnh/hash/exit/count thực sau từng bước; chưa chạy vẫn ghi chưa chạy.

Hiện chỉ tạo tài liệu này. Không kết nối DB ứng dụng, tạo schema/user/grant, import/migration/seed hoặc env DB app. Không sửa PHP/SQL/.htaccess dự án, ZIP/upload/push/merge/deploy.

Review độc lập chỉ đọc đã phát hiện mismatch harness/fixture ở bước5.6 và đã bổ sung điểm dừng. Review không đọc private hoặc kết nối DB; không thay bằng chứng runtime/grants thực.
