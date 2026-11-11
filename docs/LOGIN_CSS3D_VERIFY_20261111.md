# F18.UI10 — Cụm máy chủ CSS 3D trên nền đăng nhập

11/11/2026, user yêu cầu nâng cấp hình nền thành3D. Source nền3935ffd. Chọn CSS3D có perspective và hình khối thật bằngDOM, không dùng raster hoặc chỉ skew ảnh. Three.js vẫn giữ phạm vi Phase13 theo AGENTS/DECISIONS; không thêm WebGL/dependency hoặc thay PHP/auth/SQL/config.

Ba rack có6mặt mỗi khối, rack giữa cao hơn, mặt trước có khe/bay và điểm sáng, đặt trên sàn phối cảnh. Scene perspective900px, các nhóm preserve-3d. Màu dùng semantic token Command/Focus. SVGmạch/orbit/hội tụ vẫn giữ phía sau; không che hoặc xoay chữ/form.

World nghiêng theo chuột: pitch-28→-8°, yaw-48→0°, tính từ vị trí viewport trong rAF sẵn có. Đây là nghiêng camera/object để thấy chiều sâu; orbit SVG vẫn xoay360theo chuột như đợt trước. Parent nổi nhẹ±6px/10giây bằng transform. Không thêm vòng rAF khi đứng yên, không animate kích thước/blur.

Reset xóa tilt khi leave/blur/resize hoặc motion gates; reduced/global/ẩn tab/pagehide dừng float theo gate hiện có. Touch không nhận mouse tilt. Nếu CSSpreserve-3d không hỗ trợ, ẩn riêng rack và giữ nền SVG; chưa kiểm trên browser cũ vật lý. Không thay spotlight nhỏ hoặc hành vi form.

## Kiểm chứng local thật

- `.tools/pw-ui.ps1 -s=assetday11 run-code --filename=tests/ita_login_signal_browser.js`:53kiểm đạt actual application fixture18773 fake transport; rack3/mặt18/perspective, non-2Dmatrix và tilt sau pointer ởCommand/Focus ×1366/768/390, orbitangle/hội tụ,7animation mới, bounds/input, transform/opacity, reduced/global reset.6ảnh `.tmp/login-signal-*`.
- ita_login_background_browser.js:39kiểm hồi quy đạt actual Smarty18768, pointer/reveal/halo/form/password/CSRF/touch và motion gates. Visibility/BFCache là event giả lập.
- Smarty render, node syntax2JS và diff check đạt; Impeccable detector2CSS trả[]. Đã xem ảnh desktop cảhai theme, form vẫn rõ, rack có cạnh/mặt trên.

Chỉ fixture local, không DB/host. Chưa benchmark GPU hoặc thiết bị vật lý; không tuyên bố đây là mesh/WebGL hoặc kiểm mọi browser. Runtime6file: shared partial, backgroundCSS/motionCSS/JS,2template access/login cache20261111-rack3d. Hoàn tác cả6file từ commit cha, không cần SQL. Không upload test/ảnhQA/tài liệu vào runtime.

Review độc lập không phát hiện defect: hình học mặt rack, giới hạn tilt/reset và gate đúng; đã xem Command/Focusdesktop vàCommand390, chữ/form đọc được. Review chưa đo GPU hoặc host.
