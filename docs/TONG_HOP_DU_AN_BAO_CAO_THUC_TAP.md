# InfraCore — Nội dung tổng hợp phục vụ báo cáo thực tập

Ngày tổng hợp: 02/11/2026. Phạm vi bằng chứng: mã nguồn hiện có và hồ sơ dự án đến 31/10/2026. Đây là tài liệu nội dung để biên soạn báo cáo, chưa phải báo cáo Word đã định dạng theo mẫu trường.

Tài liệu phân biệt ba mức: **có triển khai trong mã nguồn**, **đã kiểm thử trong phạm vi cụ thể**, và **đã nghiệm thu vận hành**. Các mức này không thay thế cho nhau. Những kết quả kiểm thử dưới đây được tổng hợp từ hồ sơ đã lưu, không phải tất cả đều được chạy lại ngày tổng hợp.

## 1. Tên đề tài và tóm tắt

**Tên đề tài đề xuất:** Xây dựng hệ thống quản lý tài sản và hạ tầng công nghệ thông tin doanh nghiệp InfraCore.

**Tên tiếng Anh:** Enterprise IT Asset & Infrastructure Management System.

**Đoạn tóm tắt có thể biên tập để đưa vào báo cáo:**

InfraCore là ứng dụng web hỗ trợ quản lý tập trung tài sản và hạ tầng công nghệ thông tin trong doanh nghiệp. Hệ thống tổ chức thông tin thiết bị, giấy phép phần mềm, lịch sử phân bổ và thu hồi, phiếu bảo trì, đồng thời cung cấp chức năng phân tích vòng đời và dự báo ngân sách. Dự án được phát triển trên nền Derasoft sử dụng PHP, cơ sở dữ liệu MySQL/MariaDB và Smarty, kết hợp Bootstrap cùng JavaScript để xây dựng giao diện quản trị responsive. Quyền truy cập được kiểm tra theo vai trò, quyền chức năng và phạm vi bộ phận phụ trách. Ngoài các chức năng nghiệp vụ, hệ thống có dashboard, báo cáo Excel/PDF và sơ đồ liên kết mạng 2D/3D. Kết quả hiện tại gồm mã nguồn cho mười nhóm chức năng chính và các bộ kiểm thử local. Các nội dung về giao dịch cơ sở dữ liệu, xử lý đồng thời, hiệu năng và vận hành hosting vẫn cần được kiểm chứng đầy đủ trước khi kết luận nghiệm thu toàn hệ thống.

## 2. Bối cảnh, lý do chọn đề tài và mục tiêu

### 2.1. Bài toán đặt ra

Khi số lượng thiết bị và giấy phép tăng, doanh nghiệp cần theo dõi đồng thời hồ sơ tài sản, nơi sử dụng, người nhận, bảo hành, bảo trì và chi phí. Nếu các thông tin được lưu rời rạc, việc tra cứu lịch sử hoặc lập kế hoạch thay thế phải đối chiếu nhiều nguồn và dễ thiếu dữ liệu.

Đây là bối cảnh nghiệp vụ mà đề tài hướng đến, không phải kết quả khảo sát đã được xác nhận tại một doanh nghiệp cụ thể. Khi viết báo cáo, cần bổ sung hiện trạng thực tế và nguồn khảo sát của đơn vị thực tập nếu có.

### 2.2. Mục tiêu tổng quát

Xây dựng ứng dụng web tập trung hóa dữ liệu tài sản CNTT, hỗ trợ công việc vận hành và cung cấp thông tin phục vụ quyết định bảo trì, phân bổ, thay thế và lập ngân sách.

### 2.3. Mục tiêu cụ thể

- Quản lý hồ sơ, danh mục, trạng thái và lịch sử thiết bị.
- Quản lý việc bàn giao, xác nhận nhận và thu hồi tài sản.
- Theo dõi phần mềm, giấy phép, số chỗ sử dụng và cảnh báo liên quan.
- Tổ chức quy trình tiếp nhận, phân công và xử lý phiếu bảo trì/hỗ trợ.
- Đánh giá vòng đời bằng quy tắc tính minh bạch, có giải thích dữ liệu đầu vào.
- Dự báo chi phí thay thế, bảo trì và mua thêm theo kế hoạch nhân sự.
- Cung cấp dashboard, cảnh báo và báo cáo Excel/PDF theo quyền.
- Bổ sung khả năng nhập Excel, giao diện responsive và sơ đồ mạng trực quan.

### 2.4. Phạm vi và giới hạn

Đối tượng sử dụng chính gồm Admin IT, Quản lý hệ thống và Hỗ trợ kỹ thuật. Phạm vi quản lý gắn với đơn vị dữ liệu `store_id` và các bộ phận được cấp cho tài khoản.

Ngoài phạm vi hiện tại: máy học, ứng dụng di động native, tự động quét thiết bị mạng, SNMP, giám sát lưu lượng thực, quy trình mua sắm/thanh toán và chữ ký số. Không coi hoạt ảnh đường truyền trong sơ đồ mạng là dữ liệu giám sát trực tiếp. Gửi email/cron nhắc việc không được trình bày là chức năng đã hoàn tất nếu chưa có bằng chứng riêng.

## 3. Người dùng và phân quyền

