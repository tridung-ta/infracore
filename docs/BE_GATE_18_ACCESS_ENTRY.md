# BE-GATE #18 — Trang chào, đăng nhập riêng và chọn chế độ truy cập

Ngày 06/11/2026. **ĐÃ DUYỆT BUILD SOURCE/TEST, PHƯƠNG ÁN B.** User chọn Admin được dùng chế độ thấp hơn, sau đó xác nhận “duyệt hãy bắt đầu BUILD”. Không kết nối DB, không upload/deploy; nếu phát sinh SQL thì gửi hướng dẫn để user tự chạy phpMyAdmin và UAT trên host.

## Thực tế source và quyết định cần chốt

- ItaUserObjects hiện đọc một `role` tại user/store; migration005 có role enum3giá trị. Khi capability mode bật, quyền chức năng lấy từ ita_user_permissions, role chỉ compatibility metadata; không được suy đầy đủ quyền từ nhãn Admin.
- Login hiện xác thực rồi tạo full session và303về home ngay. Cần bổ sung pending state để có bước chọn mà không mở API sớm.
- **A — mỗi tài khoản chỉ chọn vai trò/quyền hiện đã gán:** không chuyển sang preset khác. Quyền tùy chỉnh được giữ nguyên, nhãn Admin chỉ khi thực sự có đầy đủ quyền Admin.
- **B — Admin/các tài khoản có thể chọn chế độ thấp hơn:** chế độ được chọn chỉ giới hạn chức năng; quyền hiệu lực không vượt tập quyền gốc, phạm vi dữ liệu không rộng hơn gốc. Không ghi lại role/permissions trong DB. Các trường hợp quyền tùy chỉnh phải có lựa chọn giữ đúng quyền đã cấp, không vô tình làm mất quyền hợp lệ.
- Đã chốt B. Runtime có thêm lựa chọn “Quyền được cấp” để giữ đúng quyền tùy chỉnh. Các chế độ manager/support là giao với preset tương ứng, không suy cấp thêm quyền theo vai trò. Phạm vi bộ phận giữ nguyên; bỏ scope.store khi chọn chế độ thấp hơn có thể làm tài khoản Admin không có bộ phận phụ trách thấy danh sách rỗng.

## Phạm vi

F18.1 FE trang chào có ảnh minh họa riêng, giới thiệu ngắn và một CTA Đăng nhập. F18.2 trang form riêng, giữ form contract hiện tại. F18.3 pending session và màn chọn có guard server. F18.4 kiểm quyền/revision/scope và truy cập trái phép. Chỉ source/test local không DB; không upload/deploy, không .htaccess/server/DNS/composer hoặc đổi bảng cũ.

## Hành vi server đề xuất

1. Cờ rollout riêng `ITA_ACCESS_ENTRY_ENABLED` mặc định tắt trong source; tắt thì luồng cũ giữ nguyên. Chỉ bật sau khi user chuẩn bị host/UAT. Không sửa cấu hình host trong gate này.
2. Khi bật: GET `act=login` hiển thị trang chào; GET `act=signin` hiển thị form riêng. POST `act=login` giữ endpoint credential hiện có, CSRF, limiter, dummy hash, nâng cấp hash/last_login và audit hiện hữu. Sai thông tin render form với lỗi, không quay về trang chào làm mất lỗi.
3. Credential đúng chỉ tạo phiên **pending** trong session server (user/store/revision/thời điểm, không giữ password), TTL5phút và rotate session ID/CSRF. Chưa có full user session được bảo vệ. GET `act=access-context` chỉ dành cho pending hợp lệ. Server dựng lựa chọn từ quyền đang có; client không cung cấp permission list hoặc tự gán role.
4. POST `act=access-context` có CSRF, allowlist mã lựa chọn, nạp lại user/revision/quyền/scope trước khi chấp nhận. Admin chỉ có khi: capability-off là admin_it hợp lệ; capability-on có đầy đủ catalogue Admin hiện hành, gồm scope.store. Không đủ →403; không tự thêm permission hoặc chỉ tin disabled button.
5. Sau chọn hợp lệ mới tạo full session, rotate ID/CSRF lần nữa, lưu context server. Mọi trang/API/write-recheck sử dụng quyền hiệu lực đã kiểm. Nếu B, context mask phải áp cả các nhánh role/isAdmin cũ và các bước recheck trước ghi; không để role gốc bypass giới hạn hoặc actor bị lệch với recheck.
6. Chưa chọn/hết pending: HTML về form/bước chọn phù hợp; API trả401/403 theo contract JSON cũ, không lộ dữ liệu. Truy cập trực tiếp URL/quay lại/replay chọn/giả context phải bị chặn. Đăng xuất/hủy xóa pending/full state. Phiên cũ trước rollout cần xác thực/chọn lại, không tự nâng cấp.
7. Thu hồi quyền/khóa tài khoản/thay revision giữa xác thực và chọn phải từ chối. Sau chọn, guard hiện có tiếp tục nạp/recheck; không cache toàn quyền ở client hoặc tin quyền stale trong session.
8. Giữ QR asset return theo ID hợp lệ qua pending; chỉ quay đúng route nội bộ và kiểm asset.read/scope ở bước dùng. Không thêm return_url tùy ý. Không thay public incident-report.
9. Chọn chế độ không ghi lại role/permission DB, không phải thao tác cấp quyền. Không nâng user native thành Admin. Audit chọn context dùng service hiện có, không log credential/token. Đổi chế độ sau vào hệ thống chưa thuộc phạm vi; bước đầu đăng xuất/đăng nhập để chọn lại.

