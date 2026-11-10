# F18.UI5 — Hiển thị mục điều hướng hiện tại

10/11/2026: tiếp tục cải tiến menu theo user. Source nền ced5eab; chỉ FE, không PHP/API/SQL/config hoặc deploy.

Đã tái hiện ở1366px: đưa danh sách lên đầu rồi chuyển Báo cáo, aria-current đúng nhưng mục đang mở nằm ngoài vùng nhìn thấy. Bổ sung revealCurrentDestination: đo cạnh mục và viewport nav, chỉ điều chỉnh scrollTop vừa đủ khi chuyển view hoặc mở drawer. Không dùng scrollIntoView làm cuộn trang ngoài; không animation mới hoặc đổi thứ tự focus. Mở drawer vẫn focus logo, dùng preventScroll; vòng Tab và Escape giữ nguyên.

Kiểm thật trên local RAM fixture18767, không DB/host:

- `.tools/pw-ui.ps1 -s=navrefine run-code --filename=tests/ita_sidebar_current_browser.js`: trước sửa thất bại command current report revealed1366; sau sửa16kiểm đạt, Command/Focus1366/768/390, chuyển Báo cáo/Tổng quan, mở lại drawer và scrollY trang không thay đổi khi mở.
- `tests/ita_sidebar_keyboard_browser.js`:10kiểm hồi quy đạt tại390/600px.
- `node --check assets/ita/js/ita-shell.js` và test mới: đạt; diff check liên quan đạt.

Runtime: ita-shell.js và layout.tpl.html tăng cache key current1. Hoàn tác hai file từ commit cha; không dữ liệu. Chưa kiểm browser/DB host. Bản local vẫn dữ liệu giả; không coi các kiểm này là nghiệm thu10yêu cầu trên host.