| Nhóm người dùng | Trách nhiệm chính | Điểm cần lưu ý |
|---|---|---|
| Admin IT | Quản trị tài khoản, quyền, bộ phận; quản lý tài sản, giấy phép, cấu hình, báo cáo và nhật ký | Một số thao tác nhạy cảm yêu cầu xác thực lại hoặc lý do |
| Quản lý hệ thống | Quản lý công việc trong bộ phận phụ trách; phân bổ, theo dõi phiếu, vòng đời và ngân sách theo quyền | Không mặc nhiên có quyền quản trị tài khoản, xem key hoặc sửa đơn giá |
| Hỗ trợ kỹ thuật | Tra cứu thiết bị trong phạm vi, thực hiện nhiệm vụ bảo trì/hỗ trợ và một số thao tác thu hồi | Không có toàn bộ quyền dashboard, giấy phép, vòng đời, ngân sách hoặc export |

Ngoài ba vai trò nền, phần mở rộng quyền chức năng cho phép điều chỉnh quyền cụ thể. Vai trò, quyền thao tác và phạm vi dữ liệu cần được đánh giá cùng nhau. Ẩn nút trên giao diện chỉ là hỗ trợ trải nghiệm; kiểm tra quyền quyết định nằm ở server.

Các yêu cầu bảo vệ điển hình gồm: từ chối tài sản ngoài bộ phận, chặn thu hồi quyền Admin IT cuối cùng, kiểm tra nguồn gốc tài khoản trước thao tác sửa/reset và ghi nhật ký cho thao tác quan trọng. Không suy rằng mọi tài khoản cũ đều có thể được chỉnh sửa qua InfraCore.

## 4. Công nghệ và kiến trúc

### 4.1. Công nghệ sử dụng

| Thành phần | Vai trò trong dự án |
|---|---|
| PHP | Xử lý request, nghiệp vụ, quyền và truy cập dữ liệu |
| Nền Derasoft/DeraCMS | Cấu trúc ứng dụng hiện hữu được kế thừa có chọn lọc |
| Smarty 4.5.5 | Kết xuất template, tách phần trình bày khỏi xử lý nghiệp vụ |
| MySQL/MariaDB | Lưu hồ sơ, quan hệ, lịch sử và dữ liệu cấu hình |
| Bootstrap 5.3.8 | Bố cục và thành phần giao diện responsive |
| JavaScript thuần | Tương tác giao diện, gọi API, quản lý trạng thái màn hình |
| ECharts 6.1.0 | Biểu đồ dashboard |
| Three.js r180 | Hiển thị sơ đồ hạ tầng 3D, nạp khi cần |
| PhpSpreadsheet | Đọc/ghi Excel theo chức năng import/export |
| mPDF | Tạo tài liệu PDF theo dependency và cấu hình xuất của dự án |
| Bootstrap Icons 1.13.1 | Biểu tượng được phục vụ cục bộ |
| Tom Select 2.4.3 | Hỗ trợ tìm/chọn trong các danh sách dài |
| Swiper 11.2.10 | Nội dung giới thiệu ở đăng nhập và hướng dẫn nhanh |
| Playwright CLI | Tự động hóa kiểm thử trình duyệt |
| Git | Theo dõi thay đổi, checkpoint và nguồn tạo gói phát hành |

Phiên bản môi trường phải ghi theo từng lần kiểm: nhiều bài kiểm trước đây chạy PHP CLI 8.5.10; môi trường portable ngày 31/10 dùng Apache 2.4.69, PHP 8.3.36 và MariaDB 10.6.28. Việc PHP 8.3 chạy trang đăng nhập chưa có nghĩa toàn bộ bộ kiểm nghiệp vụ đã được chạy lại trên PHP 8.3/FPM. Không mô tả dự án tương thích mọi PHP 8.x vì source có cấu trúc cần phiên bản phù hợp.

### 4.2. Kiến trúc xử lý

Luồng tổng quát:

```text
Trình duyệt → entrypoint/dispatcher được bảo vệ
            → kiểm session, quyền và phạm vi
            → service nghiệp vụ
            → DAO/truy vấn có tham số → cơ sở dữ liệu
            → JSON hoặc dữ liệu gán cho Smarty → giao diện
```

Ứng dụng tổ chức theo MVC của nền cũ và bổ sung tầng service để tập trung quy tắc nghiệp vụ. Route ITA đi qua dispatcher quản trị, ví dụ `admin.php?op=ita&act=...`, thay vì mở trực tiếp một endpoint legacy không được bảo vệ.

| Đường dẫn | Nội dung tiêu biểu |
|---|---|
| `modules/admin/ita.module.php` | Điểm vào module ITA và xử lý lỗi bootstrap |
| `classes/services/ita*.class.php` | Nghiệp vụ tài sản, cấp phát, giấy phép, ticket, dự báo, quyền… |
| `classes/dao/ita*.class.php` | Truy cập dữ liệu và đối tượng thông tin |
| `templates/admin/` | Template và partial của giao diện quản trị |
| `assets/ita/` | CSS, JavaScript, thư viện và dữ liệu minh họa tách riêng |
| `database/migrations/` | Định nghĩa thay đổi schema, hướng dẫn hoàn tác |
| `tests/` | Kiểm thử thuần, service, HTTP fixture và trình duyệt |
| `docs/` | Phạm vi, quyết định, bằng chứng kiểm thử và hướng dẫn |

### 4.3. Kế thừa hệ thống cũ

Dự án giữ lại mã nguồn và dữ liệu chức năng cũ, tổ chức giao diện mới riêng và có cơ chế kiểm soát truy cập legacy. Một số thành phần như xác thực và adapter DB được tái sử dụng có chọn lọc. Quyền ITA không được coi là đồng nhất với quyền của module cũ.

