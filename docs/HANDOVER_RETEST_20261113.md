# Kiểm thử trước bàn giao — 13/11/2026

> Cập nhật sau đợt làm sạch: 3 lỗi FE và các bài test giao diện lỗi thời bên dưới đã được sửa/kiểm lại trong [CODE_CLEANUP_20261113.md](CODE_CLEANUP_20261113.md). Nội dung bên dưới giữ kết quả trước sửa để đối chiếu. HTTPS host, rà SQL quyền mở rộng, legacy PHP và UAT DB/host vẫn chưa đóng.

**Chưa nên ký nghiệm thu hoàn tất.** Source có đủ 10 nhóm yêu cầu, nhưng lần rà này phát hiện 3 lỗi ứng dụng cần xử lý, HTTPS host chưa hợp lệ và còn thiếu nghiệm thu DB/host thật.

## Phiên bản và phạm vi

Kiểm HEAD `8047f74a14d7810453ef8031dc42604bbf995584` cộng các thay đổi có sẵn trong working tree, không phải chỉ ZIP đã upload. Runtime thay đổi chưa commit: `assets/ita/js/ita-operation-feedback.js`, SHA256 `6456951d6afe52c345244dff0108df9473d0107bedc1a46674402b8ac577777a`. Thay đổi giới hạn inline auto-expire vào nguồn thao tác/giữ chỉ dẫn thiếu quyền; reviewer không phát hiện regression cụ thể. Không tự commit hoặc ghi đè phần này của user.

Không thay mã ứng dụng/PHP/SQL/config trong đợt kiểm này. Không đăng nhập production, không gửi POST host, không chạy migration/seed/EXPLAIN/reset DB. Bài PHP/service dùng transport giả; browser dùng loopback18766/18767/18768/18770/18771/18773, server18773 là application thật với fake SQL, không đọc DB config. Giữ log các lượt thất bại; kiểm xác nhận có lý do được ghi riêng, không đổi thành PASS ban đầu.

## Lỗi ứng dụng/triển khai cần xử lý

| Mức | Vấn đề và bằng chứng | Hướng sửa |
|---|---|---|
| P1 host | HTTPS GET ngày13/11 với TLS mặc định bị hostname mismatch cho infracore.dung.derasoft.com. Không bypass hoặc gửi tài khoản. | Hosting gắn chứng chỉ đúng tên miền, sau đó kiểm login/cookie qua HTTPS chuẩn. |
| P2 chức năng | Hạ tầng mạng không khởi tạo: ita-network-live.js:92 query label theo for cũ, Tom Select đổi for sang network-department-ts-control; null.textContent gây TypeError, reads=[] dù user/quyền đã sẵn sàng. | Lấy label theo ID ổn định/select.labels hoặc truy xuất an toàn; kiểm cả nhãn tìm kiếm, chạy lại network CRUD. Không tăng timeout để che lỗi. |
| P2 bố cục | Tài sản768px tràn thật: document782px; table right781.922 trong wrapper620px, overflow-x visible. | Cuộn riêng .asset-table-wrap; giữ panel/dropdown không bị clip, kiểm lại tablet/mobile. |
| P2 feedback | ItaUi.autoDismiss(node,true) giữ lỗi theo primitive, nhưng bridge không biết argumenterror nếu caller chưa đặt role/data-state; phân loạiinfo và ẩn inline sau3s. | Truyền metadata lỗi từ primitive sang bridge; giữ assertion lỗi phải tồn tại để sửa. Không coi mọi thông báo lỗi đều bị lỗi này. |

Review độc lập tái hiện 3 lỗi ứng dụng; không sửa source trong yêu cầu kiểm thử này. Đường dẫn/probe chi tiết: .tmp/review-assets-overflow.js, review-forecast-overflow.js, các probe của reviewer và log suite dưới thư mục bằng chứng.

## Kết quả thực tế

| Nhóm | Kết quả |
|---|---|
| PHP pure/service/render | 39/39 lượt exit0, stderr rỗng; có XLSX mở lại và PDF tiếng Việt thật từ dữ liệu tổng hợp. Không cộng assertion lồng suite thành số kiểm độc lập. |
| PHP theo Git | 129 file lint đạt. |
| PHP toàn workspace đang hiển thị qua rg | 1582 file, 5 lỗi ở thư viện email/legacy; không phải toàn bộ runtime ITA lỗi. |
| JavaScript production ITA | 54 file node --check đạt. |
| Python vòng đầu | 9/12 bài đạt; 3 bài chưa đạt được phân loại bên dưới. |
| Browser vòng chính | 36/47 suite đạt; 11 chưa đạt gồm3lỗi thật,3assertion cũ,5fixture chưa sẵn sàng. |
| Browser fixture bổ sung | 5/5 suite QR/kiểm kê/báo sự cố đạt sau mở đúng fixture và render template hiện tại. Vòng chính vẫn giữ FAIL gốc. |
| QR độc lập | 12+14 roundtrip/boundary checks đạt qua jsQR decoder, không DB/network. |
| PDF bổ sung | Sau cài dependency QA riêng, PDF text/bounds/page/signature kiểm lại đạt; đã render và xem mẫu1trang cùng trangcuối mẫu2trang, chữ Việt/chữ ký không bị cắt. |
| Gói upload | 5 gói gần đây CRC/hash/inventory đạt;2gói cũ ccc9348/6b1083a không còn đủ artifact/REVIEW tại đường dẫn lưu trước, chưa tái xác minh được. Không tuyên bố kiểm nguyên chuỗi phát hành đầy đủ. |

