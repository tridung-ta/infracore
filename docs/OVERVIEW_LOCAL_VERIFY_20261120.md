# Tổng quan — bản xem trước local ngày 20/11/2026

F18.OVERVIEWLAYOUT01 đã hoàn thiện FE local. Không upload, push, deploy, sửa PHP/config hoặc thao tác DB. Các thay đổi có sẵn trong workspace được giữ riêng.

Mở trên cùng máy: http://127.0.0.1:18766/assets/ita/mock/overview-local.html#overview

Đây là bản MOCK dùng template và JavaScript Tổng quan thực, dữ liệu giả từ `assets/ita/mock/dashboard.json`. Không đăng nhập hoặc xác thực thật. Có thể thử bộ phận, nhóm đối chiếu, Làm mới và Command/Focus. Menu chức năng khác bị khóa riêng trong preview. Preview không được đưa vào gói runtime.

Nếu server đã dừng, mở PowerShell tại `D:\InfraCore`:

```powershell
node assets/ita/preview/build-overview-preview.cjs
node assets/ita/preview/serve-preview.cjs
```

Giữ cửa sổ lệnh mở; Ctrl+C để dừng. Server chỉ bind 127.0.0.1:18766, phục vụ thư mục static được cho phép, không thực thi PHP. Khi kiểm chứng, cổng này do tiến trình Node PID 31396 nắm.

## Phần thay đổi

- Bốn KPI độc lập, nhãn/phạm vi và chú thích số liệu rõ; 4 cột desktop, 2 cột tablet/mobile.
- Biểu đồ trạng thái toàn chiều ngang; tỷ lệ lỗi và đề xuất thay thế đặt cạnh nhau trên desktop, xếp dọc màn nhỏ. Mỗi biểu đồ có diễn giải và bảng đối chiếu.
- Tooltip richText, nhãn nhóm rút gọn, thanh chọn vùng khi hơn 8 nhóm; dữ liệu chart và bảng vẫn giữ toàn bộ nhóm.
- Bảng cuộn cục bộ, phân trang độc lập, tiêu đề danh sách cần thay thế và thông báo cấu hình mặc định.
- Làm mới khóa trong khi chờ; nếu đọc lỗi giữ nguyên chart, bảng và mốc dữ liệu. CSS dùng token hiện hành và chỉ đổi bố cục Tổng quan.
- Cache key JS mới. Review Agent chỉ phát hiện cache key cũ; finding đã sửa.

## Kiểm chứng đã chạy

| Loại | Lệnh | Kết quả |
|---|---|---|
| Browser API mock | `playwright-cli run-code --filename=tests/ita_phase10_dashboard_browser.js` | 9/9 |
| Browser API mock, 3 vai trò | `playwright-cli run-code --filename=tests/ita_phase11_dashboard_tables_browser.js` | 44/44: 41 nhóm, phân trang, XSS text, pending/error/empty, support bảo trì |
| Browser local static | `playwright-cli run-code --filename=tests/ita_overview_local_browser.js` | 44/44: 2 mode × 1366/768/390, bounding box/grid/overflow computed, filter/group, pending/error/chart instance, reduced motion, chỉ static GET local |
| JS syntax | `node --check` với dashboard JS, mock adapter và preview builder | Đạt |
| Static build | `node assets/ita/preview/build-preview.cjs`; `node assets/ita/preview/build-overview-preview.cjs` | Đạt |
| Smarty thực, không DB | `php tests/ita_phase03_render.php` | Đạt; compile template và escape giá trị giả |
| Design detector | `impeccable.cmd detect --json` trên CSS, JS dashboard và partial | `[]` |

Đã xem ảnh full page desktop/mobile Command/Focus ở `.tmp/dashboard-local/overview-{mode}-{width}.png`. Ảnh Focus desktop có menu mở do focus còn ở nút chuyển mode; menu là overlay hiện hành, không phải cột nội dung bị tràn. Lượt QA ban đầu của test mới có hai lỗi harness: đo khi motion chưa kết thúc và click nút sidebar khi viewport vẫn mobile; đã sửa chờ và kích thước trước thao tác, không sửa sản phẩm để qua test.

Tái hiện trước sửa bằng đúng bản JS lưu trước khi thay đổi (`.tmp/dashboard-local/repro-browser.js`): sau response 503 còn **0 SVG chart** nhưng mốc cũ vẫn hiển thị. Sau sửa, test mới xác nhận cùng các instance ECharts còn sống và timestamp giữ nguyên.

## Đối chiếu phạm vi bàn giao

| Yêu cầu | Chức năng | Kết quả |
|---|---|---|
| Chỉnh toàn trang Tổng quan | F18.OVERVIEWLAYOUT01 | Hoàn tất FE local; commit chứa tài liệu này |
| Gửi bản local trước | Preview được tạo từ template thực | URL phía trên; dữ liệu MOCK rõ ràng |
| Không tự upload lên host | Chỉ source/Node loopback | Không push/upload/deploy |
| Yêu cầu dự án #8 Dashboard | Bố cục/chart/bảng và trạng thái tải | Đã kiểm browser mock, chưa DB thật |
| Yêu cầu dự án #10 Responsive | 2 mode × 3 kích thước | Đã kiểm bounding box và computed grid |
| 8 yêu cầu dự án còn lại | Ngoài yêu cầu lần này | Không thay đổi kết luận nghiệm thu cũ, không kiểm lại |

PHP/HTTP auth/DB/EXPLAIN/Apache/host UAT và dữ liệu thực: **chưa chạy** trong lần này. Không cần migration hoặc thao tác production để xem preview; user chưa cần upload. Không tuyên bố toàn bộ dự án đã nghiệm thu. Hoàn tác riêng chức năng bằng commit đảo của commit này sau khi rà working tree, giữ các thay đổi khác.