Điểm kỹ thuật đáng trình bày: bảng tài khoản cũ `dc_users` dùng MyISAM theo schema đã khảo sát. Vì vậy, không thiết lập khóa ngoại từ bảng mới tới bảng này và không khẳng định transaction bảo vệ được thao tác ghi xuyên cả InnoDB lẫn MyISAM. Luồng tạo tài khoản có xử lý bù theo thiết kế nhưng vẫn cần kiểm DB thật.

## 5. Thiết kế dữ liệu

Các bảng ITA mới theo định hướng InnoDB và utf8mb4, tách khỏi schema chức năng cũ. Quan hệ nghiệp vụ cần giữ `store_id` để tránh tham chiếu chéo đơn vị dữ liệu.

| Nhóm | Bảng trong migration | Mục đích |
|---|---|---|
| Danh mục | `ita_departments`, `ita_asset_categories`, `ita_settings` | Bộ phận, loại thiết bị và cấu hình |
| Hồ sơ | `ita_assets` | Thiết bị, trạng thái, thông tin mua và xóa mềm |
| Bàn giao | `ita_assignments` | Phân bổ, xác nhận, thu hồi và lịch sử |
| Giấy phép | `ita_licenses`, `ita_license_allocations` | Giấy phép, key mã hóa, số chỗ và cấp phát |
| Bảo trì | `ita_tickets`, `ita_ticket_events` | Phiếu và các sự kiện xử lý |
| Kiểm soát | `ita_audit_logs`, `ita_import_batches` | Nhật ký và quá trình nhập dữ liệu |
| Kế hoạch | `ita_budget_plans` | Kế hoạch ngân sách và snapshot |
| Truy cập | `ita_user_roles`, `ita_user_scopes`, `ita_login_limits` | Vai trò, bộ phận phụ trách và giới hạn đăng nhập |
| Mạng | `ita_network_links` | Liên kết khai báo giữa thiết bị |
| Quyền mở rộng | `ita_user_permissions` | Quyền chức năng của tài khoản |

Source có migration 001–007. Đây là danh sách thiết kế trong mã nguồn, không phải khẳng định mọi bảng đã tồn tại và hoạt động đúng trên mọi môi trường. `docs/ERD.md` hiện là snapshot 001–005; khi đưa ERD vào báo cáo cần bổ sung quan hệ từ migration 006–007 và ghi rõ phiên bản mô hình.

Các quan hệ cần vẽ: bộ phận–tài sản, loại–tài sản, tài sản–bàn giao, giấy phép–cấp phát, tài sản–ticket, ticket–sự kiện, bộ phận–kế hoạch và tài khoản–quyền/phạm vi. Nhật ký giữ thông tin trước/sau theo mục đích truy vết.

## 6. Chức năng nghiệp vụ

### 6.1. Đăng nhập, tài khoản, quyền và nhật ký

Hệ thống tái sử dụng nền danh tính hiện hữu nhưng có session và quyền ITA riêng. Source có kiểm tra đăng nhập, quyền server, phạm vi bộ phận, CSRF và giới hạn tần suất. Phần quản trị tài khoản bổ sung tạo, sửa, reset hoặc thu hồi trong phạm vi được phép, cùng nhật ký và cơ chế phát hiện thay đổi phiên bản quyền.

Không trình bày là đã thay toàn bộ mật khẩu cũ bằng hash hiện đại: hệ thống còn yêu cầu tương thích một số credential legacy. Có đường xử lý hash hiện đại và kiểm tương thích; giới hạn này được ghi nhận trong hồ sơ bảo mật.

### 6.2. Quản lý tài sản và danh mục

Chức năng gồm danh sách phân trang, tạo/sửa hồ sơ, xem chi tiết, thay đổi trạng thái có lý do, xóa mềm và tra cứu lịch sử. Tìm kiếm theo mã, tên, seri và các bộ lọc như loại, bộ phận, trạng thái, năm mua hoặc bảo hành.

Các trạng thái kỹ thuật tiêu biểu trong source gồm `in_use`, `maintenance`, `broken`, `retired`; cách hiển thị tiếng Việt phụ thuộc màn hình. Chuyển trạng thái phải theo quy tắc và các ràng buộc như phiếu đang xử lý hoặc lượt giao còn hiệu lực. Điểm thay thế không tự động làm tài sản bị thanh lý.

### 6.3. Import và export Excel

Quy trình nhập: tải mẫu → chọn file → kiểm tra → xem trước → sửa lỗi → xác nhận cả lô → kiểm kết quả. Các kiểm tra tập trung vào cấu trúc file, giá trị, mã trùng trong file và trong dữ liệu, danh mục, ngày và phạm vi người nhập. Có xuất lỗi theo dòng và export danh sách theo bộ lọc/quyền.

Preview không đồng nghĩa đã lưu. Thiết kế áp dụng cả lô hướng tới tính toàn vẹn giao dịch trên các writer InnoDB; rollback DB thật và tình huống mất phản hồi vẫn cần nghiệm thu riêng.

### 6.4. Phân bổ, thu hồi và biên bản

Người có quyền chọn thiết bị, đối tượng nhận, ngày giao, hạn trả và ghi chú. Hệ thống lưu lịch sử giao/thu hồi và hỗ trợ PDF biên bản. Người nhận xác nhận bằng tài khoản được chỉ định; không coi thao tác này là chữ ký số hoặc cho phép Admin ký thay.

Quy tắc tiêu biểu: chặn giao trùng khi có lượt giao hiệu lực; kiểm trạng thái tài sản và phiếu pending; khi thu hồi ghi tình trạng thực tế. Thông tin cũ được giữ để tra cứu trách nhiệm sử dụng.

### 6.5. Phần mềm và giấy phép

