# Phase14 UI — Tom Select nhóm thử, 30/10/2026

Source/local, API mock; **kiểm Apache: chưa chạy**. Không DB/host/gói/upload/push/merge.

## Phạm vi

Tom Select2.4.3 standalone complete +theme Bootstrap5, LICENSE Apache2.0 đọc trong gói; không có NOTICE riêng trong artifact. Manifest `PHASE14_TOM_SELECT_MANIFEST.json` ghi nguồn, ngày phát hành12/02/2025, SRI registry và SHA-256 member/file. Vendor nguyên byte, `.gitattributes` bảo toàn checksum qua checkout.

Chỉ bốn ID: `edit-department_id`, `edit-category_id`, `handover-target`, `ticket-technician`. `window.ITA_SELECT_THRESHOLD` là ngưỡng cấu hình JS (số nguyên không âm), mặc định8; đếm option có value khác rỗng, chỉ enhance khi số lượng lớn hơn ngưỡng. Danh sách ngắn vẫn native. Chưa mở rộng các bộ lọc trong commit này.

Destroy trước thay DOM/options, khởi tạo sau render/show; giữ lựa chọn chưa lưu khi destroy; đồng bộ disabled, native validation và reset. Renderer tạo DOM/textContent, không innerHTML. Không thêm remote search/endpoint, không đổi bộ chọn thiết bị ticket hoặc phân trang server.

## Kiểm thực

Lệnh browser: `& .tools/pw-ui.ps1 -s=ita-ui-qa run-code --filename=<file>`.

| File/lệnh | Kết quả | Phạm vi |
|---|---|---|
| `python -B -X utf8 .tmp/prepare-tom.py` | SRI đúng,3file upstream copied | Artifact chính thức; không chạy script package |
| `tests/ita_ui_tom_browser.js` |22checks đạt|Ngưỡng8/9,4ô, FormData exact/CSRF/version, required/focus/reset/disabled, escape, giữ selection, cleanup, bounds1366/768/390 Command/Focus |
| `tests/ita_phase03_browser.js` |30checks đạt|9loại+9bộ phận, chọn bằng chuột/bàn phím, submit request thực qua API mock, version/role/error giữ nguyên |
| `tests/ita_phase07_browser.js` |70checks đạt|9kỹ thuật viên, khởi tạo khi busy rồi mở khóa, assignment payload, scope/CSRF/version/cost/asset picker giữ nguyên |
| `tests/ita_phase05_browser.js` |35checks đạt|9người nhận, click phân trang server, đổi về bộ phận native ngắn, payload version/recipient/CSRF, role/conflict/unknown-result |
| `tests/ita_phase05_pdf_browser.js` |18checks đạt|Transport/role/PDF control qua mock; không chứng minh PDF/DB thật |
| Smarty |`.tmp/render-ui.php` render thật với dữ liệu giả đạt|Không bootstrap/DB |
| JS syntax |`node --check` adapter và3file nghiệp vụ đổi|Đạt |
| Detector |`impeccable.cmd detect --json assets/ita/js/ita-tom-select.js assets/ita/css/ita-tom-select.css`|Không phát hiện |

Screenshot adapter6ảnh ở `.tmp/pw-output/`, đã nhìn mobile Command. Browser Node fixture dùng CSP từ module ITA; không thay Apache/rewrite/ita_mode, MIME/CSP host cuối nằm checklist host. API mock không chứng minh quyền server/SQL thật.

## Test được đổi selector/fixture

| Test | Trước → Sau | Lý do và assertion giữ |
|---|---|---|
|phase03|selectOption category/department → combobox `*-ts-control`, dropdown `*-ts-dropdown [data-value]`, ArrowDown/Enter|Fixture tăng9lựa chọn để thực sự enhance; giữ toàn bộ30assertions quyền/version/payload |
|phase07|selectOption technician → TS control/dropdown value222|Fixture9kỹ thuật viên; giữ70assertions kể cả CSRF/cost/version/asset picker |
|phase05|selectOption user111 → TS control/dropdown; bounding rect select → wrapper nếu enhanced|Fixture9người; tăng kiểm width>100; giữ assertion role/CSRF/version/pagination/error; bộ phận ngắn vẫn native |

Không xóa/nới assertion bảo mật. Thêm chẩn đoán timeout vào phase05 để giữ last checkpoint, request mock và busy state khi thất bại.

## Lỗi đã tái hiện và sửa

- Native select mất giá trị chưa lưu sau destroy upstream: adapter chụp selected values trước destroy và phục hồi; test22 kiểm giữ lựa chọn qua reinit.
- Phân trang mobile không phát request: đã ghi pointerdown/mousedown vào nút Sau, mouseup/click rơi sang phần tử khác, busy=false và chỉ có requestpage1. Nhãn dài đổi chiều cao khi blur. CSS ITA giữ single select một dòng/ellipsis, không wrap; closeAfterSelect=true. Bài35checks đã qua sau sửa, không force click hoặc nới assertion.
- Hồi quy ticket ban đầu báo CSRF vì harness Smarty gán meta giả khác contract test cũ. Harness riêng được đổi meta về rỗng để test inject qa-token như thiết kế; không sửa runtime hoặc assertion CSRF.
- Phiên Node/browser ngừng giữa lượt: khởi động lại helper loopback ẩn với pid/log trong `.tmp`; không gọi đó là lỗi runtime ứng dụng.

## F11.5

Allowlist chính xác3file upstream từ manifest +`ita-tom-select.js`/CSS và các template/JS liên quan. Không gộp cả package, demo, tgz, sourcemap không dùng, `.tools/.tmp` hoặc browser artifacts vào runtime. ZIP thật chưa tạo/kiểm. Host cần kiểm asset response không phải HTML/redirect và Console/CSP; Apache chưa chạy.
