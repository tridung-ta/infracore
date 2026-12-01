# Rà soát 10 yêu cầu bắt buộc — 10/11/2026

## Kết luận

**Có đủ các module tương ứng với 10 nhóm yêu cầu trong source hiện tại. Chưa thể xác nhận hoàn thành 100% điều kiện nghiệm thu trên DB/host.** Không phát hiện thiếu hẳn một nhóm chức năng bắt buộc trong phạm vi rà này. Phần tối ưu MySQL của yêu cầu 10 chưa đủ bằng chứng thực nghiệm để chốt đạt.

Source được rà: HEAD `7bd309f8e43a6241d88396f69884edb13a25cf74`, bao gồm luồng truy cập mới nguồn `8a4581a`. Không xác nhận đây là đúng bản đã được upload lên host. Rà source + chạy kiểm thử local, không đọc credential, không kết nối DB, không chạy migration/seed/SQL ghi hoặc deploy. Không sửa mã ứng dụng. Giữ nguyên các thay đổi tài liệu/SQL manual và bài local UAT có sẵn của user.

## Bảng đối chiếu

“Đã có” dưới đây nghĩa là có đường xử lý server, giao diện và kiểm thử local tương ứng; không phải chứng nhận dữ liệu, SQL hay production.

| # | Yêu cầu | Đối chiếu chức năng/source | Kết luận local | Commit liên quan |
|---|---|---|---|---|
| 1 | Đăng nhập, 3 vai trò, phạm vi bộ phận, log | Auth/limiter/CSRF; preset Admin IT, Quản lý, Hỗ trợ và capability riêng; guard server/store/department; audit theo user. Luồng mới bắt buộc Intro → credential → xác nhận quyền gốc, không tự chọn Admin. [Auth](../classes/services/itaauthservice.class.php), [permissions](../classes/security/itapermissions.class.php), [scope](../classes/dao/itauserobjectinfo.class.php), [audit](../classes/services/itaauditservice.class.php). | Đã có; các bài auth/session/quyền đang đạt. Cần UAT tài khoản thật và cấu hình quyền host. | `8a4581a`, `1652264` |
| 2 | Tài sản 6 loại, chi tiết, 4 trạng thái, tìm kiếm nâng cao | Tạo/sửa/xóa mềm/đổi trạng thái có lý do; danh sách + lịch sử; lọc từ khóa, bộ phận, loại, năm mua, bảo hành. [DAO](../classes/dao/itaassetobjects.class.php:46), [service](../classes/services/itaassetservice.class.php), [validation](../classes/services/itaassetvalidation.class.php). [Catalog khởi tạo](../database/host/phase01_initial_catalog.sql:9) có 6 loại: máy tính, màn hình, máy in, mạng, lưu trữ, phần mềm. | Đã có source và SQL catalog. **Chưa đếm/xác nhận 6 loại đang active trong DB host.** | `bfe3539`, `1652264` |
| 3 | Phần mềm/giấy phép, key, thời hạn, hết hạn/vượt mức | CRUD/cấp phát/thu hồi seat; key mã hóa, trả mask; xem key cần quyền/password/audit, tự ẩn. [Service](../classes/services/italicenseservice.class.php), [reveal](../classes/services/italicensereveal.class.php), [cảnh báo](../classes/dao/italicenseobjects.class.php:43). | Đã có. Cần xác minh encryption key, schema và quyền ứng dụng trên host. | `068931b`, `380cd71` |
| 4 | Bảo trì/ticket, thống kê số lần theo năm/thiết bị | Tạo, phân công, xử lý, chi phí, đồng bộ trạng thái tài sản, lịch bảo trì; [thống kê](../classes/dao/itaticketobjects.class.php:95) có năm/asset, nhóm loại/trạng thái, số phiếu/chi phí và phân trang. | Đã có. Năm thống kê là **năm mở phiếu**, không năm hoàn tất; UI và truy vấn thống nhất cách hiểu này. | `ddc9c87`, `c4c5942` |
| 5 | Vòng đời, tuổi/tuổi trung bình, tỷ lệ lỗi, đề xuất thay thế | [DAO vòng đời](../classes/dao/italifecycleobjects.class.php:48), rules/score và giải thích; nhóm bộ phận/loại; thiếu đầu vào được đánh dấu. | Đã có. Tỷ lệ lỗi dùng thiết bị có sửa chữa trong cửa sổ 12 tháng, không phải tổng số ticket chia số thiết bị. | `0c2e0a7`, `1652264` |
| 6 | Phân bổ/thu hồi, lịch sử, biên bản, quá hạn bảo trì | Giao người/bộ phận, thu hồi, xác nhận đúng người, lịch sử có phân trang; [assignment](../classes/services/itaassignmentservice.class.php), [biên bản PDF](../classes/services/itahandoverservice.class.php), [cảnh báo](../classes/services/itadashboardrules.class.php:40), [lịch chuẩn](../classes/services/itamaintenanceschedule.class.php). | Đã có; PDF thực đã tạo trong lượt kiểm này. Cần UAT hai phiên, lịch và dữ liệu thực. | `bfe3539`, `380cd71` |
| 7 | Dự báo thay thế/ngân sách và mở rộng phòng ban | [Forecast DAO](../classes/dao/itaforecastobjects.class.php:107), công thức thay thế/bảo trì/mua thêm, tham số năm/phòng ban/loại, snapshot kế hoạch, Excel/PDF. | Đã có. Là mô hình công thức được duyệt; mua thêm = ceil(nhân sự tăng × định mức), dự phòng 10%; không ML và không tự trừ tồn kho. | `2e95245`, `1652264` |
| 8 | Dashboard, biểu đồ, báo cáo Excel/PDF | KPI/tình trạng theo loại/phòng ban/năm mua, tỷ lệ lỗi, đề xuất thay; báo cáo tồn kho/sắp bảo trì/vòng đời/ngân sách. [Dashboard DAO](../classes/dao/itadashboardobjects.class.php), [report service](../classes/services/itareportservice.class.php:22), [biểu đồ](../assets/ita/js/ita-dashboard.js). | Đã có. XLSX được mở lại/PDF tạo được trên dữ liệu giả; chưa đối chiếu số liệu dashboard với SQL host. | `a017327`, `380cd71` |
| 9 | Import Excel kiểm trùng/validate và export | Mẫu XLSX, upload/kiểm tra định dạng, validate từng dòng, trùng trong file/DB kể cả mã đã xóa mềm, xem trước, transaction xác nhận, file lỗi, xuất theo bộ lọc. [Excel](../classes/services/itaexcel.class.php), [row validation](../classes/services/itaimportrows.class.php:13), [service](../classes/services/itaimportservice.class.php). | Đã có. Chưa chứng minh collation/unique/transaction/rollback thực trên host. | `bfe3539`, `380cd71` |
| 10 | Bootstrap 5/responsive/sidebar, tối ưu truy vấn MySQL | [Layout](../templates/admin/ita/layout.tpl.html:10) dùng Bootstrap5.3.8, sidebar và layout responsive; danh sách chính có COUNT/LIMIT/OFFSET; [index source](../database/migrations/002_ita_assets.sql:36); prepared adapter và aggregate/subquery theo scope. | UI local đạt. **Chưa đủ bằng chứng EXPLAIN/index cài thật/latency/load/concurrency để chốt tối ưu DB.** | `f3fad02`, `1652264` |

