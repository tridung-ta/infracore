# Kiểm chứng bản xem thử truy cập — 06/11/2026

Phạm vi: `assets/ita/mock/access-welcome.html`, `access-login.html`, `access-roles.html`, `access-preview.css`, `access-preview.js` và `access-welcome-hero-v1.png`. Chỉ FE/MOCK; không thay login runtime, PHP, auth, session hoặc DB. Không phải nghiệm thu production.

## Bằng chứng browser và finish review

Runner: Playwright CLI với script `tests/ita_access_preview_browser.js`, entrypoint `http://127.0.0.1:18772/assets/ita/mock/access-welcome.html`. Kết quả do phiên triển khai ghi nhận: **57 checks đạt**. Documenter đọc lại script và xác nhận có đủ 18 capture tại `.tmp/access-preview/`; không chạy lại browser trong lượt tài liệu này.

Ma trận: Command/Focus × welcome/login/roles × 1366/768/390 px, chiều cao viewport 900 px. Script kiểm tra bounding box không tràn ngang và nhãn MOCK hiển thị ở từng trường hợp; kiểm tra ảnh Focus nằm trong figure và không đè copy ở cả ba chiều rộng. Các PNG là bằng chứng cục bộ tạm, không phải artifact runtime.

Luồng đã kiểm: welcome không có form và có một CTA chính; chuyển sang login riêng; required chặn form rỗng; demo chuyển sang chọn mode; fixture bị giới hạn theo mapping; handler từ chối area bị sửa; kết quả minh họa và nút chọn lại phục hồi focus; vào roles thiếu demo state quay lại login. Test kiểm sessionStorage không chứa chuỗi credentials giả, URL không chứa credentials, toàn bộ request quan sát được chỉ là GET tới loopback và không có lỗi console/page.

Finish reviewer phát hiện ảnh Focus nền đục lấn phần chữ ở lượt đầu. Bản sửa giữ ảnh Focus ở width 100%, margin-left 0 và khung riêng; reviewer xác nhận finding đã giải quyết ở 1366/768/390 px. Disposition: **ship cho FE/MOCK**.

## Nhất quán với hệ hiện hữu

Cả ba HTML giữ `data-ita-theme="a"`, Command/Focus và nạp `/assets/ita/css/ita-tokens.css`. CSS preview dùng semantic variables cho màu, rim cyan, glass/depth và focus outline; typography dùng Inter/system fallback. Form có label, native required/password, trạng thái khóa có chữ, kết quả dùng aria-live và chọn lại trả focus. Ảnh hạ tầng là trang trí, không mô tả telemetry thật. Không tạo theme, bộ token hoặc danh tính sản phẩm mới; không sửa `DESIGN.md` hay metadata Impeccable toàn cục.

## Nguồn ảnh

Ảnh gốc được tạo bằng ImageGen cho luồng này, không dùng ảnh stock. Source: `C:/Users/PC/.codex/generated_images/01a1ae96-4f25-7090-bab4-7fb2d95ebfe8/exec-ba3f55f2-cbb0-4ecf-89a4-08342be1fe7c.png`; bản dùng trong mock: `assets/ita/mock/access-welcome-hero-v1.png` (1672 × 941). Prompt đầy đủ được nhúng vào PNG bằng Impeccable embed-prompt; bản nguồn prompt cục bộ ở `.tmp/access-image-prompt.txt`. Nội dung yêu cầu minh họa 3D server/laptop/network switch, navy/cyan, không chữ/logo/UI hoặc claim giám sát mạng thật.

SHA-256 của PNG dùng trong mock: `FE878C6572A70C417792A4E8B66D5FEA0C32BBC1019CDF810360CED98CDBBB3A` (đọc bằng `Get-FileHash ... -Algorithm SHA256`). Hash áp dụng sau nhúng metadata; không suy ra hash của source trước nhúng.

## Giới hạn và phần chưa chạy

Mapping fixture hiện tại: Admin → admin/manager/support; Quản lý → manager/support; Hỗ trợ → support. Chính sách chọn mode thấp hơn chưa được user xác nhận cho production. JavaScript chặn lựa chọn giả mạo chỉ kiểm hành vi mock; không chứng minh server authorization. Không có xác thực mật khẩu thật hoặc điều hướng vào module runtime.

Chưa kiểm integration HTTP/DB/auth thật, CSRF/session, URL trái quyền trên server, Apache/host, screen reader, keyboard traversal toàn luồng hoặc user UAT. Browser test không chứng minh các phần đó. Runtime deployment, migration và quyết định BE thuộc BE-GATE18 riêng; mock và ảnh chụp không được tự động đưa vào gói runtime.
