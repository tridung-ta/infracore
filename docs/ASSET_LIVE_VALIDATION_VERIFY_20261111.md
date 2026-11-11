# F3.UI6 — Báo lỗi ngay tại trường nhập hồ sơ tài sản

11/11/2026, tiếp tục phát triển theo yêu cầu user, đồng bộ Command/Focus. Source nềnde7821a. Chỉ FE, không PHP/API/SQL/schema/quyền/deploy.

Đã đối chiếu ItaAssetValidation và ItaInput: mã/tên bắt buộc sau trim; giá không âm tối đa16chữ số và2số thập phân, không số0dẫn; ngày từ1000, bảo hành không trước ngày mua. Bộ hướng dẫn cũ chỉ kiểm khi submit. Bổ sung kiểm tra input/textarea có tên trong asset-edit-form khi rời ô; sau tương tác kiểm lại khi nhập để gỡ lỗi ngay khi đúng. Đổi ngày mua kiểm lại bảo hành. Select/Tom Select và form khác giữ luồng kiểm hiện có, không thêm live check gây focus lại control ẩn.

Không báo lỗi hàng loạt trước tương tác, không sửa giá trị nhập, không focus/reportValidity trong live validation và không POST. Lỗi có aria-invalid/aria-describedby; xóa lỗi giữ liên kết hướng dẫn. Nội dung thông báo không đổi thì không gán lại text để tránh lặp alert không cần thiết. Dùng chung assetRules cho live/submit, server vẫn kiểm dữ liệu và quyền khi lưu.

## Kiểm local thật

Lệnh browser `.tools/pw-ui.ps1 -s=assetday11 run-code --filename=tests/<suite>.js`:

- ita_asset_live_validation_browser.js: trước sửa thất bại whitespace name flagged on blur; sau sửa86kiểm đạt Command/Focus ×1366/768/390. Kiểm khoảng trắng, không sửa input, chỉnh đúng gỡ lỗi, giá0, ngày tối thiểu1000, ngày tương lai, bảo hành optional/cross-field, không cướp focus, ARIA, bounds và không POST. RAM18767,6ảnh `.tmp/asset-validation-*`; đã xem cả hai theme390px.
- Khi thêm kiểm form chưa tương tác, hai lượt đọc thấy giá01/lỗi từ form cũ vì modal mới còn chờ tải danh mục. Đã chờ asset-editor visible trước đọc trạng thái ban đầu; giữ assertion, không sửa sản phẩm theo lỗi timing của test. Lượt cuối86đạt.
- ita_redesign_assets_browser.js:68kiểm hồi quy đạt, actual Smarty18768 với API stub, payload/version/guard/preview/history/filter và UI ba vai trò.
- ita_redesign_licenses_browser.js:32kiểm đạt để kiểm không ảnh hưởng form dùng chung, gồm ngày/phân bổ/key/error/role UI; chỉ fixture, không dữ liệu thật.
- PHP8.3.36 tests/ita_phase03_unit.php:39pure/scripted checks đạt, không kết nối DB.
- Node syntax2file runtime/test, Smarty render và diff check liên quan đạt. Review độc lập không phát hiện defect trong diff; không tự xác minh DB/host.

Runtime2file: ita-form-guidance.js và layout.tpl.html cache20261111-live1. Dùng cùng code/token cho Command/Focus, không CSS hoặc dependency mới. Hoàn tác hai file từ commit cha; không cần SQL. Không deploy/ghi DB thật; test local bằng dữ liệu giả không thay UAT host.