## Những bài chưa đạt nhưng không kết luận lỗi runtime

- Forecast và Admin/audit: doc width đúng viewport; assertion bắt input nội bộ Tom Select được cố ý đặt x âm khi selected. Cần đo wrapper/controls nhìn thấy; không sửa vendor hay nới kiểm soát an toàn để ép PASS.
- Alerts: rail mới chủ động ẩn badge bằng CSS; assertion isVisible cũ không phù hợp trạng thái rail. Count/canonical state vẫn đúng; mở rail hoặc kiểm hidden nghiệp vụ riêng.
- SQL Phase14: file backfill có88 cặp role/key, preset hiện tại106; thiếu18 cặp inventory/incident thuộc phần mở rộng. Static contract chưa đồng bộ tài liệu/capability hiện tại. Không tự chạy lại backfill cũ; cần rà chiến lược cấp quyền trên host và hướng dẫn nâng cấp.
- PDF text vòng đầu thiếu pypdf. Đã cài pypdf/pdfplumber và phụ thuộc **chỉ** trong .tmp/qa-pdf-deps, không đổi PHP/runtime production. Follow-up đạt. Gói QA phải chuẩn bị dependency lại nếu đổi máy.
- Error HTTP fixture: thiếu require ItaAccessContext sau Phase18 và giả định logger PHP ghi vào stderr. Disposable copy thêm đúng dependency, cô lập error_log và giữ nguyên assertions đã đạt56 checks. Test gốc vẫn cần bảo trì; không thay source/test gốc hoặc nới privacy/assertion.
- Lint legacy PHP8.3: GetMXRR redeclare; __autoload không còn hỗ trợ; cú pháp curly-offset; một file demo PHPMailer cũ lỗi parse. Cần xác định và loại khỏi tập runtime bàn giao nếu không dùng hoặc xử lý tương thích bằng nhiệm vụ riêng, không xóa source cũ làm lối tắt.

## Đối chiếu10yêu cầu

Commit chức năng bên dưới kế thừa đối chiếu source đã rà ngày10/11; nguồn runtime hôm nay là HEAD+working tree nêu trên. Đây không phải chứng nhận deploy hoặc DB thật.

| # | Nhóm yêu cầu | Kết luận lần kiểm này | Commit chức năng tham chiếu |
|---|---|---|---|
| 1 | Đăng nhập, 3 vai trò, phạm vi bộ phận, log | Auth/session/quyền/log có source và fixture đạt; cần UAT tài khoản thật. | `8a4581a`, `1652264` |
| 2 | Tài sản 6 loại, chi tiết, 4 trạng thái, tìm kiếm nâng cao | Service/import/tìm kiếm đạt local; còn tràn tablet cần sửa, catalog6loại host chưa xác minh. | `bfe3539`, `1652264` |
| 3 | Phần mềm/giấy phép, key, thời hạn, hết hạn/vượt mức | Service/crypto/seat/reveal đạt local; hostkey/schema cần UAT. | `068931b`, `380cd71` |
| 4 | Bảo trì/ticket, thống kê số lần theo năm/thiết bị | Ticket/statistics/schedule local đạt; DB concurrency chưa kiểm. | `ddc9c87`, `c4c5942` |
| 5 | Vòng đời, tuổi/tuổi trung bình, tỷ lệ lỗi, đề xuất thay thế | Lifecycle rules/service/UI local đạt; cần dữ liệu thật. | `0c2e0a7`, `1652264` |
| 6 | Phân bổ/thu hồi, lịch sử, biên bản, quá hạn bảo trì | Assignment/return/PDF local đạt; luồng ký nhận DB thật chưa nghiệm thu. | `bfe3539`, `380cd71` |
| 7 | Dự báo thay thế/ngân sách và mở rộng phòng ban | Forecast unit/export/UI phần nghiệp vụ đạt; assertion bounds cũ cần bảo trì. | `2e95245`, `1652264` |
| 8 | Dashboard, biểu đồ, báo cáo Excel/PDF | Dashboard/reports/Excel/PDF có kiểm local; session alert assertion cũ cần cập nhật. | `a017327`, `380cd71` |
| 9 | Import Excel kiểm trùng/validate và export | Import/export local đạt, có XLSX mở lại; chưa chạy file thật qua host. | `bfe3539`, `380cd71` |
| 10 | Bootstrap 5/responsive/sidebar, tối ưu truy vấn MySQL | Responsive còn lỗi tablet; MySQL EXPLAIN/index/load chưa đủ nghiệm thu. | `f3fad02`, `1652264` |

