# Phase14 UI — Mở rộng Tom Select cho bộ lọc

Triển khai sau commit nhóm thử `313639f`. Cùng dependency2.4.3, ngưỡng mặc định>8; không thêm thư viện hoặc endpoint.

10ID: department-filter, filter-category_id, user-department, lifecycle-department/category, forecast-department/category/plan-department/config-category, dash-department. Không wildcard select, không trạng thái hoặc control mạng.

Mỗi điểm vẽ lại options có destroy trước, refresh sau khi phục hồi value; details toggle khởi tạo khi mở; lifecycle chọn nhóm đồng bộ original select và UI trước query/focus. Danh sách ngắn vẫn native. Nhóm chỉ commit sau pilot đã kiểm/commit.

## Verify

Lệnh: `& .tools/pw-ui.ps1 -s=ita-ui-qa run-code --filename=<test>`; HTML Smarty thật, Node loopback/API mock; Apache/DB/host chưa chạy.

- `ita_ui_tom_filters_browser.js`:32checks, cả10control với9options, sync, chuyển về native khi ngắn, giữ value và network không instance.
- `ita_phase03_browser.js`:30checks, lọc loại thực qua TS/query API, giữ assertions nghiệp vụ/quyền/version.
- `ita_phase08_browser.js`:63checks, vòng đời/phạm vi/bộ lọc.
- `ita_phase09_browser.js`:42checks, dự báo/query/snapshot/CSRF/version.
- `ita_phase10_dashboard_browser.js`:9checks đạt, layout/KPI/chart API mock.
- `ita_phase02_browser.js`: chưa chạy được; cần harness HTTP18769, ECONNREFUSED. Không tự khởi động auth/DB hoặc đánh dấu PASS.
- `ita_user_filters_browser.js`: lượt đầu chưa chạy được do thiếu preview18767 (ERR_CONNECTION_REFUSED). Hậu kiểm30/10 đã khởi động preview18767 và chạy nguyên bài: **12checks đạt, Node/RAM, không DB**; log `.tmp/phase14-preview18767/ita_user_filters_browser.out.log`. Không sửa selector/assertion.

Selector mới sửa thêm: phase03 `#filter-category_id` selectOption → `#filter-category_id-ts-control` và dropdown `[data-value="2"]`, vì fixture9loại đã vượt ngưỡng. Không nới/xóa assertion quyền/CSRF/version/payload. Test32 là fixture adapter, không thay tích hợp DB hoặc nghiệm thu từng bộ lọc với9dòng trên server thật.

F11.5: thêm các JS adapter/business thay đổi vào manifest release sau này; dependency upstream giữ nguyên manifest nhóm thử. Không tạo ZIP/upload/push/merge.

JS syntax7file, diff-check và detector đạt; review độc lập không phát hiện lỗi actionable. HTTP18769/DB, Apache và host vẫn chưa chạy; preview18767 đã được kiểm bổ sung như trên.
