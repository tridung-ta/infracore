# Phase18 — Bố cục nhẹ hơn theo ảnh host

06/11/2026. User phản ánh nền mạch đè chữ/form, ảnh máy chủ3D tối nặng trong Focus. Phạm vi FE, không đổi auth/session/SQL/config.

- Thu khung nội dung về1200px, chia cột có khoảng cách thật; bỏ ảnh130%/margin âm khỏi bố cục mới. Tiêu đề nhỏ hơn, giữ một CTA Đăng nhập.
- Thay hình3D bằng SVG thiết bị/máy chủ dạng nét, nền trong suốt dùng token sẵn có. Không tải CSS chứa bitmap2,4MB nữa; asset cũ giữ nguyên để khôi phục.
- Giảm opacity nền mạch xuống0,2 desktop/0,12 mobile, mask khỏi vùng đọc bên trái. Motion theo chuột vẫn chạy và giữ gates hiện có.
- Trang form riêng bỏ hình minh họa trùng lặp; form và card chọn chế độ dùng surface rõ, viền1px ở form, bỏ bóng sâu. Form không bị mạch xuyên qua; thông báo/liên hệ cách nút rõ hơn.
- Chỉ sửa runtime `assets/ita/css/ita-access-entry.css` và `templates/admin/ita/access.tpl.html`; tăng cache CSS access2. Không PHP/DB; không thay config host.

Verify: suite `tests/ita_access_build_browser.js`90 kiểm đạt trên HTTP application/auth/session thật dùng transport SQL giả,18 ảnh Command/Focus ×3màn ×1366/768/390; không DB hoặc host UAT. Đã xem ảnh desktop/tablet/mobile, diff --check đạt. Test gồm welcomeCTA/keyboard, form/validation, pending/CSRF/giảAdmin, rollback, context và responsive; không coi suite này là kiểm MySQL/host. Các file mới được review riêng trước commit.

Review độc lập4ảnh xác nhận không clipping/overlap, yêu cầu cân dòng heading để tránh từ cuối đứng lẻ. Đã thêm text-wrap:balance và kiểm9case bổ sung:2theme ×2width không đè ảnh/chữ, heading balanced, SVG hiển thị, không tải CSSbitmap cũ. Đã chụp lại4ảnh welcome và nhìn ảnh desktop. Gói patch2file ở `artifacts/ita-phase18-layout-light/infracore-phase18-layout-light-2files.zip`, inventory/hash/source nằm MANIFEST.json; chỉ upload nội dung runtime/.

Áp dụng bản vá2file **sau gói Phase18 source380cd71**, không thay gói backend30file. Upload assets trước rồi template, Ctrl+F5. Không cần chỉnh cờ hoặc SQL thêm. Rollback hai file bằng backup đồng bộ; không liên quan tới dữ liệu hoặc phiên. Agent không upload/deploy.
