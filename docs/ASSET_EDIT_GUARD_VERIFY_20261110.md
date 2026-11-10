# F3.UI1 — Bảo vệ nội dung đang cập nhật tài sản

Ngày10/11/2026, user chọn phát triển nghiệp vụ Tài sản CNTT: hồ sơ, tìm kiếm, cập nhật. Đối chiếu source thấy đã có CRUD, trạng thái/lý do, ghi chú, lịch sử phân trang và bộ lọc mã/tên/seri/bộ phận/loại/năm mua/bảo hành. Đợt cải tiến này xử lý mất nội dung khi đóng form, không tuyên bố viết mới các nghiệp vụ đã có.

## Thay đổi

So sánh giá trị form hiện tại với snapshot khi mở. Hủy, nút X và Escape đều qua cùng một guard: form chưa đổi đóng ngay; form có thay đổi hỏi xác nhận bỏ; hủy xác nhận giữ nguyên nội dung. Trở về đúng giá trị gốc không hỏi thừa. Guard dùng cho thêm/sửa/trạng thái/ghi chú/xóa mềm, giữ khóa đóng lúc đang lưu. Lưu thành công đóng như trước; lỗi server giữ form và nội dung.

Chỉ FE: assets/ita/js/ita-assets.js và cache key ở layout.tpl.html. Không PHP, endpoint, SQL, phân quyền, CSRF, version, schema hoặc dependency mới. Không lưu draft vào storage. Guard chỉ cho thao tác đóng form nội bộ, không phải autosave hoặc bảo vệ reload/đóng tab trình duyệt.

## Kiểm chứng

Lệnh `.tools/pw-ui.ps1 -s=navrefine run-code --filename=tests/ita_redesign_assets_browser.js` trên fixture static18768 và API stub trong test, không DB/host:

- Trước sửa: timeout3000ms chờ confirm-dialog sau Hủy form đã đổi; form thực tế đóng ngay. Tái hiện được thiếu guard.
- Sau sửa:36kiểm đạt. Có giữ nội dung khi không bỏ, Escape xác nhận bỏ, không phát POST khi bỏ, X trên390px và kích thước confirm, Escape trong confirm giữ draft, hoàn nguyên giá trị gốc đóng không hỏi, lỗi lưu giữ ghi chú.
- Hồi quy trong cùng suite: tạo1366/768/390px và payload, version update, loại ngừng dùng, trạng thái bắt buộc/lý do, xác nhận xóa mềm, lịch sử, text XSS, category, bộ lọc API và ba vai trò hiển thị action. Các kiểm vai trò là UI với API stub, không thay kiểm phân quyền server thật.
- Node syntax runtime/test và diff check liên quan đạt; không JS runtime error trong suite.

Bản local18767 dùng RAM mock hỗ trợ thử tay: Tài sản CNTT → mở hồ sơ → Sửa thông tin → thay Vị trí → Hủy → hủy/bỏ xác nhận. Không dữ liệu thực hoặc nghiệm thu host.

Hoàn tác hai file runtime từ commit cha; không cần SQL và không ảnh hưởng dữ liệu đã lưu. Chưa triển khai hoặc chạy ghi DB thật.

Review độc lập không thấy defect dirty-state/race/payload; lưu ý cache key đã xử lý bằng draft1. Render Smarty thực .tmp/render-ui.php bằng PHP8.3.36 đạt, dữ liệu giả không DB; GET local18767 trả HTTP200 và template chứa keydraft1.
