# Hướng dẫn demo và kiểm thử DB InfraCore

Ngày chuẩn bị: 16/11/2026. Hướng dẫn dựa trên source hiện tại, không phải kết quả UAT DB/host. Agent không chạy SQL hay tạo dữ liệu thật khi soạn tài liệu này.

## 1. Chuẩn bị trước buổi demo

1. Ưu tiên **staging hoặc DB test riêng** dùng dữ liệu giả. Nếu chỉ có host thật, sao lưu DB và source trước; chỉ tạo bản ghi có tiền tố DEMO, không dùng tài khoản/thiết bị đang vận hành để thử xóa, lỗi ghi hoặc thu hồi.
2. Bản MOCK ở `http://127.0.0.1:18767/` chỉ dùng diễn tập giao diện, không chứng minh DB lưu dữ liệu. Muốn UAT DB phải mở bản PHP thật được cấu hình đúng DB test/staging. Local MariaDB của dự án dự kiến cổng 3307; kiểm môi trường thực, không tự dùng 3306 hoặc 18767 làm DB. phpMyAdmin trên host không truy cập được MariaDB local bằng loopback máy bạn.
3. Xác nhận source đã cập nhật các file cần thiết. Push GitHub không tự cập nhật host. Các bản cập nhật Admin/visibility và SQL backfill là các phạm vi khác nhau; không import SQL để chữa giao diện.
4. **Sửa HTTPS trước khi dùng tài khoản thật trên host**: lần kiểm ngày 16/11 còn hostname mismatch. Không bỏ xác minh TLS để lấy PASS. Bản local dùng HTTPS đã được cấu hình tin cậy hoặc môi trường test được phê duyệt.
5. Trong phpMyAdmin chọn đúng DB bên trái, chạy phần kiểm môi trường trước. Không chạy CREATE/ALTER/seed/backfill trên DB đang có chỉ để demo. Tài liệu SQL/manual cũ có cả phần ghi: không import cả thư mục.
6. Mở hai trình duyệt/profile riêng: A là Admin IT, B là tài khoản demo hạn chế. Chuẩn bị phòng ban A/B, danh mục thiết bị đang active. Không đổi cờ quyền giữa buổi demo; dùng đúng mode host hiện tại.

Nếu chưa có môi trường PHP/DB test thật, dừng ở diễn tập MOCK; bộ tạo schema/seed là thao tác riêng cần kiểm môi trường và duyệt trước. Không chạy `tests/ita_phase02_fixture.php`, `ita_phase02_checks.php` hoặc `ita_phase02_sql.php` trên host: các script cũ có thao tác ghi/reset fixture, không phải lệnh kiểm DB chỉ đọc.

## 2. Bộ dữ liệu demo đề nghị

Tạo bằng giao diện, tự đặt mật khẩu test và không dùng lại mật khẩu thật. Nếu các mã đã tồn tại, đổi hậu tố và thay tương ứng trong SQL; không xóa dữ liệu cũ để tái dùng mã.

| Đối tượng | Ví dụ | Mục đích |
|---|---|---|
| User hỗ trợ | `demo.staff.1611` | Role hỗ trợ, chỉ phòng ban A |
| User quản lý | `demo.manager.1611` | Kiểm đúng quyền quản lý hiện tại |
| User dùng để xóa | `demo.delete.1611` | Không gắn bàn giao, ticket hay dữ liệu nghiệp vụ |
| Tài sản A | `DEMO-1611-01`, Laptop demo A | Chuỗi bàn giao/bảo trì chính, phòng ban A |
| Tài sản B | `DEMO-1611-02`, Laptop demo B | Phòng ban B, kiểm giới hạn phạm vi |
| Tài sản cũ tùy chọn | `DEMO-1611-03` | Ngày mua cũ và giá trị hợp lệ để trình bày vòng đời |
| Phần mềm | `DEMO-1611-Office` | Cấp phép theo thiết bị, 1 seat; chỉ dùng key giả nếu cần |
| Key minh họa | `DEMO-ONLY-KEY-1611` | Không dùng hoặc trình chiếu key production |