## File PHP/route dự kiến

- `classes/services/itaapplication.class.php`: welcome/signin/pending/context dispatch, error HTML/JSON, return path.
- `classes/security/itasession.class.php`, `classes/services/itaauthservice.class.php`: pending/full lifecycle, rotate/expiry/recheck; giữ verifier và limiter contract.
- Mới `classes/security/itaaccesscontext.class.php`: policy lựa chọn, allowlist, bound gốc/effective context; không SQL ghi.
- `classes/dao/itauserobjectinfo.class.php`, `classes/security/itapermissions.class.php`: biểu diễn context quyền và write recheck nhất quán, không bypass isAdmin/role.
- `includes/ita_bootstrap.inc.php`, `includes/ita_mode.inc.php`, `modules/admin/ita.module.php`: nạp policy/allowlist đúng action/method và phân loại lỗi. Không mở wildcard.
- Nếu chọn B, chỉ sửa guard role/context cần thiết trong các service đang tham chiếu role: itaassetservice, itaassignmentservice, itaticketservice, itahandoverservice, italicenseservice, italicensereveal, itaforecastservice, itaimportservice, itaimportcontroller, itanetworkservice, itaaccessservice, itareportservice, itadashboardrules. Không đổi nghiệp vụ/SQLwriter của chúng. Nếu audit phát hiện cần file/thiết kế ngoài phạm vi này thì mở gate bổ sung.
- FE runtime mới: welcome/signin/context templates và asset phù hợp, chuyển bản preview thành server-rendered có escape/CSRF; không đưa demo profile selector, mock flag/sessionStorage hoặc fake auth vào runtime.

## Migration

**Không migration/schema/index/seed dự kiến.** Không thêm multi-role DB mapping. Nếu user muốn nhiều role độc lập được gán và quản lý riêng, đó là phạm vi/migration mới, phải qua gate bổ sung. Không chạy SQL hoặc kết nối DB local/host trong gate source này.

## Rủi ro và backup

Nguy cơ chính: full session được mở quá sớm, giả context, stale grant, legacy role bypass khi dùng B, QR return sai, recheck so actor context với nguyên quyền gốc. Test phải tái hiện từng trường hợp, không nới assertion bảo mật. Snapshot source/tag/manifest trước rollout; backup file host/config/DB do user giữ ngoài webroot. Rollback: tắt flag, invalid toàn phiên mới, khôi phục source đồng bộ; không DROP/DELETE/restore đè DB. Credential verify/login writers hiện hữu vẫn có side effect như trước khi chạy thật; agent không chạy chúng trên DB theo gate này.

## Verify bắt buộc khi được BUILD

PHP lint toàn bộ file sửa; scripted pending5phút/rotation/revision/locked user/CSRF/forged context/replay/direct API; Admin thực/không Admin/capability custom cả hai flagmode; A hoặc B theo chính sách chốt; không mất quyền tùy chỉnh hợp lệ. Fake DB/service tests giữ verifier counts và auth contract; browser mock actual template/form/payload/error/keyboard/Command/Focus/1366/768/390. Chưa coi là DB/HTTP session/host UAT nếu chưa chạy môi trường thật. User chạy host UAT và deploy riêng khi được giao gói.

## Trả lời mong muốn

Đã nhận phê duyệt B; không cần hỏi lại gate này trong phạm vi đã nêu.

Phê duyệt này chỉ BUILD source/test không DB; không đồng nghĩa phê duyệt kết nối DB, SQL, upload hoặc deploy.
