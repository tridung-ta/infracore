# F18.RELEASEHARDEN01 — Danh sách backfill đúng preset hiện tại

Được user duyệt trong BE_GATE_RELEASE_HARDENING_20261116.md ngày 16/11/2026.

## Thay đổi

Chỉ bổ sung 18 cặp quyền inventory/incident còn thiếu vào `database/host/phase14_permissions_backfill.sql`: Admin IT 7, Quản lý hệ thống 7, Hỗ trợ kỹ thuật 4. Danh sách có 106 cặp duy nhất, bằng đúng preset trong ItaPermissions hiện tại, không có cặp thừa.

Giữ nguyên NULL guard schema/store/operator, kiểm InnoDB, yêu cầu bảng quyền store đang trống, khóa grant/revision, scope/active user checks, transaction, default ROLLBACK và hướng dẫn dry run. Không thêm DDL hoặc thao tác native, không đổi private flag, không sửa SQL/manual đang dở của user.

## Kiểm chứng

`ITA_TEST_PHP=<PHP8.3.36 CLI> python tests/ita_phase14_sql_contract.py`: **106 preset pairs PASS**, không SQL/DB. Diff chỉ thêm 36 dòng UNION/SELECT; review độc lập không phát hiện thay guard. Không thực thi script này trên DB local hay host.

## Áp dụng

Đây là artifact cho lần chuyển đổi sang capability được duyệt riêng, không phải lệnh cần chạy sau mọi bản upload. Role-mode Admin không cần bật cờ hoặc chạy backfill này.

Nếu store đã có quyền chi tiết, guard sẽ không cho backfill lần đầu chạy lại. Không xóa/clear bảng quyền hoặc sửa guard để vượt qua. Phải xác minh user/store/policy thực trước khi soạn SQL bổ sung riêng cho các tài khoản được chọn; không tự cấp thêm quyền cho tài khoản có policy tùy chỉnh. Chưa có thông tin DB host để thực hiện bước sửa riêng đó, và agent không tự chạy SQL host.

Backup DB, bảo trì, chạy toàn bộ dry run và đối chiếu counts trước khi user quyết định áp dụng. Rollback source không hoàn tác quyền đã COMMIT; cần phương án DB riêng. Chưa nghiệm thu DB/grants/concurrency hoặc chuyển đổi quyền trên host.
