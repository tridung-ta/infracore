# Bố cục tiêu đề danh sách phiếu — 04/11/2026

User gửi ảnh tiêu đề/nút sát mép và yêu cầu chỉnh rồi gửi upload. Chỉ sửa CSS trình bày và cache key layout. Hàng tiêu đề thành grid hai cột, khoảng đệm24px, nền surface, viền/radius16px, khoảng cách tới bộ lọc20px; tiêu đề24px/đoạn mô tả14px; nút tạo phiếu dùng token accent/on-accent. Mobile một cột, padding20/16px, nút rộng đầy hàng, gap tới filter16px. Không đổi markup/JS/quyền/CSRF/version/payload hoặc bộ tìm thiết bị server.

Trước sửa `.tmp/ticket-heading-check.js` đo titleInset0/buttonInset0, headerBottom=filterTop. Sau sửa desktop inset25px (gồm1px viền), mobile17px, khoảng cách header/filter20 hoặc16px, nút45.5px, không overflow cả Command/Focus1366/768/390. Ảnh `.tmp/ticket-heading-{Command,Focus}-{1366,768,390}.png`; đã mở xem Command desktop/Focus mobile. Log `.tmp/ticket-heading-before.log`, `.tmp/ticket-heading-after.log`.

Lệnh: PHP8.3.36 `.tmp/render-ui.php` Smarty render đạt; `.tools/pw-ui.ps1 -s=ticket-layout run-code --filename=tests/ita_redesign_tickets_browser.js`:70/70 API-mock browser checks đạt, nguyên assertion/selector (quyền ba vai trò, payload/CSRF/version, uncertain/recovery). Log `.tmp/ticket-heading-regression.log`. Không DB/host/Apache; chưa nghiệm thu host. Cache key tickets CSS20261104-heading1.

Runtime cần upload đồng bộ hai file: assets/ita/css/ita-redesign-tickets.css và templates/admin/ita/layout.tpl.html. Cần nền Phase15 c74aeae hoặc tương đương; giữ file backup để rollback cả hai, không đổi DB/config. Manifest/hash actualZIP ghi ở DEPLOY_LOG sau khi đóng gói.