Tài khoản dùng để sửa/reset nên được tạo ngay từ InfraCore để có audit `user.create`. Tài khoản nền cũ/PM không có nguồn gốc này hoặc type quản trị được bảo vệ vẫn có thể bị từ chối dù người thao tác là Admin IT; đây là policy, không phải trùng DB.

## 3. Kịch bản demo khoảng 15–20 phút

| Bước | Thao tác trên web | Điều cần trình bày | Đối chiếu DB |
|---|---|---|---|
| 1 | Giới thiệu → Đăng nhập → Xác nhận phân quyền | Hệ thống xác định quyền, không tự chọn Admin; logout quay về login | Native user và mapping role/scopes; không xem mật khẩu |
| 2 | Tổng quan và chuyển Command/Focus | Tình trạng chung, cùng chức năng ở hai theme | So KPI với đúng store/phạm vi/bộ lọc; bấm Làm mới khi cần |
| 3 | Tài sản CNTT: tạo A/B, tìm mã, mở hồ sơ, sửa vị trí | Dữ liệu có mã, loại, trạng thái, người quản lý | Q2: hàng được lưu, location/updated_at thay đổi sau reload |
| 4 | Import/Export: tải mẫu XLSX, preview một dòng mới và một dòng lỗi/trùng | Preview chưa đồng nghĩa đã lưu; hiển thị lỗi, sửa file rồi mới xác nhận | Q3 trước/sau xác nhận; file xuất mở lại và đếm theo cùng bộ lọc |
| 5 | Phân bổ A cho user demo, tải biên bản PDF, xác nhận/thu hồi theo quyền | Có lịch sử; thiết bị không có hai bàn giao active | Q4: returned_at NULL khi đang giao, có thời gian sau thu hồi |
| 6 | Tạo phiếu sự cố/bảo trì A, giao kỹ thuật, xử lý hoàn tất | Pending → resolved/failed đúng luồng, có chi phí và ghi chú | Q5: ticket và events; không tạo pending thứ hai cùng thiết bị |
| 7 | Admin xác nhận thiết bị sẵn sàng khi đủ điều kiện | Xử lý phiếu xong và cho sẵn sàng là bước kiểm soát riêng | Asset về in_use sau đúng thao tác, không còn ticket pending |
| 8 | Phần mềm: tạo demo 1 seat, cấp cho một thiết bị | Hạn dùng, số chỗ; vượt seat phải bị chặn hoặc có cảnh báo/xác nhận hợp lệ và log | Q6: active allocations bằng số chỗ đang sử dụng; không lưu vượt âm thầm |
| 9 | Cảnh báo, vòng đời, ngân sách, báo cáo Excel/PDF | Mỗi kết luận có dữ liệu/ngày/bộ lọc; không sửa số để làm đẹp demo | Giá trị giá mua/chi phí/ngày hạn khớp DB; export đúng bộ lọc và tiếng Việt |
| 10 | Browser B đăng nhập hỗ trợ; thử tìm tài sản B và mở URL/API ngoài phạm vi | Kiểm quyền server, không chỉ menu bị ẩn | Ngoài phạm vi bị từ chối/không xuất dữ liệu; DB không thay đổi |
| 11 | Admin sửa/reset user mới, thu hồi truy cập; sau đó test xóa user riêng | Phân biệt thu hồi ITA với xóa vĩnh viễn; mật khẩu xác nhận của Admin đang thao tác | Q7/Q8/Q9; phiên B bị vô hiệu, native chỉ mất ở thao tác xóa thật |

Chỉ nói module đã mở trên môi trường demo. QR/kiểm kê/báo sự cố là phần mở rộng: nếu đã triển khai bảng/cờ/khóa tương ứng, có thể thêm 3 phút để quét tem test → gửi báo sự cố → IT duyệt tạo phiếu, hoặc tạo đợt kiểm kê → ghi kết quả → đóng. Không bật feature flag hoặc chạy DDL ngay trong buổi trình diễn; SQL đối chiếu mở rộng nằm file riêng và chỉ chạy khi bảng tồn tại.

