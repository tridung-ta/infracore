# F3.UI4 — Xem trước thay đổi, đồng bộ Command/Focus

10/11/2026, user yêu cầu cải tiến/phát triển song song và đồng bộ Command/Focus. Source nền5721177. Chỉ FE, không PHP/API/auth/SQL/schema/deploy.

Form tài sản có disclosure Xem trước thay đổi: lấy giá trị đang nhập, so sánh trước/sau qua formatter dùng chung; chỉ hiện trường thay đổi. Nội dung cập nhật khi nhập hoặc chọn giá trị, không POST. Khi mở editor mới, preview đóng và xóa nội dung cũ. Giữ nguyên required/validation, version, payload, khóa lúc lưu và xác nhận bỏ nội dung.

Sửa thông tin dùng baseline form lúc mở. Đổi trạng thái lấy trạng thái thật của hồ sơ làm mốc; lý do/ghi chú ánh xạ sang status_reason thực. Xóa mềm hiển thị tác động is_deleted0→1 nhưng giữ xác nhận xóa và lý do như trước. Nội dung dài theo giới hạn formatter được rút gọn; có thông báo rõ trong UI. Không tự lưu và không coi preview là kết quả server đã chấp nhận.

Hai giao diện dùng chung template, JS, bộ so sánh và luồng lưu; CSS dùng semantic token hiện có, không fork nghiệp vụ theo theme hoặc thêm màu riêng. Không đổi palette user đã duyệt.

## Kiểm thật và giới hạn

- `.tools/pw-ui.ps1 -s=navrefine run-code --filename=tests/ita_redesign_assets_browser.js`: lượt cuối68kiểm đạt trên static Smarty18768 với API stub, không DB/host.
- Matrix preview: Command/Focus ×1366/768/390px; kiểm changed-only/live update/XSS/bounds, no-write khi xem, giá trị hiện tại khi đổi trạng thái và reset khi mở lại. Có6ảnh `.tmp/asset-review-*`, đã xem cả hai theme390px.
- Suite giữ hồi quy tạo/sửa/ghi chú/trạng thái/xóa mềm/filter/lịch sử/version và UI ba vai trò. Đây không phải server authorization/DB integration.
- Hai lượt assertion mới đọc trước khi native details phát toggle nên chưa có nội dung; đã chờ nội dung/bảng render trước kiểm, giữ assertion. Không sửa sản phẩm để đổi timing native.
- Một lượt sau đó timeout30giây tại response bộ lọc nâng cao. Thêm query/control diagnostics vào lỗi; lượt cuối68đạt nhưng không tái hiện timeout kèm diagnostics. Chưa kết luận nguyên nhân hay đóng lỗi gián đoạn đã ghi ở các báo cáo trước.
- Node syntax runtime/test, Smarty render và diff check liên quan đạt; Impeccable detector CSS mới trả[]. Review độc lập không phát hiện defect trong preview.

Runtime4file: ita-assets.js, ita-asset-review.css mới, partial asseteditor.tpl.html và layout.tpl.html include/cache review1. Hoàn tác file từ commit cha, bỏ include CSS mới trước khi bỏ file; không dữ liệu. Không đưa test hoặc ảnh QA lên host.

Thử RAM local18767: Tài sản CNTT → hồ sơ → Sửa thông tin → mở Xem trước thay đổi → nhập Vị trí → so sánh; chuyển Command/Focus và thử lại. Chưa triển khai host hoặc ghi DB thật.
