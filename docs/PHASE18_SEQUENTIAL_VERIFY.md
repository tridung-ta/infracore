# Phase18 — BUILD ba bước bắt buộc

06/11/2026, BE-GATE18 bổ sung đã duyệt. Source/test local, không kết nối DB hoặc deploy. Chính sách mới thay thế lựa chọn mode: quyền do server xác định, người dùng chỉ xác nhận.

## Hành vi đã triển khai

1. GETlogin hiển thị giới thiệu. CTA là POSTaccess-intro có CSRF; server rotate sessionID/CSRF và ghi marker giới thiệu30phút, ràng buộc store/version2. GETsignin khi chưa hoàn tất intro quay về welcome.
2. POSTlogin thiếu/expired marker bị403 trước kết nối transport/auth/verifier/limiter/native writer. Credential đúng tạo pending5phút, chưa full session. POSTcredential lặp trong pending được303về xác nhận, không xác thực lần nữa hoặc đổi danh tính.
3. Màn phân quyền hiển thị tên, nhãn quyền, nhóm chức năng và phạm vi thực từ DAO/server. Admin chỉ khi đủ toàn catalogue, role metadata không quyết định quyền capability mode. Chỉ nhận context=assigned, các modeadmin/manager/support hoặc array đều403. Zero grant hoặc chỉscope.store không mở full session.
4. Xác nhận có CSRF, nạp lại user/revision/quyền/scope/fingerprint; audit thành công trước full session. Sau đó rotateID/CSRF, lưu flowversion2, xóa intro/pending và chuyển vào hệ thống. Không ghi lại role/quyền DB.
5. Full session cũ thiếuversion hoặc mode cũ phải đăng nhập lại. Fullsession mới khi tắt cờ cũng vô hiệu, không âm thầm trả toàn quyền. Khi flagoff, luồng đăng nhập gốc vẫn hoạt động.
6. Hủy xóa toàn bộ workflow, trở về giới thiệu và vô hiệu nonce cũ ở tab khác. Expiry/thu hồi quyền không mở full session; QR internalID được giữ khi reset do pending hết hạn, nhưng không giữ khi chủ động hủy. Không arbitrary returnURL.

Thanh3bước là chỉ báo trạng thái, không phải tab cho phép chọn bước chưa hoàn tất. Nền mạch rõ hơn, gradient cục bộ bảo vệ vùng chữ; form đủ đặc. Welcome có3nhóm công việc, signin có thông tin quy trình; không tải ảnh3D/bitmap cũ. Không thay controller motion hoặc gates accessibility hiện hữu.

## Kiểm chứng local

PHP8.3.36. `tests/ita_access_context.php` thường và --caps:76+82 đạt; source session/DAO qua fake transport, bao gồm introTTL/store/future, pendingTTL/version, forbidden modes, assigned exactgrants, scopes, oldsession/revision, rollback và QRpreserve.

`tests/ita_access_sequential_browser.js`:114kiểm đạt, HTTP thật quanh application/auth/session/DAO dùng SQLtransport giả. Kiểm directURLs/API; bỏintroPOSTkhông gọi transportauth (header spy có positive control tại đăng nhập hợp lệ); introGET/badCSRF/replay; invalidcredentials; pendingAPI; manual/array modes; confirmationnonce/version/replay; oldversion; expiry/lock/revision/scope; auditfailure; multitabcancel; support/custom/zero/scope-only/alert-only grants; QRreturn cả khi pendingexpiry; flagofflogin/logout; recovery wrongstore/locked fullsession.

`tests/ita_access_steps_preview_browser.js`:76đạt/18ảnh Command/Focus ×3màn ×1366/768/390 sau khi nối serverguard. Scope hiện là runtime3bước, không còn preview chưaguard. Kiểmbounds/stepper/motionopacity/content/summary/keyboardPOST; khôngJSexception. Ảnh/log `.tmp/access-build/steps-*`. `ita_access_build_browser.js`:7đạt, cập nhật thành smoke contract mới, chi tiết security chuyển vào suite tuần tự; không giữ assertion chọn mode đã bị thay thế.

Hồi quy authS26:756đạt; preupload auth/session29đạt; pure routing16đạt +introallowlist trong unit mới. Lint8file PHP sửa và nodecheck2suite đạt. Không nới assertion bảo mật để PASS.

Reviewer tìm thiếu nhóm quyền alert/lifecycle/import/access trong summary; đã tái hiện alert-only có featuresrỗng, bổ sung mappings và thêm unit/browser cho alert-only. Review cuối xác nhận finding đã xử lý, không lỗi bypass/redirectloop mới. Reviewer đã xem4ảnh cuối, không clipping/overlap; local/source đạt, DB/host chưa kiểm. Đã thử và đo tràn4px mobile do pseudo gradienttrước đó, chỉnh inset16 thay vì cheoverflow; suite76đạt. Đã xem ảnh desktop/tablet/mobile sau đổi summary. Detector còn cảnh báo Inter phổ biến; giữ hệ font đã duyệt của dự án, không đổi font để chiều detector.

## Giới hạn

Đây là HTTP session/browser qua transportSQLgiả, không phải MySQL integration/Apache entrypoint thật/HTTPScookiehost/hostUAT. Cookie testHTTPloopback không chứng minh cookieSecure trên host. Console có HTTP4xx/503 chủ động ở negativecases; normalUI kiểm riêng. Không kiểm workload/concurrencyproduction, không deploy, không nghiệm thu các phaseDBtrước.

Không schema/migration/SQL/config/.htaccess/composer. User chỉ upload bản vá source đúng nền trong cửa sổ bảo trì; giữ cờ cũITA_ACCESS_ENTRY_ENABLED. Người dùng có phiên cũ phải đăng nhập lại. Hostchecklist ở PHASE18_SEQUENTIAL_HOST_UAT.md.