## 4. Cách dùng bộ SQL chỉ đọc

Đặt tên workbook import là `DEMO-1611-import.xlsx`. Trước khi xóa user demo, ghi lại ID từ Q7 và thay marker `/* DEMO_USER_ID */ NULL` trong Q9 bằng ID đó. Marker chưa thay có thể trả count 0; không được xem đó là xóa thành công.

File tải kèm:

- `01-environment-readonly.sql`: xác định DB/version/tables/index, không chứa lệnh ghi.
- `02-demo-data-readonly.sql`: đối chiếu dữ liệu demo và một EXPLAIN SELECT.
- `03-optional-qr-readonly.sql`: chỉ chạy khi đã xác nhận các bảng QR/kiểm kê có trên môi trường.

Trong file 02/03, thay mọi **`/* STORE_ID */ NULL`** bằng store_id thực của môi trường demo, ví dụ `1` chỉ khi đã xác nhận đúng. Không thay mọi chữ NULL trong file vì returned_at/released_at NULL có ý nghĩa nghiệp vụ riêng. Mỗi lần chọn đúng câu SELECT cần dùng rồi Go; không phụ thuộc biến phiên hoặc transaction giữa các lần bấm phpMyAdmin. Nếu chưa thay marker, các truy vấn scope trả rỗng và **không được tính là PASS**.

Lấy store từ SELECT của user Admin đang đăng nhập và đối chiếu cấu hình đang dùng, không đoán từ ví dụ. Cần đúng schema/store/user/runtime. phpMyAdmin có thể dùng DB user khác PHP; việc SQL chạy được trong phpMyAdmin không chứng minh runtime có đủ grants/metadata. Guard xóa mới cố ý từ chối khi connection chưa chứng minh direct SELECT bao phủ schema; không bỏ guard hoặc cấp ALL/DDL/DELETE toàn DB tùy tiện.

Tất cả SQL kèm chỉ SELECT/EXPLAIN SELECT; không có CREATE/ALTER/INSERT/UPDATE/DELETE/DROP/TRUNCATE/GRANT hoặc reset. Query được đối chiếu tên bảng/cột với migrations/source; **chưa thực thi trên DB thật**, phải ghi kết quả thực tế khi user chạy. Có lỗi bảng/cột không tồn tại: dừng phần đó, kiểm schema/migration; không chạy lại migration mù.

## 5. Kiểm thử DB và kết quả mong đợi

