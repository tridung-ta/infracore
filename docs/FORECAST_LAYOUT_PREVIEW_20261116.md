# Dự báo & ngân sách — bản local chờ duyệt

F18.FORECASTLAYOUT01, user duyệt hướng UI ngày16/11/2026. Chỉ FE, không PHP/SQL/DB/host/deploy. Giữ API, CSRF, version, điều kiện xác nhận thay snapshot và quyền server.

- Bộ lọc hiện sẵn; năm vẫn bắt buộc theo contract hiện tại, bộ phận/loại có thể Tất cả hoặc chọn độc lập.
- Tổng tiền đứng đầu cả DOM và bố cục; các khoản thành phần nhỏ hơn. Khoản có dòng thiếu dữ liệu và tổng phần đã tính bằng0 hiển thị Chưa đủ dữ liệu; khoản tính được một phần có ghi chú, không sửa giá trị tính toán.
- Nhãn nguồn phân biệt hiện tại/snapshot, thời điểm, năm và phạm vi lấy từ dữ liệu response. Không lấy tên bộ phận từ bộ lọc có thể không trùng snapshot. Trạng thái finalized giữ readonly.
- Kế hoạch, cấu hình và giải thích luôn hiện, bỏ details/summary; xem snapshot tách khỏi nút tạo mới/thay snapshot; chỉ hiện xác nhận khi đã có bản nháp.
- Khi nạp kế hoạch vào field, chỉ phát input cho giá trị có validity.valid để dùng cơ chế clearError hiện có. Browser đã tái hiện lỗi required trước khi nạp rồi xác nhận lỗi cũ biến mất sau nạp; không nới required/server validation.
- Surface đặc theo token, Command/Focus, font14px+, tổng32px, thành phần23px desktop và bố cục mobile theo nhãn.

Verify: Node syntax/diff đạt; Playwright CLI browser API giả56 checks, rows24 checks, bao gồm 3 vai trò, 2theme/3widths, snapshot/confirm/CSRF/version/failure/export MIME/signature/phân trang/large decimal/null/escaping. Ảnh .playwright-cli/forecast-layout-{command,focus}-{1366,768,390}.png; đã xem Focus390. Detector []; source review riêng. Test ban đầu thiếu server ERR_CONNECTION_REFUSED rồi khởi động Node loopback; test rows còn selector summary cũ đã cập nhật sang section, không sửa quyền để test đạt. DB/Apache/host chưa chạy.

URL local http://127.0.0.1:18779/?review=budget16#forecast, đã kiểm nhãn MOCK, không details, total đầu DOM. Static preview dùng dữ liệu minh họa; các POST lưu thật không bật. Chưa tạo gói upload; chờ user duyệt.
