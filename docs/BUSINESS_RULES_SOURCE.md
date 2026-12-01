# Quy tắc nghiệp vụ trích từ tài liệu Word

Bản trích văn bản; thứ tự ô bảng giữ theo tài liệu nguồn. Chưa phải bằng chứng triển khai.

4. Quy tắc nghiệp vụ mặc định (⚠ chỉnh được qua ita_settings)

4.1 Ma trận quyền

Chức năng

Admin IT

Quản lý hệ thống ⚠

NV hỗ trợ kỹ thuật

Phạm vi dữ liệu

Mọi bộ phận

Các bộ phận được gán

Chỉ bộ phận phụ trách

Quản lý user, bộ phận phụ trách, cài đặt, log

Có

Không

Không

Tạo/sửa tài sản

Có

Có (trong phạm vi)

Sửa trạng thái/ghi chú (trong phạm vi)

Xóa mềm / thanh lý

Có

Duyệt thanh lý

Không

Import / Clear Trash

Có

Import: có; Clear Trash: không

Không

Phân bổ – thu hồi

Có

Có

Thu hồi/nhận lại (trong phạm vi)

Ticket

Có

Xem, gán kỹ thuật viên

Xử lý ticket của thiết bị trong phạm vi

Giấy phép (xem key đầy đủ)

Có

Không (chỉ xem che)

Không

Dự báo & ngân sách, báo cáo

Có

Có

Chỉ báo cáo bảo trì của mình

Mọi truy vấn danh sách và mọi hành động theo id đều đi qua middleware kiểm tra phạm vi bộ phận; truy cập trực tiếp bằng URL vào thiết bị ngoài phạm vi trả về 403.

4.2 Trạng thái

Tài sản: in_use ⇄ maintenance; in_use/maintenance → broken; broken → maintenance; mọi trạng thái → retired (thanh lý, bắt buộc có lý do, không phân bổ được nữa).

Tồn kho không phải trạng thái riêng: là thiết bị chưa thanh lý và hiện không có phân bổ đang hiệu lực.

Ticket: pending → resolved hoặc failed; failed → pending (mở lại, ghi ita_ticket_events). Mở ticket sửa chữa tự đưa thiết bị sang maintenance; resolved trả về in_use nếu thiết bị đang có người dùng.

Mọi đổi trạng thái đều ghi log: ai, lúc nào, từ gì sang gì.

4.3 Cảnh báo (mức: info / warning / critical)

Giấy phép hết hạn: còn 30 ngày = warning, còn 7 ngày hoặc đã hết = critical. Dùng vượt mức: số chỗ đã cấp > tổng số chỗ = critical.

Bảo hành còn 30 ngày = warning.

Quá hạn bảo trì: hôm nay > next_maintenance_due (chu kỳ mặc định 6 tháng, chỉnh theo loại).

Cảnh báo được tính khi truy vấn/hiển thị và hiện trên chuông, dashboard, danh sách. Gửi mail hoặc cron là tùy chọn và là BE-GATE.

4.4 Vòng đời và đề xuất thay thế

Tuổi thọ chuẩn mặc định: máy tính 5 năm, màn hình 6, máy in 5, switch/router 7, thiết bị lưu trữ 5.

Điểm thay thế = 0,5 × (tuổi / tuổi thọ chuẩn) + 0,3 × min(số ticket sửa chữa 12 tháng / 3, 1) + 0,2 × (đang hỏng ? 1 : chi phí sửa 12 tháng / giá mua, tối đa 1).

Điểm ≥ 0,8: đề xuất thay thế; 0,6–0,8: theo dõi. Tỷ lệ lỗi theo loại = số thiết bị có ít nhất 1 ticket sửa chữa trong 12 tháng / tổng thiết bị loại đó.

Tuổi trung bình tính theo loại và theo phòng ban.

4.5 Dự báo và ngân sách (thuần quy tắc, không machine learning)

Ngân sách thay thế = tổng giá thay thế dự kiến của thiết bị đạt điểm ≥ 0,8 hoặc chạm tuổi thọ trong năm.

Ngân sách bảo trì = chi phí bảo trì trung bình mỗi thiết bị theo loại trong 3 năm gần nhất × số thiết bị còn dùng (thiếu dữ liệu thì dùng tỷ lệ cấu hình).

Thiết bị mua thêm = nhân sự tăng dự kiến của phòng ban (ita_budget_plans) × định mức thiết bị/người theo loại × giá mua mặc định.

Cộng dự phòng 10%. Hiển thị từng thành phần, cho đổi bộ lọc (năm, phòng ban, loại) và xuất Excel/PDF.

4.6 Import Excel

Tải file mẫu từ hệ thống; cột bắt buộc: mã thiết bị, loại, tên, seri, ngày mua, bộ phận, trạng thái.

Kiểm tra: trùng mã trong file và trùng với DB, loại/bộ phận phải tồn tại (map theo mã), ngày và trạng thái hợp lệ, số tiền hợp lệ.

Quy trình: tải lên → xem trước và báo lỗi từng dòng → user xác nhận → ghi trong transaction theo lô. Lỗi xuất ra file Excel riêng. Giới hạn đề xuất 5 MB / 5.000 dòng. Mỗi lần import ghi ita_import_batches và log.

4.7 Biên bản bàn giao

⚠ Mặc định: người nhận xác nhận trên hệ thống (tên, thời gian) và hệ thống xuất PDF biên bản có số, thông tin thiết bị, khung chữ ký. Lưu đường dẫn file vào ita_assignments.