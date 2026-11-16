# UATPDF01 — sửa bố cục PDF ngân sách

User duyệt ngày16/11/2026. Chỉ sửa renderer và điểm gọi xuất PDF ngân sách; không SQL/migration/config/DB/host, không đổi tổng tiền/snapshot/quyền/CSRF/audit.

Ngân sách dùng cờ trình bày riêng: thông tin nguồn tách gọn, bảng6cột có thead lặp, ghi chú9.5pt/nội dung10pt, số tiền định dạng chuỗi chính xác không float. Khối tổng tiền giữ liền với tiêu đề; các báo cáo Tồn kho/Sắp bảo trì vẫn dùng đường render mặc định. HTTP/file loader bị chặn và thư mục tạm kiểm ngoài webroot giữ nguyên.

## Verify thực tế

- php -l hai file runtime và test đạt; git diff --check đạt.
- tests/ita_uat_budget_pdf.php:20 checks, tạo4PDF giả bằng mPDF thật, HTMLescape/width/source/timestamp/totals, hồi quy generic; không DB.
- tests/ita_phase09_unit.php:134 pure/scripted; tests/ita_phase11_forecast_export.php:30 fake transport; tests/ita_phase09_exports.php: XLSX mở lại kiểm formula-as-text và PDF tiếng Việt thật. Đã đọc entrypoint/fixture, không transport DB thật.
- Render bằng PyMuPDF1.26.7 chỉ cài trong .tools/pdf-qa (không dependency production). Mẫu6dòng2trang, mẫu35dòng8trang, inventory/maintenance1trang mỗi mẫu. Cả hai budget có toàn bộ6dòng tổng trên cùng1trang, nguồn Snapshot đã lưu/thời điểm giữ; tự kiểm text không vượt page bbox, header lặp ở các trang chi tiết.
- Đã xem ảnh mẫu ngắn đầu/cuối, dài giữa/cuối và genericmaintenance. Vòng đầu mẫu ngắn3trang/tổng riêng; đã gom metadata và giảm padding tổng để còn2trang, giữ cỡ chữ. Nội dung ghi chú rất dài có thể làm tăng trang hoặc chia dòng chi tiết; không ép số trang bằng cách giảm chữ.
- Artifacts/ita-budget-pdf-20261116 có4PDF tổng hợp, PNG và verification.json. Không dữ liệu thật. Chưa host/Apache/UAT export từ DB thật; user upload2file rồi mở lại snapshot và xuất để đối chiếu.

## Bàn giao

Gói2file: classes/services/itaforecastpdf.class.php, classes/services/itaforecastexport.class.php. Sao lưu cả hai file host, upload cùng nhau, xuất lại PDF mới từ snapshot; không thay snapshot để chữa định dạng. Rollback bằng hai bản cũ. Không SQL/Composer/config trong gói.

## Xác minh lại trong lượt duyệt
Đã chạy lại PHP lint2file, PDF20, pure134, export30 và XLSX reopen; sinh mới4PDF rồi render lại. Lần đầu sandbox chặn mkdir ngoài webroot; không tính PASS, chạy với quyền tạo temp phù hợp mới đạt. Đã xem lại budget-short trang1/2, budget-long trang8 và maintenance trang1; tổng giữ liền, header lặp, không cắt chữ trong mẫu. Không DB/host.
