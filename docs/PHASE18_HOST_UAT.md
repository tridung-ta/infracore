# Phase 18 — Bật tính năng và kiểm thủ công trên host

Tài liệu này dành cho bản nguồn380cd71 có chọn chế độ. Với bản ba bước tuần tự mới, dùng `PHASE18_SEQUENTIAL_HOST_UAT.md`; không thử chọn mode đã bị thay thế.

Đây là thay đổi source/session, **không có lệnh thêm bảng hoặc SQL mới cần chạy**. Giữ schema và quyền DB hiện có. Không tự thêm role mapping hoặc sửa ita_user_roles để thử lựa chọn. Nếu host thiếu migration của phase trước, dừng và đối chiếu đúng migration đã được duyệt; không chạy SQL phỏng đoán.

## Upload và bật

1. Sao lưu các file host trùng manifest ra ngoài webroot. Giữ backup config và DB hiện hữu ngoài repo/webroot. Áp dụng patch đúng nền, upload assets/templates/classes trước, includes/modules sau; chưa bật cờ trong lúc upload. Không upload ZIP, tests, mock, docs, manifest hoặc config local.
2. Dùng HTTPS. Với hosting không hỗ trợ biến môi trường, mở file cấu hình riêng đang dùng `includes/ita_database.local.php`, thêm dòng sau **trước câu return mảng cấu hình**; giữ nguyên cấu hình kết nối. Agent không đóng gói/ghi file này:

```php
if (!defined('ITA_ACCESS_ENTRY_ENABLED')) {
    define('ITA_ACCESS_ENTRY_ENABLED', true);
}
```

Hoặc đặt biến môi trường PHP `ITA_ACCESS_ENTRY_ENABLED=1` theo công cụ hosting. Constant nếu đã định nghĩa sẽ ưu tiên biến môi trường. Không bật/tắt cờ capability của dự án để thử Phase18.

3. Mở cửa sổ riêng tư: `/admin.php?op=ita&act=login`; Ctrl+F5. Phiên cũ phải đăng nhập/chọn lại. Xóa compiled cache Smarty chỉ bằng cơ chế quản trị host nếu cache không tự cập nhật; không xóa mã nguồn.

## Checklist UAT — user tự chạy, chưa nghiệm thu

| Thử | Kỳ vọng |
|---|---|
| Vào trang đầu | Intro, ảnh, một CTA Đăng nhập; không form credentials |
| Bấm CTA | Trang form riêng; input rõ ở Command/Focus, 390/768/1366px |
| Sai mật khẩu / bỏ trống | Thông báo phù hợp, không echo password, không tạo phiên được bảo vệ |
| Đăng nhập đúng | Đến chọn chế độ; trước khi chọn, API `/admin.php?op=ita&act=users` trả401 |
| Tài khoản Admin thực | Có Admin; chọn Admin hoặc Quyền được cấp để đầy đủ quyền hiện có |
| Admin chọn Hỗ trợ | Không thấy quản trị; URL users/API ghi tạo tài sản bị403 dù gõ trực tiếp |
| Tài khoản Hỗ trợ | Admin bị khóa; sửa value trong DevTools để POST Admin vẫn403 |
| Quyền chức năng tùy chỉnh | Giữ nguyên bằng Quyền được cấp; nhãn role Admin không tự mở toàn quyền |
| Chờ quá 5 phút ở bước chọn | Không vào được hệ thống, yêu cầu đăng nhập lại |
| Hủy chọn | Xóa phiên chờ, quay lại form, không giữ danh tính đã xác thực |
| Đăng xuất rồi đăng nhập lại | Chọn được chế độ khác theo quyền gốc |
| Thu hồi/khóa tài khoản từ phiên Admin khác | Pending không chọn được; phiên đang mở không tiếp tục API |
| Bỏ/giả CSRF khi chọn | 403; không tạo full session |
| QR hồ sơ thiết bị | Sau đủ các bước quay đúng thiết bị nội bộ, vẫn kiểm quyền/phạm vi |
| Hiệu ứng và giảm chuyển động | Mạch theo chuột, quầng nhỏ; không cản form; reduced-motion dừng |

Chế độ thấp hơn bỏ quyền scope.store, giữ nguyên danh sách bộ phận đang được cấp; Admin không có bộ phận phụ trách có thể thấy danh sách rỗng. Không tự cấp bộ phận chỉ để test PASS. Chế độ manager/support không phải hai bậc quyền bao trùm nhau; giao tập quyền có thể bỏ một số chức năng hỗ trợ vốn không có ở manager.

Kiểm HTTPS cookie Secure/HttpOnly/SameSite=Lax trong DevTools, request POST không có credential trong URL, console/network không404/CSP lỗi, ảnh và font tải được. Gửi kết quả từng dòng PASS/FAIL và mã tham chiếu lỗi; không gửi mật khẩu, cookie hoặc token.

## Rollback

Tắt constant thành false (hoặc env0 nếu không định nghĩa constant). Phiên context mới bị vô hiệu khi dùng tiếp; đăng nhập lại luồng cũ. Khôi phục đồng bộ các file backup nếu cần; không trộn nửa classes với includes mới. Không cần rollback SQL, DROP/DELETE hoặc restore đè DB. Nếu khôi phục source cũ hoàn toàn, user phải vô hiệu các phiên ITA đang mở bằng cơ chế session hosting đã xác minh trước; source cũ không biết giới hạn context mới.