Commit `bfe3539` là checkpoint Phase3–5, không được diễn giải thành commit tách riêng từng chức năng. Các hash trong bảng là mốc triển khai/điều chỉnh liên quan; kết luận rà trên toàn snapshot HEAD nêu ở đầu báo cáo.

## Các điểm chưa thể chốt nghiệm thu

1. **Yêu cầu 10 — tối ưu DB:** migration có khai báo index, source dùng range ngày, pagination và query có giới hạn; chưa có EXPLAIN/benchmark đầy đủ của phiên bản hiện tại trên host. Bằng chứng fixture nhỏ Phase2 trong PERF_NOTES không đại diện dữ liệu/optimizer hiện tại. Contains search `%từ khóa%` cũng không được hứa là tận dụng B-tree tối ưu. Một số báo cáo đọc tập giới hạn rồi aggregate/paginate phía ứng dụng nên cần đo tải thật.
2. **Catalog và môi trường:** source có 6 loại nhưng không chứng minh SQL đó đã chạy đúng store, dữ liệu active hay schema/index/CHECK/engine/grants trên host. Gói local QA có 5 loại giả không phải catalog production và không chứng minh thiếu loại trong ứng dụng.
3. **E2E với dữ liệu thật:** chưa chạy lại đủ chuỗi tạo/import → giao/thu hồi → ticket → cảnh báo/vòng đời → forecast → export trên DB test/host; chưa kiểm transaction/concurrency/rollback và thu hồi quyền đồng thời trên MySQL thực. Dữ liệu giả trong browser không thay thế bước này.
4. **Bản deploy:** chưa xác minh source commit, cờ, migration, encryption key và dependency trên host hiện tại. Một số tài liệu cũ ghi “chưa build/chưa duyệt” là snapshot lịch sử; quyết định mới/source và báo cáo mới được dùng khi đối chiếu, không lấy một dòng lịch sử để kết luận thiếu module.

