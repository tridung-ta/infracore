# BE-GATE UATPDF01 — bố cục PDF ngân sách

Trạng thái: user duyệt “tôi duyệt bắt đầu sửa” ngày16/11/2026. Đã triển khai source/local trong đúng phạm vi; không SQL/host. Kết quả tại UAT_PDF_LAYOUT_VERIFY_20261116.md.

Phạm vi: sửa báo cáo PDF ngân sách bị chữ nhỏ và tách khối tổng tiền giữa hai trang, giữ nguồn snapshot và số tiền.

Thay đổi dự kiến: classes/services/itaforecastpdf.class.php; classes/services/itaforecastexport.class.php chỉ nếu cần truyền cấu trúc trình bày ngân sách rõ ràng. Tách thông tin nguồn, bảng chi tiết và toàn bộ khối tổng; cỡ chữ dễ đọc, tiêu đề cột lặp khi qua trang, khối tổng không bị chia. Renderer hiện dùng chung cho báo cáo khác: phải giữ hồi quy tồn kho/sắp bảo trì; không áp dụng suy đoán cấu trúc ngân sách cho mọi bảng.

Migration: không có. Không thay công thức/tổng tiền, auth/session/API/CSRF/scope/SQL, thư viện hoặc quyền. Giữ escape, chặn tài nguyên HTTP/file ngoài và cơ chế thư mục tạm an toàn.

Rủi ro và backup: ngắt trang phụ thuộc độ dài tiếng Việt và mPDF; tạo PDF giả ngắn/dài/nhiều trang, render kiểm trực quan, đối chiếu nguồn/thời điểm và toàn bộ số tiền. Sao lưu hai file host trước upload, rollback bằng bản nguồn cũ. Agent chỉ sinh file tổng hợp local, không DB/host/deploy.

Giả định: user giữ snapshot demo đã lưu; không tính lại/thay snapshot để chữa trình bày. Chạy php -l file PHP sửa, kiểm pure/fixture export và ảnh PDF; không chạy test DB fixture có ghi.

Trả lời mong muốn: Duyệt UATPDF01 / Duyệt với chỉnh sửa / Không.
