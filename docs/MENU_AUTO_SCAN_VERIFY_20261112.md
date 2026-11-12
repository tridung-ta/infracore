# F18.UI30 — Menu tự thu/mở và chuyển chức năng

Ngày 12/11/2026. FE-only; không PHP, SQL, session, API hay quyền mới.

Từ 768px dùng rail 76px, mở phủ 272px khi hover hoặc focus bàn phím; cột nội dung 96px không co giãn. Nút ghim đặt trong sidebar có aria-pressed. Rời chuột và focus sẽ thu sau 160ms. Escape thu và focus main. Chọn chức năng cũng chuyển focus main, tránh giữ mở sau click. Điện thoại giữ drawer/backdrop/focus trap. Menu cuộn riêng, tài khoản và theme giữ cuối khung.

Chuyển chức năng dùng live fade 320ms và scan 420ms cả Command/Focus, không screenshot hay delay route/API. Scan inert, không bắt pointer; hủy khi điều hướng tiếp, đổi theme, ẩn trang, pagehide, reduced-motion. Global UI_MOTION_ENABLED=false và contrast cao không tạo scan. Focus sáng vẫn có chuyển chức năng theo yêu cầu đồng bộ.

Kiểm thực tế: node --check ba file JS đạt. Playwright CLI session assetday12 chạy tests/ita_sidebar_auto_scan_browser.js: 67 đạt (hai theme, 1366/768/390px, hover/pin/focus/Escape/mobile/overflow/scan cleanup/reduced/global-off/không JS error). tests/ita_menu_all_views_browser.js: 30 đạt, các mục hiện trong RAM fixture và điều hướng nhanh. Xem ảnh desktop mở/thu và mobile. Nút bị brand che lúc đầu đã sửa; focus giữ menu sau click và nhãn brand đã sửa theo review độc lập, kiểm lại đạt.

Giới hạn: local RAM fixture 18767, không DB/host thật. Điều hướng không chứng minh mọi nghiệp vụ. Không deploy, không cập nhật ZIP ngày 11/11. Logs/ảnh ở .tmp, không runtime.