Không phát hiện lỗi cụ thể cần sửa trong source của 10 nhóm đã rà và các kịch bản local đã chạy. Đây là rà có giới hạn, không phải chứng minh toàn bộ ứng dụng không còn lỗi hoặc audit bảo mật toàn diện.

## Kiểm thử chạy lại ngày 10/11/2026

PHP thực dùng: `D:/laragon/bin/php/php-8.3.36-Win32-vs16-x64/php.exe`, có GD/ZIP/mbstring. Giữ nguyên php.ini toàn máy; import/PDF dùng temp ngoài webroot qua tham số tiến trình. Không chạy `ita_phase02_checks.php`: bài đó mở MySQL và reset fixture, ngoài phạm vi được phép hiện tại.

- **34 lượt PHP được chạy bởi lượt rà chính: tất cả exit0, stderr rỗng.** Có tạo PDF tiếng Việt và mở lại XLSX thật trên dữ liệu tổng hợp. Không cộng gộp số assertion như các kiểm tra độc lập duy nhất vì một số suite include lại suite nền.
- Reviewer độc lập rà nhóm3–7 và chạy thêm `ita_phase06_unit.php`:159 kiểm license service đạt, fake transport. Các suite trùng với lượt rà chính không được cộng thêm vào số34.
- **71 file PHP ITA lint đạt; 49 file JS ITA node --check đạt.** Không tuyên bố lint toàn bộ thư viện legacy/vendor.

| PHP suite | Kết quả |
|---|---|
| ita_phase03_unit | 39 pure/scripted |
| ita_phase04_unit | 88, XLSX thật + adapter giả |
| ita_phase05_unit / ita_phase05_pdf | 203 / 118, PDF/Smarty thật + adapter giả |
| ita_phase06_crypto | 32 |
| ita_phase07_unit / ita_maintenance_schedule | 237 / 9 |
| ita_phase08_unit | 72 |
| ita_phase09_unit / ita_phase09_exports | 134 / XLSX mở lại và PDF tạo được |
| ita_phase10_unit / ita_phase10_budget / ita_phase10_exports | 52 / 7 / XLSX mở lại và PDF tạo được, chống stale data |
| ita_phase11_deny | 75 |
| ita_phase11_asset_history / category_pagination / ticket_statistics | 174 / 69 / 190 |
| ita_phase11_import_export / forecast_export | 54 / 30 |
| ita_phase14_unit / user_create | 125 / 139 |
| ita_user_profile / ita_user_filters / ita_password_reset_race | 77 / 13 filter + suite nền / 13 |
| ita_stocktake_service / routes | 35 / 6 (mở rộng, không cộng vào 10 yêu cầu) |
| ita_incident_rules / service / routes | 26 / 23 / 9 (mở rộng) |
| ita_s26_auth / ita_preupload_auth | 756 / 29 |
| ita_access_context thường / --caps | 76 / 82 |
| ita_write_routes | 16 |

Lệnh đại diện: `php83 -d display_errors=1 -d sys_temp_dir=<TEMP ngoài webroot> tests/<suite>.php`. Lint: `php83 -l <file ITA>`. JS: `node --check <file>`. Không chạy Composer, SQL, cron hoặc fixture tạo DB.

| Browser suite chạy lại | Kết quả | Phạm vi |
|---|---|---|
| ita_redesign_final_browser | 98, failed=[], 78 ảnh | 13 màn ×2theme ×1366/768/390, contrast, reduced-motion, console, dữ liệu RAM |
| ita_layout_refine_browser | 74 | Viền/gutter, nhãn dài, bảng cuộn và nút bấm được, dialog/focus |
| ita_redesign_assets_browser | 30 | Form tạo/sửa, payload, lỗi/role và responsive với API giả |
| ita_access_sequential_browser | 114 | Application/auth/session/DAO thật qua SQLtransport giả; không bỏ bước/xác nhận quyền |
| ita_access_steps_preview_browser | 76, 18 ảnh | Giao diện3bước runtime, console sạch ở18view bình thường, summary và keyboard |

