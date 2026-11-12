# F18.UI38 — Tự ẩn 3 giây và rà bố cục thông báo

Nguyên nhân thật: UI36/UI37 chỉ hiển thị notice, chưa có dismiss timer; login/error còn giữ ưu tiên6/10giây. Không quy lỗi cache/upload khi source thiếu chức năng.

UI38 thêm timer3000ms cho mỗi notice thực sự được hiển thị (success/error/info/pending). Tin mới hủy timer cũ và được đủ3giây; ưu tiên login/error cũng giới hạn3giây. Clear/pagehide dọn timer; quay lại tab quá hạn ẩn tin cũ. History50 giữ nguyên. Inline success/info (như Đã tải số liệu) cũng ẩn3giây bằng class, textmới bỏ class và chạy lại; inline error và progress vẫn giữ để sửa/theo dõi. Không thay dữ liệu/hành vi API/auth.

Bố cục: slot44px, mobile giữ hàng ổn định; history cố định bên phải slot, không nhảy khi noticeẩn kể cả1920px. Header/dashboardheading wrap hợp lý, Làm mới min44. Rootdashboard ngoài chỉ là container transparent nên bỏ overflowclip để nút gócphải không bị cắt; bảng vẫn cuộn trong wrapper của nó.

Verify local RAM18767/Playwright assetday12:

- tests/ita_notice_dismiss_browser.js:52 đạt với thời gian chờ thật (2.4s còn hiện/3.25s ẩn),2theme1920/1366/768/390, history/timer mới độc lập/inline success, header/nút lịch sử không nhảy và headingrefresh không đè.
- tests/ita_topbar_feedback_browser.js:65 đạt hồi quy layout/history/contrast/accessibility/nguồn tin.
- tests/ita_dashboard_heading_bounds_browser.js:24 đạt, overflowroot/hit-test góc nút/nohorizontaloverflow hai theme4width. Xem ảnh sửa góc nút desktop/mobile.
- node --check controller đạt. Review độc lập tái hiện nút history nhảy197px trên1920; fixedposition slot và regression52 xác nhận xử lý. Tổng141 kiểm tra local; không cộng các lượt thử cũ.

Chưa host/DB hoặc thiết bị thật. Lỗi form vẫn không tự xóa khỏi trường, chỉ notice trên thanh tựẩn; Trung tâm cảnh báo không bị tựẩn. Bản upload UI37 trước chưa có timer, cần áp gói sửa mới.