Quản lý catalog giấy phép, số chỗ, thời hạn, key và lịch sử cấp/thu hồi theo đích được phép. Cảnh báo hết hạn và vượt chỗ là các lý do riêng. Key được mã hóa khi lưu và che khi hiển thị; xem đầy đủ giới hạn cho Admin, yêu cầu xác thực lại, ghi log và tự ẩn theo thiết kế.

Một số trường hợp cấp vượt chỗ cần Admin xác nhận và nhập lý do. Không sửa tăng tổng chỗ chỉ để làm mất cảnh báo. Khóa mã hóa phải được quản lý ngoài Git; việc đổi khóa tùy tiện có thể làm dữ liệu cũ không giải mã được.

### 6.6. Bảo trì và hỗ trợ kỹ thuật

Quy trình: tạo phiếu → phân công kỹ thuật viên theo quyền → xử lý → hoàn tất hoặc thất bại → lưu sự kiện và cập nhật thông tin liên quan. Trạng thái ticket gồm `pending`, `resolved`, `failed`. Phiếu failed có thể được mở lại nếu thỏa điều kiện; resolved không được coi là mở lại tùy ý.

Hệ thống có lịch sử và thống kê theo năm, quản lý chi phí, lịch bảo trì tiếp theo và cảnh báo quá hạn. Chỉ bảo trì định kỳ hoàn tất mới cập nhật lịch bảo trì thành công. Sửa chi phí phiếu đã đóng yêu cầu quyền và lý do phù hợp.

### 6.7. Vòng đời và đề xuất thay thế

Hệ thống sử dụng công thức có trọng số, không dùng mô hình học máy. Ba yếu tố gồm mức sử dụng tuổi thọ, số lần sửa chữa và chi phí sửa/tình trạng hỏng. Giao diện giải thích thành phần điểm và dữ liệu còn thiếu.

Kết quả phục vụ tham khảo quyết định, không tự phát sinh thanh lý hoặc đơn mua hàng. Phân tích tuổi trung bình và tỷ lệ lỗi theo nhóm giúp xác định nơi cần ưu tiên kiểm tra.

### 6.8. Dự báo và ngân sách

Cấu hình đơn giá, định mức và kế hoạch tăng nhân sự được dùng để tính ba khoản: thay thế, bảo trì và mua thêm; sau đó cộng dự phòng. Người dùng lọc theo năm, bộ phận hoặc loại và xuất Excel/PDF theo quyền.

Snapshot lưu kết quả tại thời điểm lập kế hoạch. Giá hiện tại thay đổi không tự làm snapshot cũ thay đổi. Tính lại bản nháp phải là thao tác có kiểm soát; bản đã chốt chỉ đọc theo contract hiện có. Không mô tả có đầy đủ quy trình phê duyệt/chốt/mở lại kế hoạch trên UI nếu chưa triển khai.

### 6.9. Dashboard, cảnh báo và báo cáo

Dashboard cung cấp KPI, biểu đồ và bảng đối chiếu theo phạm vi. Các màn báo cáo hỗ trợ tồn kho, bảo trì, vòng đời ngắn và ngân sách. Hỗ trợ kỹ thuật có phạm vi xem hạn chế hơn, không nhận toàn bộ biểu đồ/báo cáo tài chính.

Chuông thể hiện cảnh báo đang hiệu lực, không phải số thông báo chưa đọc. Một thiết bị có thể có nhiều lý do cảnh báo. Mốc thời gian số liệu giúp phân biệt dữ liệu cũ với lần tải mới. Tại trang báo cáo, giới hạn thiết kế gồm Excel tồn kho 5.000 dòng, Excel khác 1.000 dòng và PDF 500 dòng; cần thu hẹp bộ lọc khi vượt giới hạn.

### 6.10. Giao diện và trải nghiệm sử dụng

Giao diện theo hướng Enterprise IT Command Center, dùng token màu tập trung, sidebar, topbar, bảng, bộ lọc, thông báo và các chế độ hiển thị. Các tương tác được cải tiến để phân biệt rõ đang tải, rỗng, lỗi, đã lưu và chưa xác nhận kết quả ghi.

Motion tách khỏi nghiệp vụ, chủ yếu sử dụng transform/opacity, CSS và API trình duyệt, có cờ điều khiển và hỗ trợ `prefers-reduced-motion`. Tom Select hỗ trợ danh sách dài; Swiper phục vụ giới thiệu/hướng dẫn. Thư viện được đặt cục bộ, ghim phiên bản; không cần Node build trong production cho stack giao diện đã chọn.

### 6.11. Sơ đồ mạng 2D/3D

Phần mở rộng mô tả thiết bị và liên kết mạng khai báo. Có chế độ 2D, hoạt ảnh điểm/đường và 3D bằng Three.js nạp khi cần; có dự phòng khi không hỗ trợ WebGL và xử lý giải phóng tài nguyên.

Đây là trực quan hóa topology được cung cấp, không phải công cụ tự khám phá hoặc giám sát hạ tầng theo thời gian thực. Source backend đã có nhưng dữ liệu/schema host và migration liên quan cần xác minh riêng.

## 7. Công thức nghiệp vụ tiêu biểu

### 7.1. Điểm thay thế mặc định

```text
A = tuổi thiết bị / tuổi thọ cấu hình
R = min(số phiếu sửa chữa trong cửa sổ đánh giá / 3, 1)
C = 1 nếu thiết bị đang broken
    ngược lại min(chi phí sửa chữa trong cửa sổ / giá mua, 1)
S = 0,5 × A + 0,3 × R + 0,2 × C
```