| Mã | Kịch bản | Kết quả đạt | Truy vấn |
|---|---|---|---|
| DB01 | Kiểm DB/engine/index | Đúng schema; bảng ita_ InnoDB; dc_users giữ engine nền được xác minh, không ép đổi để thử | File01 |
| DB02 | Tạo/sửa tài sản, refresh web | Dữ liệu vẫn còn và đúng mã/loại/phòng ban/vị trí/trạng thái | Q2 |
| DB03 | Tạo trùng mã cùng store | Bị từ chối; chỉ 1 hàng mã đó, cả mã đã soft-delete cũng phải theo contract chống trùng | Q2/Q10 |
| DB04 | Preview import trước xác nhận | Có batch/preview nhưng chưa có tài sản mới do preview; chỉ lưu sau bước xác nhận hợp lệ | Q3 và Q2 |
| DB05 | Bàn giao/thu hồi | Tối đa 1 bàn giao active; thu hồi giữ hàng lịch sử | Q4/Q10 |
| DB06 | Phiếu bảo trì và events | Ticket state/events khớp, chi phí không âm; không có hai pending cùng asset | Q5/Q10 |
| DB07 | Cấp/thu hồi giấy phép | Allocation active đúng đối tượng; released_at được cập nhật khi thu hồi; overage nếu có phải đúng policy + audit | Q6 |
| DB08 | User/role/scope và phân quyền | Support chỉ được xem/xử lý trong phạm vi, request ngoài scope không được ghi | Q7 và browser A/B |
| DB09 | Sửa/reset user mới | Thông tin mới lưu thật; đăng nhập mật khẩu cũ thất bại, mới thành công; phiên cũ mất hiệu lực | Q7/Q8; không SELECT hash |
| DB10 | Thu hồi quyền ITA | Native vẫn tồn tại; role.enabled=0/revision tăng; phiên đích không còn thao tác được | Q7/Q8 |
| DB11 | Xóa demo.delete khi đang đăng nhập | Native và grants đúng ID/store mất; audit giữ; browser B về login theo nhịp khoảng 10s khi tab hoạt động | Q7/Q8/Q9 |
| DB12 | Xóa tài khoản có nghiệp vụ / tự xóa | Bị chặn; native và dữ liệu liên quan vẫn nguyên; không có success audit sai | Q7/Q8, Q4/Q5 trước/sau |
| DB13 | Nhật ký | Có action tương ứng, actor/entity đúng; không lấy before_json/after_json chứa dữ liệu cá nhân để trình chiếu | Q8 |
| DB14 | Index/EXPLAIN | Ghi key/type/rows/Extra, kích thước dữ liệu và filter cụ thể; số hàng kết quả không đổi | File01/Q11 |

Q11 là EXPLAIN cho một truy vấn danh sách scoped cơ bản dựa trên DAO, không đại diện mọi filter hay cả hệ thống. `ALL`/filesort trên fixture rất nhỏ không tự là FAIL; đo thêm trên dữ liệu test đại diện, không load-test hoặc thêm index ở production trong buổi demo. Không dùng EXPLAIN ANALYZE hoặc ANALYZE TABLE như một lệnh chỉ xem trong gói này.

Kiểm rollback/fault/đồng thời chỉ trên môi trường test có kế hoạch riêng. Không thu hồi quyền DB, tắt audit, kill connection, reset fixture hoặc chạy các script L11 fault trên host để minh họa. MyISAM/DDL/GRANT không được bảo vệ đầy đủ bởi ROLLBACK; không mở transaction phpMyAdmin ở lần Go này rồi giả định lần Go sau cùng connection.

## 6. Cách trình bày kiểm thử và ghi lỗi

Đặt web và phpMyAdmin cạnh nhau: đọc trạng thái DB trước → thực hiện đúng một thao tác UI → tải lại web → chạy lại SELECT tương ứng → chỉ kết luận sau khi cả hai khớp. Mỗi hàng kiểm ghi: mã test, môi trường/schema/store, actor role, dữ liệu test, bước, expected, actual, PASS/FAIL/chưa chạy, ảnh và thời điểm.

Nếu gặp lỗi, giữ bản ghi hiện tại và ghi rõ thông báo/status request; không xóa/reset dữ liệu hoặc bấm gửi lại liên tục khi 503/kết quả chưa rõ. Với lỗi quyền, phân biệt quyền ứng dụng, quyền DB connection và loại tài khoản mục tiêu; với TLS, xử lý hosting thay vì bỏ xác minh. Không chụp password/hash/key/cookie/token/credential hoặc raw SHOW GRANTS có authentication digest.

Mẫu thuyết trình kết:

> “Em đã demo chuỗi nghiệp vụ trên môi trường [test/staging], và đối chiếu các bản ghi tương ứng trong DB. Các mục chưa chạy hoặc chưa có bằng chứng DB thật được ghi rõ, không tính chung với các kiểm thử MOCK/local.”

Không hứa “không còn lỗi” hoặc “đã tối ưu toàn bộ DB” chỉ từ các câu SELECT này. Khi kết thúc giữ dữ liệu DEMO được đánh dấu cho đến khi có kế hoạch dọn được duyệt; không gửi lệnh DELETE hàng loạt để làm sạch demo.
