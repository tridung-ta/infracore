# BE-GATE #18 bổ sung — Truy cập tuần tự và tự xác định quyền

06/11/2026. **ĐÃ DUYỆT BUILD SOURCE/TEST.** Sau khi được trình gate bổ sung, user xác nhận “tôi duyệt bắt đầu BUILD”. Luồng mới giới thiệu → đăng nhập → phân quyền tự động thay thế màn chọn chế độ trước; không được bỏ bước. Không DB hoặc deploy.

## Phạm vi

F18.5 bắt buộc thứ tự ở server; F18.6 bỏ lựa chọn chế độ, xác nhận đúng quyền gốc; FE thanh3bước và nội dung/nền rõ hơn. Chỉ source/test local với transport giả. Không DB, SQL, config, .htaccess, composer, upload hoặc deploy.

## File và hành vi dự kiến

- `classes/security/itasession.class.php`: marker hoàn tất giới thiệu phía server, hạn30phút, CSRF mới khi chuyển bước; pending vẫn5phút. Giữ QR asset ID hợp lệ qua rotation. Xóa marker khi hủy/đăng xuất/reset phiên.
- `classes/services/itaapplication.class.php`: thêm POST `act=access-intro` có CSRF, chỉ ghi trạng thái session đã qua CTA giới thiệu rồi303signin. GETsignin khi chưa hoàn tất intro quay về welcome. POSTcredential khi thiếu/expired marker bị chặn trước verifier/limiter/native writes. GET/POSTphân quyền phải có pending hợp lệ; API trước xác nhận vẫn401. Khi hết hạn/hủy, quay bước đầu phù hợp và không giữ danh tính cũ. Navigation không được nâng trạng thái bằng query/hash/localStorage.
- `classes/security/itaaccesscontext.class.php`: trong luồng mới chỉ chấp nhận `assigned` (giữ quyền gốc) hoặc cancel tại dispatcher; không nhận role/mode do client gửi. Các lựa chọn Admin/manager/support cũ không còn endpoint lựa chọn trong phiên mới. Không đổi/cấp thêm permission DB. Usercapability tùy chỉnh giữ nguyên; role metadata không suy thành Admin.
- `classes/services/itaauthservice.class.php`: yêu cầu version luồng mới và context assigned trong full session khi rollout bật; phiên chế độ cũ phải đăng nhập lại để không tiếp tục quyền stale. Giữ current identity/revision/scope/fingerprint và write rechecks. Rollout tắt không trả full grants cho phiên context cũ.
- `includes/ita_mode.inc.php`: chỉ thêm action POSTaccess-intro cụ thể, không wildcard.
- `modules/admin/ita.module.php`: phân loại access-intro là routeHTML trong error boundary.
- `includes/ita_bootstrap.inc.php` chỉ sửa nếu cần nạp helper có liên quan; ưu tiên không thêm class mới. Template `access.tpl.html`, CSS/JS liên quan và test được cập nhật tương ứng.

Màn phân quyền sẽ hiển thị tên tài khoản, nhãn quyền và các nhóm chức năng/phạm vi từ user hiện tại được server cung cấp (escape toàn bộ). Chỉ có nút xác nhận và hủy; không form chọn role. Tài khoản không có quyền chức năng không được mở full session, báo liên hệ Admin. Audit dùng action/service hiện có với trạng thái cho phép, không log credential/token. Không thêm audit action/schema mới.

## Migration, rủi ro, backup

Không thêm bảng/cột/index/seed/SQL. Nguồn quyền vẫn bảng đã có, không hỗ trợ tự đăng ký hoặc cấp quyền qua màn xác nhận. Giới thiệu chỉ là trạng thái workflow, không chứng minh người dùng đã đọc nội dung; xác thực và authorization vẫn là ràng buộc bảo mật thật.

Rủi ro: redirect loop, marker bị giữ sau hủy, hết hạn làm mất QR return, POSTbỏ bước gọi verifier sớm, phiên cũ bỏ confirmation. Backup source đồng bộ, giữ flag rollout cũ; rollback tắt flag và vô hiệu các phiên mới trước restore backend cũ. User tự thực hiện thao tác hosting; agent không xóa session host hoặc chạm DB.

## Verify bắt buộc

Unit/scripted: direct signin/context/API trước intro/login; POSTlogin thiếu marker không gọi verifier; badCSRF/expiry/replay/future/array modes; khóa/revision/scope đổi giữa các bước; zero/custom/Admin grants; nonce và cookie rotation; old flowversion rejected; QRreturn; flagoff recovery. Giữ S26verifier/limiter/native writer regression.

Browser qua application/auth/session thật với SQLtransport giả: hoàn thành3bước đúngthứtự, bấm nav/URL trực tiếp không vượt, back/refresh/multi-tab cancel/expiry, payload xác nhận chỉassigned; keyboard/disabled/error;2theme ×1366/768/390 và console. Không tuyên bố MySQL/HTTPS/Apache/host UAT nếu chưa chạy. User nhận checklist manualhost, không SQL mới.

Đã nhận phê duyệt, không hỏi lại trong phạm vi này. Phê duyệt chỉ source/test, không DB hoặc deploy. Tắt cờ tiếp tục dùng luồng đăng nhập gốc; bật cờ yêu cầu phiên xác nhận version2, không nhận lựa chọn mode cũ.