Tuổi được tính từ chênh lệch ngày với quy đổi 365,25 ngày/năm theo quy tắc hiện có. Cửa sổ sửa chữa dùng 12 tháng lịch đến hết ngày đánh giá theo giờ Việt Nam; không đồng nhất máy móc với 365 ngày.

| Điểm gốc | Phân loại mặc định |
|---|---|
| S < 0,6 | Bình thường |
| 0,6 ≤ S < 0,8 | Theo dõi |
| S ≥ 0,8 | Đề xuất thay thế |
| Thiếu đầu vào cần thiết | Chưa đủ dữ liệu |

Ví dụ minh họa: thiết bị tuổi 5 năm, tuổi thọ 5 năm, có 3 phiếu sửa trong cửa sổ, chi phí sửa bằng 0 và không broken: S = 0,5 × 1 + 0,3 × 1 + 0,2 × 0 = 0,8. Thiết bị thuộc nhóm đề xuất thay thế.

Thành phần tuổi không bị chặn tại 1 nên tổng điểm có thể lớn hơn 1. Phân loại dựa điểm gốc, không dùng điểm đã làm tròn. Giá mua thiếu hoặc bằng 0 không được tùy tiện thay bằng 0 điểm; cần xét quy tắc dữ liệu thiếu và ngoại lệ broken.

### 7.2. Tỷ lệ lỗi và tuổi trung bình

```text
Tỷ lệ lỗi = số thiết bị có ít nhất một phiếu repair trong cửa sổ
            / số thiết bị thuộc tập phân tích × 100%
Tuổi trung bình = tổng tuổi hợp lệ / số thiết bị có tuổi hợp lệ
```

Ví dụ 3 thiết bị, 2 thiết bị có repair thì tỷ lệ lỗi là 66,67%, dù một trong hai có nhiều phiếu. Cần công khai số thiết bị thiếu ngày mua; không lấy số phiếu chia số thiết bị làm tỷ lệ lỗi này.

### 7.3. Ngân sách

```text
Chi phí cơ sở = chi phí thay thế + chi phí bảo trì + chi phí mua thêm
Dự phòng = 10% × chi phí cơ sở
Tổng dự kiến = 1,10 × chi phí cơ sở
Số lượng mua thêm = ceil(nhân sự tăng × định mức)
Chi phí mua thêm = số lượng mua thêm × đơn giá
```

Chi phí bảo trì dựa trên bình quân ba năm lịch hoàn chỉnh theo tập thiết bị đang xét. Công thức mua thêm hiện không trừ tồn kho. Thiết bị thuộc diện thay thế vẫn có thể được tính cả phần bảo trì theo quy tắc đã chọn; vì vậy cần giải thích giả định khi sử dụng kết quả.

Ví dụ tự tạo để giải thích: thay thế 100 triệu, bảo trì 20 triệu, mua thêm 3 triệu thì cơ sở 123 triệu, dự phòng 12,3 triệu và tổng 135,3 triệu đồng. Đây không phải số chi tiêu thực của doanh nghiệp.

## 8. Bảo mật, tính toàn vẹn và xử lý lỗi

- Kiểm session, quyền chức năng, store và bộ phận ở phía server.
- Truy vấn có tham số và kiểm dữ liệu đầu vào theo nghiệp vụ.
- Escape đầu ra, CSRF cho thao tác ghi, giới hạn tần suất đăng nhập.
- Header CSP, no-store và các header riêng tư theo bề mặt ứng dụng.
- Mã hóa key giấy phép, che nội dung nhạy cảm, xác thực lại trước khi xem.
- Nhật ký ghi người thực hiện, đối tượng và thay đổi; tránh đưa credential vào log.
- Xóa mềm; kiểm điều kiện trước giao, thanh lý hoặc chuyển trạng thái.
- Kiểm phiên bản dữ liệu để phát hiện xung đột thay vì ghi đè im lặng.
- Thông báo lỗi có hướng dẫn phục hồi, không tự gửi lại POST khi chưa biết kết quả.

Các cơ chế trên có implementation và kiểm thử trong từng phạm vi. Không nên viết “hệ thống an toàn tuyệt đối” hoặc “đã chống mọi hình thức tấn công”. Việc một bài kiểm đếm lời gọi xác thực đạt cũng không chứng minh thời gian xử lý hằng định.

## 9. Quy trình phát triển

Lộ trình dự án đi từ khảo sát nền và baseline, nền dữ liệu/giao diện, đăng nhập/phân quyền, tài sản, import/export, phân bổ, giấy phép, ticket, vòng đời, ngân sách, dashboard/báo cáo, tối ưu/bảo mật, motion, sơ đồ mạng và các cải tiến Phase 14.

Quy trình làm việc có thể trình bày: đọc yêu cầu → khảo sát code → ghi quyết định → xác định phạm vi thay đổi → triển khai → kiểm thử phù hợp → rà soát → lưu commit và bằng chứng → chuẩn bị bàn giao. Thay đổi backend/schema phải theo phạm vi được duyệt. Mã nguồn legacy được bảo toàn, tránh rewrite toàn bộ nền có sẵn.

Git được sử dụng để truy nguồn chức năng và cố định source khi đóng gói. Gói bàn giao có inventory, hash và các mục loại trừ như config, credential, dump, log, mock hoặc dữ liệu thử. Việc upload hosting do chủ dự án thực hiện; không đồng nhất upload thành công với nghiệm thu vận hành.

### Gợi ý ghi quá trình thực tập