Lệnh: `.tools/pw-ui.ps1 -s=audit10 run-code --filename=tests/<suite>.js`. Server được mở lại sau khi xác minh fixture:18767 chỉ RAM/noPHP;18768 static actual Smarty/noDB;18773 actual application với fakeSQL, không đọc config DB. Không có browser request tới production. Đã xem ảnh đại diện dashboard desktop, tài sản mobile và báo cáo tablet; mock control bar là công cụ QA, không phải layout host.

Lượt gọi browser đầu truyền `--filename` sai từ vòng PowerShell, trả `ReferenceError: tests is not defined` trước khi chạy bài kiểm. Đã giữ log `.invocation-error.log`, sửa cách gọi lệnh bằng mảng đối số; không sửa source hoặc assertion để đạt. Sau đó 5 suite trên đều chạy và đạt. Đây không phải lỗi chức năng ứng dụng.

Bằng chứng thô local: `.tmp/audit10-20261110/php-results.json`, `lint.json`, `js-syntax.json`, `browser-results.json` và log từng suite. Ảnh matrix ở `.tmp/phase15-build/final/`, ảnh access ở `.tmp/access-build/steps-*`. Các đường dẫn này là artifact QA, không đưa lên host hoặc runtime.

## Đề xuất bước nghiệm thu tiếp theo

User xác minh gói/commit đang chạy và schema hiện hữu trước, không tự chạy lại toàn bộ SQL. Sau đó UAT có kiểm soát bằng tài khoản Admin/Quản lý/Hỗ trợ/quyền tùy chỉnh trên DB test: kiểm phạm vi403, các luồng nghiệp vụ trên từng mục bảng, tải/mở XLSX/PDF thực. Cuối cùng thu EXPLAIN và số đo tải theo [PERF_NOTES.md](PERF_NOTES.md), [PHASE11_LOAD_TEST_PLAN.md](PHASE11_LOAD_TEST_PLAN.md); không gọi benchmark mock/RAM là hiệu năng DB.

Giới hạn vận hành có chủ đích cần giữ khi UAT: import chỉ XLSX/tối đa5MB và5.000dòng; PDF report tối đa500dòng; XLSX report tùy loại5.000/1.000dòng; dashboard phân tích phạm vi tối đa5.000asset và500nhóm. Vượt giới hạn phải thu hẹp bộ lọc, không cắt ngầm hoặc coi là dữ liệu đầy đủ.

QR/kiểm kê, báo sự cố công khai và mạng2D/3D là phần mở rộng; không dùng chúng để bù một yêu cầu bắt buộc còn chưa nghiệm thu. Email/SMS/cron/quét mạng tự động/ML không nằm trong 10 yêu cầu đã chốt.

## Kiểm URL host user cung cấp — 10/11/2026

URL: https://infracore.dung.derasoft.com/admin.php?op=ita&act=login.

Browser thật dừng ở `net::ERR_CERT_COMMON_NAME_INVALID`. Kiểm TLS độc lập bằng Python với xác minh mặc định trả code62: hostname mismatch, chứng chỉ không hợp lệ cho `infracore.dung.derasoft.com`.

Chỉ lấy chứng chỉ công khai bằng một kết nối TLS chẩn đoán, không gửi HTTP/credential ở kết nối đó: CN và SAN duy nhất đều là `sv84-241.derasoft.com`, issuer Let's Encrypt YE2; hiệu lực30/09/2026–29/12/2026. Vấn đề được quan sát là sai tên miền, không phải kết luận certificate hết hạn. Chứng chỉ công khai lưu `.tmp/audit10-20261110/host-public-certificate.pem` cho đối chiếu, không có private key.

Chưa vượt cảnh báo để đăng nhập, chưa gửi POST hoặc tài khoản, chưa kiểm các chức năng sau auth trên host. Không sửa DNS/server/SSL/config/PHP/DB. Hosting cần cấp/gắn chứng chỉ bao phủ đúng tên miền trước khi kiểm tiếp qua HTTPS chuẩn; kết quả local phía trên không thay kết quả host còn thiếu.
