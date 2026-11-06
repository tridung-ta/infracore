# Hòa nền khối giới thiệu đăng nhập — 06/11/2026

User chọn bỏ mảng nền vuông và hòa nền chuyển động; không đổi typography/spacing. Tái hiện Command tại1280px: computed background-image của `.login-hero` là radial-gradient riêng, hình chữ nhật589,6×695px. Đây là lớp trang trí cục bộ, không phải nền ambient toàn trang.

Sửa `ita-redesign-login.css`: background hero transparent. `login.tpl.html` đổi cachekeyCSS sang20261106-blend1. Hai file runtime, không đổi PHP/auth/CSRF/JS hoặc hành vi Swiper.

Kiểm `.tools/pw-ui.ps1 -s=loginblend run-code --filename=.tmp/login-blend-check.js`:26 kiểm đạt, cả2mode tại1280/768/390; hero không background-image/màu nền, không tràn, CSRFsynthetic giữ nguyên, ambient hoạt động, title51,2px/gutter64px ở1280 giữ nguyên. Hồi quy `tests/ita_command_ambient_browser.js`:21 đạt. Smarty render/diff check đạt; detectorCSS trả[]. Đã xem ảnh desktop Command. Không auth request/DB/host.

Bản vá bổ sung chỉ2file, áp sau gói13file sourcef3fad02 hoặc tương đương. Upload assets CSS trước rồi template, giữ đường dẫn; Ctrl+F5. Backup hai file host để rollback đồng bộ; không SQL/config. Gói được tạo từ commit chứa thay đổi này, manifest/hash kiểm riêng. Agent không upload/deploy.
