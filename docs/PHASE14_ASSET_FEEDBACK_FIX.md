# Phản hồi lưu tài sản — sửa FE ngày02/11/2026

User báo không thấy thông báo sau sửa thiết bị trên host. Source đặt asset-result bên trong assets-panel; editor có thể lưu khi panel nguồn bị ẩn, nên thông báo thành công cũng bị ẩn. Tái hiện bằng bài mới tests/ita_asset_feedback_browser.js: mở editor từ API-mock live, ẩn panel nguồn, lưu; trước sửa thất bại assertion visibility, sau sửa3checks đạt (thông báo thấy được, nội dung thành công, version/payload nguyên). Bài này chứng minh trường hợp cụ thể, chưa chứng minh đó là toàn bộ nguyên nhân user gặp trên host.

Sửa: chuyển vị trí asset-result ra sau page-heading trong main chung. Giữ nguyên API/payload/CSRF/version, lỗi trong form, auto-dismiss4giây hiện có. Đổi cachekey assetsJS tại layout. Không thay endpoint, PHP, DB hoặc quyền. Hồi quy ita_phase03_browser.js30checks đạt, không sửa selector/assertion. Lượt mở sessionQA mới bị trùngprofile; dùng lại phiênQA đang mở, không sửa browsersecurity.

User kiểm sau upload đồng bộ template/JS: mở Tài sản, sửa một trường đã xác định an toàn, lưu; thông báo nằm dưới tiêu đề trang trong4giây. Mở lại hồ sơ để đối chiếu dữ liệu. Nếu không thấy hoặc dữ liệu không đổi, gửi status/Response success của asset-save đã che dữ liệu nhạy cảm; không gửi CSRF/credential hoặc bấm lưu lặp để thử. TomSelect không phát thông báo riêng khi chỉ chọn option.
