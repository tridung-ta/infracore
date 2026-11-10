# Cải thiện điều hướng bàn phím — 10/11/2026

Phạm vi F18.UI3: sidebar trên giao diện hiện hữu; không PHP, SQL, config hoặc deploy. Dùng Feature Development, Playwright CLI, Code Review và Git Feature Commit theo quy trình dự án.

Đã tái hiện: Shift+Tab từ logo trên drawer390px không tới nút cuối. Vòng Tab cũ chỉ lấy thẻ a, gồm liên kết ẩn, bỏ qua nút hiệu ứng/đăng xuất. Bản sửa chọn control thực sự hiển thị, không disabled/inert và tabIndex>=0; dùng cùng danh sách khi mở menu và khi quấn vòng Tab. Escape giữ hành vi đóng/trả focus. Template tăng phiên bản cache JS.

Kiểm chứng local bằng browser thật, RAM API fixture tại127.0.0.1:18767, không DB/host:

- `.tools/pw-ui.ps1 -s=navrefine run-code --filename=tests/ita_sidebar_keyboard_browser.js`: trước sửa thất bại Reverse Tab390; sau sửa10kiểm đạt tại390/600px, gồm nút, vòng thuận/ngược và Escape.
- Lượt thử768px dừng do nút mở menu không hiển thị: tablet dùng sidebar cố định. Đã chỉnh bài kiểm drawer sang600px, không sửa sản phẩm để ép test.
- `.tools/pw-ui.ps1 -s=navrefine run-code --filename=tests/ita_layout_refine_browser.js`:74kiểm đạt, Command/Focus tại1366/768/390, bảng/nút/dialog/focus/nhãn dài; không lỗi JS.
- `node --check` hai file JS runtime/test: đạt. `git diff --check` các file liên quan: đạt.

Chưa kiểm tài khoản thật hoặc DB; kết quả này không thay UAT10yêu cầu. TLS host sai tên miền ghi trong AUDIT_10_REQUIREMENTS_20261110.md vẫn cần hosting xử lý trước kiểm host.

Runtime thay đổi2file: assets/ita/js/ita-shell.js và templates/admin/ita/layout.tpl.html. Không đưa test/tài liệu lên runtime. Hoàn tác bằng hai file tương ứng từ commit cha, không đụng dữ liệu.