| Nhóm công việc | Nội dung có thể trình bày | Minh chứng nên dùng |
|---|---|---|
| Khảo sát | Nghiên cứu nền, route, auth, schema và ràng buộc legacy | AUDIT, SCHEMA_AUDIT, LEGACY_INVENTORY |
| Phân tích | Xác định người dùng, quyền và quy tắc nghiệp vụ | PROJECT_BRIEF, PLAN_FINAL, DECISIONS |
| Thiết kế | Phân lớp, dữ liệu, giao diện và luồng xử lý | ERD, migration, template, service |
| Triển khai | Các nhóm chức năng được giao thực hiện | Diff/commit và source liên quan |
| Kiểm thử | Ca hợp lệ, dữ liệu sai, quyền, lỗi và responsive | Báo cáo verify theo phase |
| Bàn giao | Hướng dẫn sử dụng, manifest, checklist và rollback | USER_GUIDE, DEPLOY_LOG, HOST_UPLOAD |

Chỉ dùng ngôi “em đã thực hiện” cho phần bạn thực sự tham gia và có thể giải thích. Nếu có hỗ trợ từ AI hoặc công cụ sinh mã, mô tả vai trò phân tích, kiểm chứng, chỉnh sửa của mình đúng thực tế và theo quy định của trường. Không suy tiến độ phase thành nhật ký đi làm từng ngày.

## 10. Kết quả kiểm thử và trạng thái thực tế

### 10.1. Bằng chứng đã ghi nhận

| Mốc/phạm vi | Kết quả trong hồ sơ | Giới hạn |
|---|---|---|
| Chốt build 30/10 | 37 browser suites, 1.141 checks đạt | Static/API mock/Node RAM; không phải E2E toàn bộ DB thật |
| Kiểm nghiệp vụ local | Có bộ unit, service, routing, auth và HTTP fixture theo từng phase | Fake transport/scripted fixture không chứng minh persistence hoặc khóa DB |
| Excel/PDF local | Có tạo file, mở lại và kiểm nội dung/render | Cần kiểm HTTP/FPM/font và môi trường đích; có diagnostic dependency trên PHP 8.5 |
| Responsive | Có kiểm 1366, 768, 390 px trong nhiều bộ browser | Không thay kiểm mọi màn hình bằng phiên ứng dụng thật |
| Apache HTTPS 31/10 | 20 asset đúng status/MIME/hash và 10 probe nhạy cảm trả 403 | Local loopback; không chứng minh truy cập ngoài máy hoặc production |
| Login Apache thật | 29/29 kiểm tra đạt; form PHP/Smarty, CSP, Swiper, reduced-motion, font, bounds | Không POST đăng nhập, không session theo vai trò và không DB ứng dụng |
| Upload | User đã báo upload thành công theo hồ sơ 30/10 | Chưa có xác minh hash/inventory host và nghiệm thu mọi nghiệp vụ |

Không cộng số checks của nhiều mốc thành một tổng duy nhất: nhiều bộ đã chạy lặp và có phần giao nhau. Các con số phải luôn đi cùng tên bộ, ngày và môi trường.

### 10.2. Đối chiếu mười yêu cầu chính

| # | Yêu cầu | Tình trạng triển khai | Còn cần kiểm chứng |
|---|---|---|---|
| 1 | Đăng nhập, quyền, phạm vi, log | Có source | Session thật, vai trò/quyền tùy chỉnh, URL trái quyền, tài khoản và audit DB |
| 2 | Tài sản, danh mục, tìm kiếm | Có source | CRUD/đọc lại, mã trùng, trạng thái và scope trên DB |
| 3 | Phần mềm và giấy phép | Có source | Khóa mã hóa môi trường đích, cấp phát đồng thời và xem key |
| 4 | Ticket và bảo trì | Có source | CHECK thực thi, rollback, khóa và hai phiên đồng thời |
| 5 | Vòng đời | Có source/công thức/test | Tập dữ liệu thật, tính tay, aggregate và EXPLAIN |
| 6 | Phân bổ và thu hồi | Có source/PDF local | Lưu/đọc lại, giao trùng, xác nhận và PDF qua HTTP |
| 7 | Dự báo ngân sách | Có source/snapshot/export | Dữ liệu thật, isolation, tính nhất quán snapshot |
| 8 | Dashboard và báo cáo | Có source | So truy vấn tay, quyền, file và header môi trường đích |
| 9 | Import/export | Có source | Nhập thật có kiểm soát, rollback cả lô và lỗi gián đoạn |
| 10 | Responsive và tối ưu | Có source/kiểm local | EXPLAIN, tải lớn và các lookup chưa tối ưu hoàn toàn |

Kết luận phù hợp: **có triển khai cho 10/10 nhóm yêu cầu; chưa đủ bằng chứng nghiệm thu 10/10 nhóm trên môi trường vận hành**. Không tự đặt phần trăm hoàn thành hoặc tuyên bố đã thử một triệu bản ghi.

### 10.3. Commit đại diện để tra cứu

Các mã sau lấy từ CURRENT_BUILD_STATUS và hồ sơ build; là điểm tra cứu lịch sử, không đại diện toàn bộ sửa đổi của mỗi nhóm.

| Nhóm | Chức năng | Commit đại diện |
|---|---|---|
| Auth/quyền/audit | F2.x | `6f461ef`, `44c4246` |
| Tài sản/danh mục | F3.x | `c4c5942`, `82e6d42`, `aaa0b2e` |
| Import/export | F4.x | `561d335` |
| Giao/thu hồi | F5.x | `c4c5942`, `5f1e6ea` |
| Giấy phép | F6.x | `068931b` |
| Ticket/bảo trì | F7.x | `cbeaf0e` |
| Vòng đời | F8.x | `a017327`, `f86444a` |
| Ngân sách | F9.x | `b879282`, `afcf2b0` |
| Dashboard/báo cáo | F10.x | `a0b5b16`, `d607518` |
| Responsive/tối ưu | F11.x | `f7d383f`, `d42020b` |
| Hạ tầng motion | F12.1 | `08bb6cb` |
| Mạng 2D/3D FE | F13.2–F13.4 | `24acbab`, `6233ba0`, `89b0047` |
| Build trước gói delta 30/10 | Sửa đổi được duyệt tới mốc này | `6a9d1eb` |
| Chữ UI/cache motion | Phase 14 UI libraries | `c1ca1c0`, `16af511` |

