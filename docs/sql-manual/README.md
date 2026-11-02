# SQL thủ công — soạn để user tự chạy, CHƯA THỰC THI

Ngày 02/11/2026. **Agent không kết nối DB, không chạy SQL, không đọc/dùng credential.** Đây là thư mục tài liệu và câu lệnh copy-paste, không phải ZIP/deploy package. Không sửa migration/PHP/.htaccess gốc.

## Cách dùng bắt buộc

Mở đúng phiên GUI và bấm chọn schema ở sidebar. Mỗi file có **A: kiểm trước chỉ đọc → B: lệnh → C: kiểm sau → D: mẫu kết quả**. Chỉ chạy từng phần sau khi đối chiếu kết quả phần trước; **không chọn tất cả/import cả thư mục**. Các SELECT kiểm trước không tự chặn các lệnh phía dưới trong phpMyAdmin/HeidiSQL.

Không có lệnh đổi schema, SOURCE hoặc DELIMITER. Tên schema không được ghi cứng trong lệnh: CREATE DATABASE cần placeholder `<<TEN_SCHEMA_LOCAL>>`; GRANT/REVOKE cần placeholder định danh `<<SCHEMA_DANG_CHON>>` lấy đúng từ kết quả `DATABASE()` vừa kiểm. Đây không phải biến SQL tự thay. Không đặt tên host vào placeholder LOCAL hoặc ngược lại.

Mỗi connection/tab LOCAL mới bắt đầu bằng L0-00: kiểm hostname/datadir/port rồi đặt session utf8mb4 và UTC. Giá trị session không tự lan sang tab/connection mới. Không dùng L0-00 trên HOST.

Thay password bằng chuỗi ngẫu nhiên của chính bạn, không gửi cho agent. Với các literal SQL có nháy đơn, chọn password ASCII đủ mạnh gồm chữ/số/`_`/`-`, hoặc tự escape đúng SQL mode nếu dùng ký tự khác. Không gửi screenshot/history chứa literal password. Không dùng mật khẩu thật cho fixture test. Không tự tạo bcrypt bằng hàm PASSWORD của MariaDB; seed dùng MD5 legacy giả và PHP nâng cấp khi user chạy login sau này.

**DDL không IF NOT EXISTS.** Có lỗi: dừng, ghi errno, không retry hoặc sửa source để bỏ qua. Không có lệnh DROP/TRUNCATE/DELETE. Cụm `ON DELETE RESTRICT` trong FK là định nghĩa nguyên bản, **không phải lệnh xóa hàng**. DDL tự commit, ROLLBACK không hoàn tác CREATE. Không xóa/reset dữ liệu để có fixture rỗng.

Với file DML ITA: B mở transaction, C kiểm ngay trong **cùng connection**. COMMIT/ROLLBACK nằm ở dòng chú thích để tránh GUI chạy COMMIT sau một statement lỗi: bạn chỉ chạy **COMMIT riêng** khi C hoàn toàn đúng; có bất kỳ lỗi/sai khác thì chạy **ROLLBACK riêng**. Không chuyển tab/connection khi transaction đang mở. Riêng native dc_users có thể MyISAM: không giả định rollback được.

## Gói L — LOCAL ONLY

Chỉ MariaDB LOCAL **127.0.0.1:3307**, datadir instance riêng trên D, schema dự kiến **infracore_local_uat**, dữ liệu giả. Mỗi file L nhắc LOCAL ONLY. Không chạm 3306 và không lấy credential host. Thứ tự:

