# Phase17 — Quét để báo sự cố: source/local

**Cập nhật kiểm lại trước upload:** xem [PHASE17_RETEST_LOCAL.md](PHASE17_RETEST_LOCAL.md). Đã phát hiện và sửa race GET cũ mở khóa thao tác sau POST mất mạng; gói source80853fe phải thay bằng gói fix mới. Lượt kiểm lại16/16PHP83 không DB,0deprecation; browser21+11+race3 đạt sau sửa. Các số bên dưới là lượt build ban đầu, không xóa lịch sử.

Ngày 05/11/2026. User cho phép “nếu thấy ổn thì hãy BUILD” sau gate17. Rà source xác nhận ticket.create hiện đổi thiết bị sang maintenance nên tiếp nhận công khai dùng hàng chờ riêng. Không kết nối DB, không chạy SQL/seed/migration, không dùng credential/host, không sửa .htaccess/server/DNS. Không đóng gói/upload/push/merge.

## Hành vi đã build trong source

- Tem báo lỗi riêng, token random128bit chỉ lưu SHA-256; cấp lại/thu hồi trong scope, audit không token. QR hồ sơ cũ giữ nguyên. Domain host hiện tại tạo URL105byte, dưới giới hạn106; bộ encoder/decoder không đổi runtime dependency.
- Trang không đăng nhập chỉ xem mã/tên đã công bố, gửi mô tả + tên/liên hệ tự khai tùy chọn; nhận mã SC-. Không upload file/email/SMS/public history hoặc tự tạo ticket.
- CSRF, HTTPS Origin cùng nguồn, POST JSON8KiB, validation, quota bền vững dự kiến trên DB, HMAC IP; token sai vẫn chịu quota request. Quota fixed-window và NAT/collision được ghi trong README. Không dùng header IP do client khai.
- Idempotency theo token/request hash + payload hash; kết quả mạng chưa rõ giữ payload bất biến, chỉ retry thủ công với cùng request key. Không tự POST lại. Không localStorage/private dump.
- IT xem hàng chờ theo store/bộ phận hiện tại, version/lock/recheck; từ chối không tạo ticket; duyệt gọi createForIncident trong transaction ngoài, dùng nguyên guard/create/event/assetStatus/audit ticket cũ. Report/ticket/audit cùng commit/rollback. reported_by là IT duyệt, không giả danh người gửi vô danh.
- Tem không hợp lệ sau chuyển bộ phận, xóa mềm hoặc thanh lý. Snapshot mã/tên không tự đổi khi đổi tên thiết bị; cần cấp lại để cập nhật. Cờ/key chưa sẵn sàng thì chặn endpoint mới và không render component mới trong shell; không thay QR hồ sơ cũ.

## Lệnh và kết quả thật

PHP chạy đúng `D:\laragon\bin\php\php-8.3.36-Win32-vs16-x64\php.exe`, thêm `-d sys_temp_dir=D:/InfraCore/.tmp/process`; các lượt điều tra scripted thêm `-d display_errors=1` chỉ cho CLI test không credential. TEMP/TMP workspace; không đổi ini hoặc env toàn máy.

| Kiểm | Lệnh | Kết quả |
|---|---|---|
| Validation | php83 tests/ita_incident_rules.php | 26 kiểm đạt, token/text/UTF8/bounds/HMAC/path, không DB |
| Service | php83 tests/ita_incident_service.php | 23 kiểm đạt trên actual service + fake prepared adapter; idempotency/payload409/quota429/scope403/version409/pending409/audit rollback/ticket writer/reject; không SQL thực |
| Route/CSRF/Origin | php83 tests/ita_incident_routes.php | 9 kiểm đạt trước điểm connect; cờ/key fail-closed, method/CSRF/Origin, mode exact3POST |
| QR độc lập | node tests/ita_incident_qr.cjs | 14 roundtrip/boundary đạt, gồm URL105byte; QA jsQR ignored theo provenance Phase16, không runtime library mới |
| Browser công khai | .tools/pw-ui.ps1 -s=p17 run-code --filename=tests/ita_incident_browser.js | 21 kiểm đạt; actual Smarty/JS/CSS, route giả lập loopback, escaping/CSRF/body/token/required/uncertain retry exactpayload/no clientassetID; không DB/host |
| Browser quản trị | .tools/pw-ui.ps1 -s=p17 run-code --filename=tests/ita_incident_admin_browser.js | 11 kiểm đạt; actual component, API facade giả lập, cấp tem/cancel/version/accepted read-only/QR/render; không full shell E2E |
| Responsive | Các browser trên | Công khai Command/Focus1366/768/390, component quản trị1366/768/390 không overflow ngang; reduced-motion không animation; ảnh .tmp/p17-*.png |
| Syntax | php83 -l 7 file PHP runtime mới/sửa; node --check 3JS mới/sửa | Đạt; sẽ kiểm lại tập staged trước commit |
| Smarty | php83 .tmp/render-ui.php và .tmp/render-p17.php | Layout/login + public/component render thật đạt, không DB |
| Hồi quy cũ | ita_stocktake_service.php / ita_stocktake_routes.php | 35 / 6 đạt |
| Hồi quy cũ | ita_preupload_auth.php / ita_phase03_unit.php / ita_phase05_unit.php | 29 / 39 / 203 đạt |
| Hồi quy cũ | ita_write_routes.php / ita_phase11_deny.php | 16 / 75 đạt |

Không sửa selector/assertion của bài cũ; tests mới là fixture/scripted riêng. Lần service test đầu fake adapter chưa nhận query `SELECT s.department_id`, đã sửa adapter theo query thật; không đổi code sản phẩm/assertion để PASS. Lần mở browser sandbox bị kẹt, wrapper ngoài sandbox mở được Chrome với profile/cache/log workspace. Get-NetTCPConnection trả Access denied; không nâng quyền Windows.

Đã mở xem ảnh public Focus390/Command1366 và component390; component là QA isolate, không đánh giá như shell full-page. Screenshot public lúc native validation đang bật có popup của browser; form/bounds đọc được. Không coi ảnh là bằng chứng SQL hoặc điện thoại quét camera thực.

## Rà và giới hạn

Review độc lập read-only `review_icons` hai lượt: chưa thấy blocker; lưu ý SQL/grants/concurrency DB chưa được chứng minh. Self-review đối chiếu bind parameter count, schema/grants, capability dependency/rollback, exact routes. Chưa kiểm engine/grants/MariaDB FK thật, concurrency/process race trên DB, HMAC env host, HTTP Apache/CSP cho trang mới, print thực, QR bằng camera, full-shell session vai trò hoặc UAT host. DNS/TLS điện thoại vẫn là việc hosting cần xử lý độc lập.

SQL P17/01–06 + README chỉ là file thủ công chưa chạy. User cần backup, đối chiếu preflight và tự chạy khi chuẩn bị deploy; không tự bật public từ source/local PASS. Rollback giữ bảng/báo lỗi, tắt cờ và vô hiệu capability mới trước source catalogue cũ. Thời hạn giữ tên/liên hệ cần user vận hành duyệt; không có cron/purge tự động.