Không lấy commit của gói 30/10 làm khẳng định gói đã chứa toàn bộ thay đổi thư viện UI sau đó. Nội dung Apache ngày 31/10 có phần hồ sơ chưa commit tại thời điểm kiểm, nên trích dẫn theo tài liệu và ngày.

## 11. Khó khăn, cách xử lý và bài học

| Vấn đề | Cách tiếp cận trong dự án | Bài học |
|---|---|---|
| Nền cũ có engine và cơ chế quyền khác nhau | Khảo sát trước, tách bảng ITA, tránh đổi schema cũ | Cần hiểu giới hạn nền trước khi thiết kế transaction/FK |
| Quyền vừa theo vai trò vừa theo bộ phận | Kiểm ở server và gắn scope vào truy vấn | Giao diện không đủ bảo vệ dữ liệu |
| Số tiền và dữ liệu thiếu | Giữ xử lý decimal theo contract, phân biệt thiếu với 0 | Tránh mất chính xác và kết luận sai từ dữ liệu rỗng |
| Nguy cơ đếm trùng khi có nhiều sự kiện ticket | Tách thực thể phiếu khỏi lịch sử sự kiện | Chọn đúng đơn vị đếm và mẫu số |
| Trạng thái lưu không rõ khi mất phản hồi | Hiển thị chưa xác nhận và hướng dẫn đọc lại | Không tự lặp thao tác ghi khi chưa rõ kết quả |
| Mock dễ bị nhầm với sản phẩm thật | Ghi nhãn môi trường và phạm vi bằng chứng | Kiểm giao diện khác với nghiệm thu DB |
| Thư viện và CSP | Ghim phiên bản, phục vụ local, kiểm tài nguyên/font trên Apache | Thành công ở preview chưa bảo đảm tương thích server thật |
| UI trên màn hình nhỏ và reduced-motion | Đo bounds, thử bàn phím và chế độ giảm chuyển động | Cần kiểm hành vi, không chỉ hình ảnh |

Với CA HTTPS local, curl từng cần chế độ best-effort cho kiểm thu hồi vì CA không có CRL/OCSP; không dùng tùy chọn bỏ kiểm certificate. Đây là giới hạn môi trường kiểm, không nên viết rằng đã xác minh thu hồi TLS đầy đủ.

## 12. Đánh giá, hạn chế và hướng phát triển

### 12.1. Kết quả đạt được

Dự án hình thành một luồng quản lý từ hồ sơ tài sản đến phân bổ, bảo trì, vòng đời và ngân sách. Mô hình dữ liệu và các lớp xử lý được tách theo trách nhiệm; quyền truy cập gắn với phạm vi quản lý. Giao diện có nhiều cải tiến về thao tác, trạng thái phản hồi và khả năng dùng trên màn hình nhỏ. Hồ sơ dự án lưu yêu cầu, quyết định và bằng chứng kiểm thử để hỗ trợ bảo trì và bàn giao.

Đây là giá trị của sản phẩm và quy trình đã xây dựng. Chưa có số liệu thực nghiệm để kết luận giảm bao nhiêu phần trăm chi phí, tăng bao nhiêu năng suất hoặc được bao nhiêu người dùng thực tế sử dụng.

### 12.2. Hạn chế hiện tại

- Chưa nghiệm thu đầy đủ DB/hosting, rollback, isolation và xử lý đồng thời.
- Chưa đo tải lớn hoặc xác minh mọi truy vấn bằng EXPLAIN thực.
- Các bề mặt legacy và engine MyISAM vẫn đặt ra giới hạn tương thích và tính nguyên tử.
- Một số dependency có diagnostic trên PHP 8.5; cần kiểm runtime đích và quản lý phiên bản.
- Sơ đồ mạng dựa liên kết khai báo; chưa quét hoặc giám sát thực tế.
- Chưa có khảo sát/UAT và đo lợi ích doanh nghiệp đủ để đưa ra kết luận định lượng.

### 12.3. Hướng phát triển đề xuất

Ưu tiên trước là kiểm DB dev/test có backup, đối chiếu schema, quyền runtime, rollback và hai phiên đồng thời; sau đó kiểm E2E theo vai trò trên stack đích. Tiếp theo mới tối ưu truy vấn theo số đo, hoàn thiện các danh sách lớn, tăng kiểm hồi quy tự động và tổ chức UAT.

Các mở rộng như nhắc việc chủ động, tích hợp danh tính doanh nghiệp, nhập topology hoặc giám sát mạng chỉ nên đề xuất như công việc tương lai có phạm vi và đánh giá riêng. Không ghi là chức năng đã có.

### 12.4. Đoạn kết luận tham khảo

