# F18.UI14 — Focus sáng nhất quán trước/sau đăng nhập

11/11/2026, user làm rõ Command tối/Focus sáng cần giữ để màn truy cập khớp giao diện trong hệ thống. F18.UI13 đổi loginFocus thành slate là cách hiểu lệch; điều chỉnh này thay thế override034e940, không rewrite lịch sử Git hoặc đổi workspace.

Gỡ đúng block slate dành body.login-page. Focus trở lại palette sáng đã duyệt eff4ff/surface trắng/chữ xanh than, native color-scheme light. Command giữ nguyên palette tối. Thêm token bóng173b5826 cho hình minh họa và static drop-shadow riêng Focus để phân biệt hình/nền, không đổi ảnh gốc, không tạo khung nền vuông và không animate filter. Bố cục, motion, payload và quyền không đổi.

Kiểm `.tools/pw-ui.ps1 -s=assetday11 run-code --filename=tests/ita_login_focus_slate_browser.js`:31kiểm đạt Command/Focus ×welcome/signin ×1366/768/390; body/muted/input contrast>=4,5:1, Focus light và nền khớp workspace, bounds không tràn. Giữ tên file test lịch sử, cập nhật contract theo yêu cầu mới; không nới contrast/bounds.6ảnh `.tmp/focus-match-*`, đã xem Focuswelcomedesktop.

Smarty render, node syntax test và diff check đạt. Review độc lập không phát hiện defect, xác nhận phạm vi shadow/cache và giữ kiểm tương phản. Chỉ fixture local18773/RAM18767, không DB/host, chưa GPU/network thiết bịthật. Không PHP/auth/session/SQL/config/deploy.

Runtime4file: ita-tokens.css, ita-access-layout.css,2template access/login cachefocus-match. Hoàn tác4file từ commit cha nếu cần, không dữ liệu. F18.UI13 và báo cáo slate là lịch sử, không mô tả trạng thái sauF18.UI14.