| Bước | File/nhóm | Mục đích |
|---|---|---|
| L0 | L0-01..04 | Root tạo schema mới, hai principal riêng và quyền setup |
| L1 | L1-chi-cau-truc-dc_users.md | Export **chỉ cấu trúc** native, kiểm và import LOCAL |
| L2–L8 | Từng file theo migration001–007, từng CREATE TABLE | 17 bảng ITA; source/hash nằm source-manifest.json |
| L9 | Từng grant bảng/cột + L9-99 | Runtime không global/schema write; audit SELECT/INSERT |
| L10 | L10-00..11 | Seed 4 user/2 bộ phận/6 tài sản; settings, phiếu/sự kiện, giấy phép và network |
| L11 | Từng bài kiểm a/b/c | CHECK, audit fault/restore, isolation/restore, EXPLAIN; native-inactive phụ trợ browser |
| L12 | L12-01 | Từ6 lên5000 tài sản, PDF category500; file khoảng5KB, không lặp lại |

L10 sau migration007 có **18 bảng = dc_users +17ita_**. Không dùng `scripts/local/ita_local_fixture.php` cho schema này: script cũ nhận17 bảng trước007, cần được review riêng nếu sau này muốn dùng. SQL seed mới không chạy script PHP đó.

### Cờ quyền và giấy phép

`ITA_CAPABILITIES_ENABLED` **tắt**: `ItaUserObjects::current()` không đọc bảng quyền007, dùng preset theo role; bài browser mới khóa chế độ này. Chức năng tạo tài khoản mới bị503 khi cờ tắt, không phải writer đang chạy ở chế độ này. **Bật**: cần bảng007, runtime SELECT/INSERT/UPDATE và quyền/mapping hợp lệ; tạo bảng rỗng không tự cấp quyền hoặc bật cờ. Không bật cờ hoặc backfill host trong gói này. Nếu cần UAT chế độ bật, soạn preset fake và bài test riêng sau khi user yêu cầu.

Seed giấy phép để `license_key_enc=NULL` có chủ ý: vẫn có giấy phép/chỗ cấp, nhưng chưa kiểm xem key. MariaDB AES_ENCRYPT không thay thế format AES-256-GCM + AAD của ứng dụng. Không seed plaintext hoặc ciphertext giả. Không gửi khóa mã hóa cho agent.

Seed dùng ngày/năm do user thay placeholder, cùng một mốc cho L10/L12. Bộ lọc ngân sách B1002/category2003, tuổi10/lifespan5, mua20triệu, lịch sử3năm*3triệu, tăng3người*1.5 →5máy, dự phòng10% cho ví dụ135.3triệu. Draft và tính toán qua UI sau khi được phép, không seed snapshot giả. Thay mốc/filter thì phải tính lại kỳ vọng.

L12 chạy **trước** bài kiểm tạo thêm asset nếu muốn dataset đúng5000; không chạy baseline browser6asset sau load. Audit fault dùng sửa asset3001 để giữ số lượng6. Có ghi thật trong browser sẽ tạo audit/revision/limiter; không tự chạy lại bằng cách reset DB.

## Gói H — HOST ONLY

Chỉ DB HOST **dung_infracore**, user chọn trong GUI, chỉ khi sẵn sàng deploy. H0 backup → H1 metadata → chọn đúng từng H2 còn thiếu → H3 xác minh/xử lý sai. Gói H không có seed, grant/revoke, CHECK cố ý sai, isolation hoặc load.

**Chưa có output H1 nên chưa thể chốt phần thiếu của host.** H2 là thư viện ứng viên có precheck bảng=0, không phải danh sách phải chạy tất cả. Nếu H1 cho thấy đã đủ005–007 thì không chạy H2 nào. Nếu bảng có nhưng cấu trúc khác, dừng gửi metadata, không tự CREATE/ALTER. Migration005–007 gốc chỉ tạo bảng, không sửa cột native; thiếu password_hash/last_login/type cần kế hoạch riêng.

Backup H0 chứa dữ liệu thật phải để private ngoài Git/webroot, không gửi cho agent. Nếu tạo nhầm bảng: dừng deploy/writer liên quan, giữ nguyên, ghi metadata/lỗi và **hỏi user trước xử lý ghi tiếp**; không DROP hoặc restore đè để chữa nhanh.

