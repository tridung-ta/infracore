# F3.UI2 — Tóm tắt và bỏ từng điều kiện tìm tài sản

10/11/2026, tiếp tục nghiệp vụ Tài sản CNTT theo user. Source nền cd47e0e. Chỉ FE dùng API data và bộ lọc hiện có; không PHP/SQL/schema/quyền hoặc deploy.

Hiển thị điều kiện đang chọn cho từ khóa, bộ phận, trạng thái, loại, năm mua và khoảng bảo hành. Mỗi nút có tên Bỏ lọc theo điều kiện; bấm/Enter xóa đúng input tương ứng, đồng bộ select/Tom Select, phát sự kiện lọc hiện có và trả focus về control đó. Điều kiện khác giữ nguyên. Đặt lại form ẩn tóm tắt khi không còn lựa chọn; không render lại nút khi dữ liệu nhãn không đổi.

Nhãn là **Điều kiện đang chọn**, phản ánh giá trị input, không tuyên bố đây là kết quả đã được server áp dụng. Không thay contract tìm kiếm, debounce, phân trang, giới hạn, payload hay phạm vi server. Giá trị không tin cậy hiển thị qua textContent; không HTML. Ngày hiển thị dd/mm/yyyy, payload date giữ ISO gốc.

Ảnh kiểm đầu phát hiện input ngày/năm trên390px vượt khung bộ lọc. Đã giảm min-width của grid item/control và chuyển một cột dưới480px; không ẩn input hoặc cắt bằng overflow.

Kiểm local: `.tools/pw-ui.ps1 -s=navrefine run-code --filename=tests/ita_redesign_assets_browser.js`, actual Smarty fixture18768 với API stub. Suite cũ36 và kiểm bổ sung summary/bỏ từng điều kiện/payload/keyboard/TomSelect/reset/XSS/nhãn dài/mobile. Không DB/host; kiểm role trong suite là UI giả lập, không chứng minh server authorization.

Node syntax runtime/test và diff check liên quan đạt. Smarty render đạt, dùng dữ liệu giả. Impeccable detector CSS ban đầu trả[]; phần bổ sung mobile dùng geometry, không token màu mới. Kiểm render RAM18767 bằng `.tmp/filter-summary-review.js`:4view Command/Focus1366/390, nút>=44px và nằm trong viewport; ảnh `.tmp/filter-summary-*`, đã xem desktop Focus/mobile Command.

Runtime4file: ita-assets.js, ita-shell.js, ita-asset-search.css mới và include/cache key search1 trong layout.tpl.html. Không upload test/preview/tài liệu. Hoàn tác về file runtime từ commit cha, bỏ include CSS mới trước khi bỏ file; không dữ liệu bị ảnh hưởng. Chưa triển khai host.

Kết quả cuối:46kiểm assets đạt; node3file/diff check đạt;4view render xác nhận đạt sau sửa mobile. Review phát hiện focus Tom Select bộ phận rơi về body khi data response rebuild options. Đã lưu/khôi phục focus ngay quanh rebuild ở bộ phận/loại, thêm assertion sau response cho cả hai; không ép focus nếu user đã chuyển sang control khác trước lúc rebuild.

Một lượt assertion bounds đo cả native select bị Tom Select ẩn nên thất bại; đã giới hạn phép đo control hiển thị, không bỏ kiểm bounds. Một lượt Advanced filters sent to API thất bại với chờ cố định300ms; thêm query diagnostics rồi lượt sau đạt. Chưa có bằng chứng root cause; đã thay chờ300ms bằng chờ response đúng category/year, giữ assertion payload, lượt cuối46đạt. Không kết luận retry tự chứng minh hết lỗi gián đoạn.