## Danh sách browser vòng chính

| Suite | Vòng chính | Ghi chú |
|---|---|---|
| ita_redesign_final_browser | PASS |  |
| ita_redesign_assets_browser | FAIL | Error: Page no overflow 768 |
| ita_redesign_import_browser | PASS |  |
| ita_redesign_assignments_browser | PASS |  |
| ita_redesign_licenses_browser | PASS |  |
| ita_redesign_tickets_browser | PASS |  |
| ita_redesign_ticket_statistics_browser | PASS |  |
| ita_redesign_lifecycle_browser | PASS |  |
| ita_redesign_lifecycle_groups_browser | PASS |  |
| ita_redesign_forecast_browser | FAIL | assertion cũ; chưa sửa test gốc |
| ita_redesign_forecast_rows_browser | PASS |  |
| ita_redesign_reports_browser | PASS |  |
| ita_redesign_dashboard_tables_browser | PASS |  |
| ita_redesign_alerts_browser | FAIL | assertion cũ; chưa sửa test gốc |
| ita_redesign_user_create_browser | PASS |  |
| ita_redesign_user_profile_browser | PASS |  |
| ita_redesign_user_filters_browser | FAIL | Error: Error persists for correction |
| ita_redesign_admin_audit_browser | FAIL | assertion cũ; chưa sửa test gốc |
| ita_redesign_permissions_browser | PASS |  |
| ita_audit_formatter_browser | PASS |  |
| ita_redesign_network_live_browser | FAIL | TimeoutError: locator.waitFor: Timeout 30000ms exceeded. |
| ita_redesign_network_3d_browser | PASS |  |
| ita_inventory_browser | FAIL | fixture bổ sung đạt |
| ita_inventory_race_browser | FAIL | fixture bổ sung đạt |
| ita_incident_browser | FAIL | fixture bổ sung đạt |
| ita_incident_admin_browser | FAIL | fixture bổ sung đạt |
| ita_incident_race_browser | FAIL | fixture bổ sung đạt |
| ita_access_sequential_browser | PASS |  |
| ita_access_steps_preview_browser | PASS |  |
| ita_signin_layout_browser | PASS |  |
| ita_permission_layout_browser | PASS |  |
| ita_login_circuit_browser | PASS |  |
| ita_ecosystem_art_browser | PASS |  |
| ita_art_continuity_browser | PASS |  |
| ita_theme_slide_browser | PASS |  |
| ita_menu_scenes_browser | PASS |  |
| ita_menu_all_views_browser | PASS |  |
| ita_menu_fluid_browser | PASS |  |
| ita_sidebar_unfold_browser | PASS |  |
| ita_sidebar_auto_scan_browser | PASS |  |
| ita_focus_filter_select_browser | PASS |  |
| ita_asset_filter_stability_browser | PASS |  |
| ita_asset_live_validation_browser | PASS |  |
| ita_asset_feedback_browser | PASS |  |
| ita_topbar_feedback_browser | PASS |  |
| ita_notice_dismiss_browser | PASS |  |
| ita_dashboard_heading_bounds_browser | PASS |  |

## Điều kiện còn lại trước chốt bàn giao

1. Sửa3lỗi ứng dụng rồi chạy lại các suite liên quan; cập nhật test cũ theo contract đã xác minh, không bỏ assertion security.
2. Xử lý HTTPS host; đối chiếu source thực upload với bản đã kiểm và các thay đổi chưa commit. Không tự push/deploy hoặc đổi config.
3. User nghiệm thu trên DB test/host đúng tài khoản Admin/Quản lý/Hỗ trợ/quyền tùy chỉnh: phạm vi403, CSRF, CRUD/import/giao-thu hồi/bảo trì/báo cáo. Chạy SELECT/EXPLAIN và kiểm index/grants/catalog trên môi trường được xác nhận; chưa có kết quả thực trong lượt này.
4. Chốt migration đã chạy, backup/rollback và dependency runtime; không chạy lại toàn bộ SQL cũ. Chuẩn bị gói cố định-source có manifest/hash sau khi hoàn thành sửa/verify, user tự deploy FileZilla.

Bằng chứng thô: .tmp/final-handover-20261113/{SUMMARY.json,php-results.json,python-results.json,browser-results.json,fixture-followup-results.json,all-workspace-php-lint.json,js-syntax.json,sql-preset-diff.json,host-readonly.json,package-results.json}. Log PDF follow-up và error-http-isolated-fixture-followup.log lưu cùng thư mục. Không đưa fixture/log/session/config vào runtime upload.
