# Phân bổ — căn hàng tải lại, 03/11/2026

Nguyên nhân: flex align-items:end căn nút theo cả khối select và đoạn hướng dẫn, làm nút thấp hơn ô chọn. Tách đoạn hướng dẫn thành phần tử cùng cấp, dùng grid ba cột; dưới 992px xếp một cột. Giữ ID, aria-describedby, nút và hành vi JS. Cache key pages CSS đổi sang 20261103-align1.

Kiểm fixture local18767 bằng `.tools/pw-ui.ps1 -s=alignment run-code --filename=.tmp/check-assignment-alignment.js`: desktop1366 select/hai nút đều y638.0625, đáy682.0625; 768/390 xếp dọc, không overflow. Ảnh `.tmp/assignment-alignment-{1366,768,390}.png`. Lượt đầu đo document cũ do điều hướng cùng hash không reload; sau reload nhận cache key mới và rule grid.

Hồi quy: `.tools/pw-ui.ps1 -s=alignment run-code --filename=tests/ita_redesign_assignments_browser.js` đạt, giữ nguyên test/selector và assertions quyền/CSRF/version/payload. Log `.tmp/assignment-alignment-regression.log`. Không DB/host/Apache; chưa đóng gói bản sửa này. Không PHP/SQL/server/API thay đổi.
