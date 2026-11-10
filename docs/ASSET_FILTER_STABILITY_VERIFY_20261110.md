# F3.UI5 — Ổn định dropdown đồng bộ Command/Focus

10/11/2026, tiếp tục phát triển theo yêu cầu user và quy ước đồng bộ hai giao diện. Source nềnf19bf65. FE-only; không PHP/SQL/API/auth/quyền/deploy, không sửa thư viện upstream.

## Bằng chứng và thay đổi

1. Tái hiện có kiểm soát: gõ Máy trong loại tài sản rồi phát refresh danh sách. Catalog không đổi nhưng code vẫn destroy/recreate Tom Select, làm mất input/query. Bài kiểm thất bại ở category Command1366 trước sửa.
2. Giữ catalog tương đương giúp category đạt, nhưng chuyển sang gõ Văn ở bộ phận rồi refresh vẫn rơi focus về category. Diagnostic trước refresh: active department-filter-ts-control/query Văn; sau: cùng instance bộ phận, query rỗng và active category.
3. Instrument focus trong riêng context test tìm thấy stack `_onInput → refreshOptions → open → focus` của category cũ. Source Tom Select2.4.3 dòng217 dùng refreshThrottle mặc định300ms; callback có thể chạy sau blur và mở lại menu. Không phải kết luận dựa vào một lượt retry PASS.

Adapter options so sánh thứ tự/value/text/disabled và label/disabled của optgroup. Catalog không đổi giữ instance, query và focus; desired value vẫn sync riêng. Catalog thay đổi vẫn rebuild và giữ lựa chọn hợp lệ. Caller bộ phận/loại chỉ phục hồi focus khi control cũ thực sự bị tháo khỏi DOM.

Các danh mục hiện tại được tải sẵn trong bộ nhớ, không dùng remote loader của Tom Select: đặt refreshThrottle0 để lọc ngay, loại callback search muộn; debounce200ms của API danh sách giữ nguyên. Không mở rộng giới hạn danh mục hoặc dữ liệu.

## Kiểm local thật

Playwright CLI `.tools/pw-ui.ps1 -s=navrefine run-code --filename=tests/<suite>.js`:

- ita_asset_filter_stability_browser.js:16kiểm đạt, Command/Focus ×1366/768/390 cho bộ phận/loại; giữ cùng control/query/focus qua refresh, cập nhật catalog mới/selected value, optgroup disabled và native fallback. RAM18767; threshold0 chỉ trong context test để bao phủ enhanced control với catalog mẫu ít option, không đổi config runtime. Lượt đầu quên điều kiện fixture này nên waitForFunction timeout; không tính đó là lỗi app.
- ita_redesign_assets_browser.js:68kiểm đạt, actual Smarty18768 với API stub, có luồng chọn loại+năm mua và cả6view preview. Giữ assertion payload/quyền/version/validation.
- ita_focus_filter_select_browser.js:25kiểm đạt, pointer/keyboard/reset/options động/XSS/disabled/theme switch/native fallback trên RAM.
- Node syntax4file runtime/test, Smarty render và diff check liên quan đạt. Review độc lập không phát hiện defect, chưa benchmark danh mục lớn ngoài giới hạn hiện tại.

Không ghi DB/host. Hai lỗi tái hiện phía trên đã được sửa trong local; không khẳng định mọi timeout lịch sử cùng nguyên nhân hoặc production đã hết lỗi. Cần UAT host để đánh giá môi trường thật.

Runtime4file: ita-tom-select.js, ita-assets.js, ita-shell.js và layout.tpl.html cache stable1. Upload tương lai cần adapter trước caller; không có SQL/dependency mới. Hoàn tác cả4file từ commit cha, không dữ liệu. Test/preview không phải runtime upload.
