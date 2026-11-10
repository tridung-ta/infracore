# F3.UI3 — Lịch sử hồ sơ tài sản dễ đọc

10/11/2026: tiếp tục phát triển nghiệp vụ tài sản. Source nền2044ebc; FE-only, không PHP/auth/SQL/schema/API/deploy.

Lịch sử trước đây hiện action code và JSON trước/sau. Nay dùng formatter ItaAuditView đã có ở nhật ký: tên thao tác tiếng Việt, bảng Nội dung/Trước/Sau chỉ liệt kê trường thay đổi, thêm nhãn thương hiệu/seri/cấu hình/OS/vị trí/nhà cung cấp/bảo trì. ID bộ phận/loại/người giữ vẫn ghi rõ ID, không dùng tên hiện tại để suy lịch sử. Mã action không biết giữ nguyên. Ghi chú thực tế được server audit thành asset.update nên hiển thị Cập nhật tài sản, không đoán loại thao tác từ dữ liệu.

Trong entry mở, bảng so sánh mở sẵn; JSON gốc giữ trong disclosure riêng đóng mặc định. Phân trang, giới hạn, bản ghi sai JSON, lịch sử rỗng, bảo vệ response cũ và phạm vi server giữ nguyên. Formatter escape bằng textContent, lọc key nhạy cảm như trước; header cột thêm scope=col. Không đọc/ghi DB hoặc tải toàn bộ lịch sử.

## Kiểm chứng thật

Playwright CLI `.tools/pw-ui.ps1 -s=navrefine run-code --filename=tests/<suite>.js`, static Smarty fixture18766/18768 với API stub:

- ita_audit_formatter_browser.js: trước sửa thất bại Asset history vocabulary is readable; sau sửa11kiểm đạt gồm nhãn, changed-only, header, XSS, JSON lỗi và lọc key nhạy cảm.
- ita_phase11_asset_history_browser.js:43kiểm đạt ba vai trò, trang đầu/cuối, lỗi API, clamp, loading, response muộn, rỗng, GET-only;1366/768/390px. Selector đếm entry được đổi sang asset-history-entry vì giờ có disclosure con, không bỏ kiểm số bản ghi.
- ita_redesign_assets_browser.js: lượt cuối52kiểm đạt; thêm nhãn action/bảng/JSON đóng và4view Command/Focus1366/390, xem ảnh `.tmp/asset-history-*`. Suite giữ các kiểm tạo/sửa/trạng thái/ghi chú/filter/version/quyền UI trước đó.
- Node syntax5file JS runtime/test, diff check liên quan và Smarty render đạt. Review độc lập không phát hiện defect trong diff; không kiểm DB/host.

Một lượt assets suite trước vòng cuối timeout30giây chờ response bộ lọc nâng cao đúng category/year. Lượt tiếp theo sau bổ sung kiểm ảnh52đạt, nhưng chưa có bằng chứng nguyên nhân; vấn đề gián đoạn bộ lọc ghi trước đó vẫn mở. Không ghi retry PASS là root cause hoặc kết luận mọi luồng hết lỗi.

Runtime3file: ita-assets.js, ita-audit-view.js và layout.tpl.html cachehistory1. Không migration/dependency mới. Hoàn tác ba file từ commit cha, không dữ liệu. User thử local18767: Tài sản CNTT → hồ sơ → Lịch sử; thêm/sửa dữ liệu giả để có bản ghi nếu RAM mới khởi động trống. Chưa deploy hoặc nghiệm thu production.

Impeccable detector scan2JS+layout trả4cảnh báo về style kế thừa (Inter, glow/halo và border-shadow). Các token/palette/font này được user duyệt và không đổi trong diff; giữ nguyên theo brief, không dùng cảnh báo để redesign ngoài phạm vi. GET local đã khởi động lại với template cache mới.
