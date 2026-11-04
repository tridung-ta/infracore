# BE-GATE #16 — QR thiết bị và kiểm kê theo đợt

Ngày 04/11/2026. **User đã trả lời “OK BE-GATE #16”.** Được sửa source backend/FE, soạn SQL và gói upload theo gate; agent chưa chạy SQL/DB/host. User tự chạy SQL phpMyAdmin và tự UAT trên host. Không tạo DB local, không dùng credential hoặc kết nối DB. Preview loopback dùng RAM và có nhãn MOCK.

## Phạm vi xin duyệt

- F16.1 QR: tạo/in tem QR chứa URL hồ sơ cùng origin, ID tài sản; không tên người, password, token hoặc thông tin giấy phép. Quét bằng camera điện thoại mở URL, phải đăng nhập; server kiểm asset.read + store/bộ phận mỗi lần đọc. Không mở hồ sơ công khai. Link đầu vào không điều khiển origin/redirect; sau login chỉ nhận return path hợp lệ cùng ứng dụng. Nhập ID/mã là phương án dự phòng, camera trong web là nâng cấp sau.
- F16.2 kiểm kê: tạo đợt cho một bộ phận, chụp snapshot danh sách đúng scope trong transaction, đánh dấu tìm thấy/chưa thấy/sai vị trí hoặc tình trạng khác; có ghi chú. Đóng đợt khóa ghi, không tự đổi trạng thái/vị trí/chủ sở hữu tài sản. Không có thao tác xóa đợt hoặc đồng bộ hàng loạt vào tài sản trong v1.
- Không thêm thư viện/runtime mới. Bộ mã hóa QR JS tự chứa phải được kiểm bằng decoder độc lập trước đưa runtime; preview không coi việc vẽ hình là bằng chứng quét đạt.

## Thay đổi dự kiến

- classes/services/itaapplication.class.php: thêm dispatch GET list/detail và POST create/record/close kiểm kê; xử lý mở hồ sơ từ QR có login và scope.
- includes/ita_mode.inc.php: bổ sung đúng ba POST đã duyệt vào allowlist routing PHP hiện có để tới dispatch. Không đổi static extension/path, .htaccess, Apache hoặc endpoint public. ita_auditservice.class.php bổ sung ba action kiểm kê và trường kết quả vào allowlist audit để ghi trong transaction theo phạm vi đã duyệt.
- classes/services/itastocktakeservice.class.php, classes/dao/itastocktakeobjects.class.php: query parameterized, scope mọi request, transaction/audit cùng commit, row lock và optimistic version. Giới hạn snapshot v1 5.000 thiết bị/đợt, phân trang đọc tối đa100; vượt giới hạn báo422, không tạo nửa đợt.
- classes/security/itapermissions.class.php và FE policy/editor liên quan: thêm inventory.read/create/record/close; dependencies asset.read và inventory.read. Khi capability bật không tự cấp quyền cũ; Admin phải cấp cụ thể. Khi tắt: Admin/Manager có create/record/close theo scope, Support chỉ read/record trong scope. Không mở rộng scope.store.
- Endpoints dự kiến: GET stocktakes, stocktake, stocktake-items; POST stocktake-create, stocktake-record, stocktake-close. JSON {success,data,message}; mọi POST CSRF, version; 401/403/409/422 theo contract hiện có. Không thêm entrypoint public/server rule.
- QR vẫn dùng API đọc asset hiện tại. Đợt nhiều bộ phận hoặc quyền thay đổi giữa chừng phải từ chối toàn bộ khi scope hiện tại không đủ; không trả tổng hoặc snapshot ngoài quyền. Mỗi record phải kiểm tài sản còn thuộc scope hiện tại và membership snapshot. Người dùng không được gọi ID chéo store.

## Migration

Bản nháp `docs/sql-manual/P16/`: hai bảng mới ita_stocktakes + ita_stocktake_items, InnoDB/utf8mb4, store_id INT, asset id BIGINT UNSIGNED, composite FK theo store. Không FK tới dc_users MyISAM; actor IDs ứng dụng kiểm. Không đổi bảng gốc. SQL không USE/schema hardcode/SOURCE/DELIMITER, không IF NOT EXISTS/DROP/DELETE/TRUNCATE; có kiểm trước/sau, user tự chạy.

Bảng đợt có department_id/tên/bắt đầu/hạn/kết thúc/revision và actor/time. Bảng item giữ snapshot code/name/department/location/status và observed outcome/note/actor/revision. UNIQUE(store_id,stocktake_id,asset_id), index phân trang scope/outcome. Snapshot bất biến; observation khác asset master không tự đồng bộ. Runtime chỉ SELECT/INSERT/UPDATE hai bảng mới; không DDL/DELETE. Câu GRANT tùy tài khoản host và quyền của panel, không dùng tài khoản root ứng dụng.

## Rủi ro, backup và khôi phục

User export backup cấu trúc+dữ liệu trước khi áp dụng, kiểm file riêng ngoài webroot. Tạo bảng DDL tự commit, lỗi dừng; không chạy lại mù quáng. Nếu lỗi sau upload: restore source backup, giữ hai bảng/dữ liệu kiểm kê để điều tra; không DROP hoặc restore DB đè dữ liệu mới. Nếu tạo nhầm bảng/schema: dừng và báo user trước mọi hướng xử lý. Kết quả local/scripted không chứng minh host/MyISAM/grants/SQL transaction đạt.

## Giả định và quyền cần xác nhận

Host MariaDB10.6.x, schema user đang chọn là đúng; bảng ita_assets/ita_departments có unique(store_id,id) và InnoDB như source. User tự xác minh bằng preflight, không gửi credential/dump. Phạm vi backend trên là phần cần duyệt theo AGENTS.md Mục2; lệnh “bắt đầu build” chưa được dùng để tự vượt gate chưa nêu trước đó.

**Trả lời mong muốn: OK BE-GATE #16 / OK với chỉnh sửa / Không.** Duyệt gate cho phép sửa source backend/soạn SQL và gói upload; không cho agent chạy DB/host, migration/seed, push/merge/deploy.