Trong quá trình thực hiện đề tài InfraCore, em có điều kiện vận dụng kiến thức phân tích yêu cầu, thiết kế dữ liệu, lập trình web và kiểm thử để xây dựng hệ thống quản lý tài sản CNTT trên một nền ứng dụng hiện hữu. Sản phẩm đã có mã nguồn cho các nhóm nghiệp vụ từ quản lý thiết bị, phân bổ, giấy phép, bảo trì đến phân tích vòng đời và dự báo ngân sách. Quá trình triển khai cho thấy việc bảo đảm phân quyền, tính nhất quán dữ liệu và khả năng truy vết cần được xem xét xuyên suốt, thay vì chỉ tập trung vào giao diện. Kết quả kiểm thử local cung cấp cơ sở đánh giá từng phần của hệ thống; để đưa vào sử dụng ổn định, cần tiếp tục kiểm chứng trên cơ sở dữ liệu và môi trường triển khai thực tế.

Đoạn này cần sửa theo đúng công việc cá nhân thực sự tham gia trước khi đưa vào báo cáo.

## 13. Bố cục báo cáo gợi ý

Đây là gợi ý nội dung, chưa xác nhận theo ba file `.doc` do trường cung cấp; chưa trích xuất quy định font, lề, số trang hoặc mẫu nhật ký từ các file đó.

1. **Mở đầu:** lý do chọn đề tài, mục tiêu, đối tượng, phạm vi và phương pháp.
2. **Giới thiệu đơn vị thực tập:** lịch sử, cơ cấu, lĩnh vực, bộ phận tiếp nhận và nhiệm vụ được giao — cần bạn cung cấp dữ liệu thật.
3. **Cơ sở lý thuyết và công nghệ:** quản lý tài sản CNTT, MVC/service/DAO, PHP, Smarty, CSDL quan hệ, quyền, kiểm thử.
4. **Phân tích và thiết kế:** yêu cầu, tác nhân, use case, hoạt động, ERD, kiến trúc và giao diện.
5. **Triển khai hệ thống:** các module, công thức, luồng nghiệp vụ và những quyết định kỹ thuật tiêu biểu.
6. **Kiểm thử và đánh giá:** môi trường, ca kiểm thử, bằng chứng, kết quả và giới hạn.
7. **Kết luận và hướng phát triển:** kết quả cá nhân, kỹ năng, hạn chế và công việc tiếp theo.
8. **Phụ lục:** hình giao diện, bảng kiểm thử, ERD, hướng dẫn ngắn và nhật ký thực tập đúng thực tế.

### Hình và bảng nên chuẩn bị

- Use case tổng quan với ba vai trò và quyền tương ứng.
- Sơ đồ kiến trúc request–service–DAO–DB–view.
- ERD cập nhật theo migration 001–007.
- Activity diagram nhập Excel và xử lý ticket.
- Sequence diagram bàn giao hoặc xem key có xác thực lại.
- Ảnh đăng nhập, dashboard, tài sản, bàn giao, giấy phép, ticket, vòng đời, ngân sách và mạng.
- Bảng kiểm thử chứa dữ liệu vào, kết quả mong đợi, thực tế, môi trường và trạng thái.

Ảnh mock phải chú thích MOCK. Dùng dữ liệu giả, che thông tin riêng tư; không đưa mật khẩu, key giấy phép, token, cookie, config hoặc dump vào báo cáo.

## 14. Thông tin cần bạn bổ sung

| Thông tin | Trạng thái |
|---|---|
| Trường, khoa, chuyên ngành và lớp | Chưa có trong nguồn tổng hợp |
| Họ tên, mã sinh viên | Chưa có |
| Đơn vị, địa chỉ và bộ phận thực tập | Chưa có |
| Giảng viên và người hướng dẫn tại đơn vị | Chưa có |
| Ngày bắt đầu/kết thúc, lịch làm thực tế | Chưa có; không suy từ ngày commit |
| Nhiệm vụ cá nhân được giao và phần trực tiếp thực hiện | Cần bạn xác nhận |
| Hiện trạng quản lý tài sản của đơn vị | Cần thông tin khảo sát thật |
| Nhận xét/UAT của người dùng | Chưa có bằng chứng tổng hợp |
| Quy định trình bày từ mẫu trường | Chưa trích xuất ba file DOC |

Nhật ký nên ghi ngày/tuần, nhiệm vụ, sản phẩm, vấn đề và hướng xử lý theo hoạt động thực tế. Không tự tạo ngày công, chữ ký, nhận xét hoặc xác nhận của đơn vị.

## 15. Nguồn nội bộ dùng để biên soạn

- [Phạm vi dự án](PROJECT_BRIEF.md), [kế hoạch](PLAN_FINAL.md), [quyết định](DECISIONS.md), [tiến độ](PROGRESS.md).
- [Audit nền](AUDIT.md), [schema legacy](SCHEMA_AUDIT.md), [ERD snapshot](ERD.md).
- [Hướng dẫn sử dụng](USER_GUIDE.md), [đối chiếu công thức vòng đời](PHASE08_HAND_CALCULATIONS.md).
- [Trạng thái build và commit đại diện](CURRENT_BUILD_STATUS.md), [rà hoàn thành 30/10](COMPLETION_REVIEW_20261030.md).
- [Lượt kiểm chốt 30/10](FINAL_BUILD_VERIFY_20261030.md), các báo cáo PHASE02–PHASE14_VERIFY tương ứng.
- [Apache HTTPS/login 31/10](PHASE14_APACHE_STATIC_VERIFY.md), [môi trường local](LOCAL_ENV_SETUP.md).
- Source: dispatcher ITA, các service/DAO ITA, template, assets và migration 001–007.

Tài liệu trạng thái có nhiều checkpoint lịch sử. Khi có mâu thuẫn về “chưa build/chưa duyệt/chưa upload”, phải đọc mốc cập nhật mới hơn và nguồn verify cụ thể; không sao chép một đoạn cũ thành hiện trạng.
