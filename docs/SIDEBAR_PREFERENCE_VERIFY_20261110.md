# F18.UI6 — Ghi nhớ menu desktop và phục hồi khi resize

10/11/2026, tiếp tục cải tiến menu theo yêu cầu user. Source nền b8e3e5f; FE-only, không PHP/auth/quyền/API/SQL hoặc deploy.

Lưu tùy chọn trình duyệt `ita.sidebar.collapsed`:1thu gọn,0mở rộng, chỉ ghi khi user bấm nút desktop>=1200px. Khi tải lại chỉ giá trị1 bật collapsed, giá trị khác dùng mặc định mở rộng. Mobile vẫn dùng drawer độc lập, không ghi đè tùy chọn desktop. Truy cập storage có try/catch để lỗi SecurityError/quota không làm hỏng điều hướng. Không lưu thông tin tài khoản hoặc quyền. Resize chỉ đưa mục hiện tại vào vùng nav nhìn thấy.

## Kiểm chứng local thật

Browser Playwright CLI trên127.0.0.1:18767, chỉ RAM fixture, không DB/host:

- `tests/ita_sidebar_preference_browser.js`: trước sửa thất bại Collapsed desktop survives reload; sau sửa12kiểm đạt gồm lần đầu, reload cả hai trạng thái/ARIA, mobile không thay tùy chọn desktop, giá trị lạ và Storage getter/setter bị chặn; không JS error.
- `tests/ita_sidebar_current_browser.js`:22kiểm đạt Command/Focus1366/768/390px, thêm6case resize giữ mục hiện tại trong vùng nhìn thấy.
- `tests/ita_sidebar_keyboard_browser.js`:10kiểm đạt, Tab thuận/ngược và Escape.

Lệnh `.tools/pw-ui.ps1 -s=navrefine run-code --filename=tests/<suite>.js`. Không sửa assertion bảo mật, quyền hoặc payload. Đây là kiểm chức năng giao diện trên mock, không nghiệm thu DB/host.

Runtime2file: ita-shell.js và layout.tpl.html tăng cache preference1. Hoàn tác file từ commit cha; tùy chọn còn trong browser không chứa dữ liệu nhạy cảm và source cũ không đọc nó. Không có migration/config/dependency mới.

Review độc lập phát hiện class collapsed khôi phục trên mobile làm nút hiệu ứng có suffix FX từ CSS cũ. Đã giữ preference riêng và chỉ áp class ởdesktop>=1200px, resize khôi phục đúng. Thêm3assertion class/suffix/reload mobile; suite cuối12đạt, current22hồi quy sau sửa đạt. Không còn finding khác trong review.