## Browser mới, chưa chạy

[tests/ita_local_uat_browser.js](../../tests/ita_local_uat_browser.js) là bài mới, không sửa `ita_phase02_browser.js`. Default guard từ chối trước mọi request. User chép ra file private trên D ngoài webroot, tự điền password test và các cờ xác nhận trong bản riêng, không commit.

- Baseline: test-admin/test-manager-a/test-manager-b/test-support; tổng6/page5, mỗi scope3; quyền URL, CSRF, payload FormData/name/value, version409, audit actor, revoke/regrant, revision/session, modal guide, native select ngắn, responsive, logout và limiter. Không mock API.
- Test ghi tên asset rồi trả tên bằng version mới, thay và phục hồi mapping; giữ tổng6 nhưng audit/revision/limiter thay đổi. Chạy một lần trên fixture mới, không retry/reset để lấy PASS.
- Phase `native-inactive`: user chạy L11-05a rồi chạy riêng phase này; **finally user chạy L11-05b** và xác minh native status1. Đây là bài riêng, không báo nó đã chạy từ baseline.
- Nếu baseline dừng giữa chừng sau thay mapping, user đọc L11-06 để phục hồi hai mapping/scope bằng transaction riêng, kiểm revision và login lại; không xóa audit/limiter hoặc coi đó là reset fixture để rerun. Tên asset còn đổi thì user trả lại qua UI bằng version hiện tại. Kết quả test lỗi vẫn giữ nguyên.
- Strict fixture6 không có asset store2 hoặc chưa phân bổ: bài mới không gắn nhãn một404 của ID không có là bằng chứng đã giấu row store khác. Muốn kiểm hai trường hợp đó cần fixture boundary riêng được review; bài cũ vẫn giữ toàn bộ assertion. Không thay expected hoặc nới bảo mật để PASS.
- Chỉ2department/5category, Tom Select phải giữ native với ngưỡng8. Positive case >8option cần fixture riêng; không hạ threshold chỉ để bật enhancement trong test.

Lệnh tương lai user tự chạy bằng Playwright CLI đã cấu hình profile/cache/output trên D, không phải lệnh agent đã chạy:

```powershell
& 'D:\InfraCore\.tools\pw-ui.ps1' -s=ita-local-uat open about:blank --config='D:\InfraCore\.tmp\pw-ui.json'
& 'D:\InfraCore\.tools\pw-ui.ps1' -s=ita-local-uat run-code --filename='D:\laragon\private\ita_local_uat_browser.private.js'
& 'D:\InfraCore\.tools\pw-ui.ps1' -s=ita-local-uat close
```

Không gửi config/password/cookie/CSRF/storage-state, chỉ gửi assertion label/status/errno đã lọc. Agent chỉ `node --check`, không mở browser/DB hoặc dùng credential trong lượt soạn này.

## Kết quả cần dán lại

```text
Mã file/khối:
LOCAL hoặc HOST; schema theo DATABASE(); port/version:
Thời điểm/người chạy:
A trước (metadata/count đã lọc):
B status/affected rows/errno/tên constraint (không password/SQL literal bí mật):
C sau (metadata/count đã lọc):
COMMIT / ROLLBACK / DDL implicit commit / CHƯA CHẠY:
Đã phục hồi audit grant / isolation / native status nếu bài kiểm yêu cầu:
Phần chưa kiểm hoặc khác kỳ vọng:
```

Không gửi nguyên SHOW GRANTS nếu có IDENTIFIED BY PASSWORD/auth hash; chỉ gửi phần quyền đã che và metadata privileges. Không gửi nội dung file private đã chuyển sang D:/laragon/private.

Hướng dẫn temp PHP riêng: [LOCAL_PHP_TEMP_MANUAL.md](../LOCAL_PHP_TEMP_MANUAL.md). Đây chỉ là hướng dẫn, agent chưa sửa php.ini trong lượt này.
