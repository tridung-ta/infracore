# Phase16 — QR thiết bị và kiểm kê theo đợt, 04/11/2026

BE-GATE #16 đã được user duyệt. Nhánh feature/ita-phase16-qr-stocktake, nền ae08f56. Chỉ source/build local, chưa SQL/DB/host. Không tạo DB, không đọc credential/config host, không chạy seed/migration. User tự chạy SQL và UAT host.

## Phần đã build

- Tem QR trong QR & kiểm kê và nút Tem QR từ hồ sơ tài sản. Nội dung chỉ URL cùng origin + ID; không token/password/license. In tem40mm đen trắng; encoder tự chứa Model2 version5-L/mask0, giới hạn106ASCII. Không thêm thư viện runtime hay endpoint công khai. Mở link khi chưa đăng nhập: server giữ duy nhất ID hợp lệ trong session, sau xác thực chuyển URL nội bộ cố định; quyền đọc asset/store/bộ phận vẫn do endpoint hiện có kiểm.
- Kiểm kê một bộ phận, snapshot bất biến tối đa5.000 thiết bị chưa thanh lý, phân trang20đợt/50items. Ghi tìm thấy/chưa tìm thấy/sai khác, note bắt buộc khi không tìm thấy/sai khác; batch/item revisions, row locks, quyền và scope hiện tại được kiểm lại; audit cùng transaction. Đóng chỉ khi không còn unchecked, sau đóng read-only. Không tự sửa tài sản hoặc xóa dữ liệu.
- Capability mới inventory.read/create/record/close. Khi bật: không tự cấp; bootstrap Admin theo SQL03 sau upload, rồi dùng editor cấp cho người cần. Khi tắt: Admin/Manager create/record/close theo phạm vi; Support read/record. QR chỉ cần asset.read. Đọc snapshot bị từ chối nếu thành viên chuyển ra ngoài phạm vi hiện tại.
- PHP mode thêm đúng3POST trong gate; không sửa .htaccess/extension/server. Cache key shell/permissions/audit/tokens và file mới20261104-p16.

## Kiểm đã chạy, không DB

1. PHP8.3.36 lint toàn bộ6PHP mới/sửa: đạt; Smarty4.5.5 `.tmp/render-ui.php`: đạt. `node --check` các JS mới/sửa: đạt.
2. `php.exe -d sys_temp_dir=D:/InfraCore/.tmp/process tests/ita_stocktake_service.php`:35 kiểm actual service + fake DB adapter đạt. Gồm scope/role change, version409, thiếu ghi chú422, membership404, >5000, audit failure rollback cả create/record/close, read scope sau chuyển bộ phận, cross-store, dependency, actual API method405/CSRF403, fixed return path; giữ ID QR qua login URL khi session hết hạn và từ chối URL giả làm ID. Không kết nối mysqli hoặc thực thi SQL.
3. `node tests/ita_qr_roundtrip.cjs`:12 kiểm decode/boundary đạt. Decoder QA độc lập jsQR1.4.0 từ https://registry.npmjs.org/jsqr/-/jsqr-1.4.0.tgz; metadata registry/SRI SHA512 và SHA1 khớp, SHA256 tự tính b5299b37917a1fe7a8cab9dd5cc6b8accf82663add80abe5bf7761a921cc6602. LICENSE thực Apache2.0; chỉ ở .tools/qr-check, không runtime/ZIP. Không phải thư viện sản phẩm. QR URL host mẫu, ID9chữ số,106bytes và ký tự ngoài ASCII đã kiểm. Chưa camera điện thoại hoặc bản in vật lý.
4. `.tools/pw-ui.ps1 -s=phase16 run-code --filename=tests/ita_inventory_browser.js`:23 kiểm đạt trên RAM fixture18770. Tem/hồ sơ, POST payload/CSRF/2version, literal XSS, cancel không ghi, ghi kết quả, uncertain không tự retry, reload explicit, đóng read-only; Command/Focus1366/768/390 không overflow. Ảnh .tmp/p16-*.png. MOCK toolbar là fixture, không vào runtime.
5. `tests/ita_inventory_race_browser.js` qua CLI:4kiểm đạt, hai hồ sơ chỉ1nút QR và lỗi request cũ không ghi đè QR/đợt mới. Test lần đầu gọi mở hồ sơ tiếp trước close event của dialog, bị detailRequest guard chặn; chờ close event đúng rồi xác nhận, không nới assertion.
6. Hồi quy PHP nguyên bản: ita_preupload_auth29, ita_phase03_unit39, ita_phase05_unit203, ita_write_routes16, ita_phase11_deny75 đạt. Thêm ita_stocktake_routes6 kiểm allowlist đúng3POST mới và từ chối POST vào3read endpoint. Không sửa assertions/selector bài cũ. Không chạy ita_phase02_checks vì file đó kết nối DB.

Review độc lập tìm2P2: thiếu ID nút QR mới và thiếu guard generation ở catch; đã sửa, test4kiểm xác nhận, review lại không finding chặn. Kiểm bổ sung cuối giữ nút phân trang đúng trạng thái sau save/close; bản browser cuối23kiểm đạt, log .tmp/p16-browser-final.log. Không gọi unit/mock là nghiệm thu SQL/InnoDB/grants/auth HTTP thật. Chưa host/Apache/CSP hiệu lực/phone camera/in vật lý, Safari/Firefox, tải5000 hoặc concurrency DB thực. Host cần đúng bảng cha unique(store_id,id)/InnoDB theo preflight.

## Bàn giao

Local http://127.0.0.1:18770/#inventory là MOCK/RAM, không truy cập host/DB. Không dùng QR loopback này để mở trên điện thoại khác. Trên host sau upload: /admin.php?op=ita#inventory; QR tạo ra lấy origin host thật. User tự chạy docs/sql-manual/P16:01/02 tạo bảng,04grants khi cần, upload runtime rồi03bootstrap nếu capabilities bật. Thử host theo PHASE16_HOST_UAT, giữ source backup và DB export. Nếu rollback sau khi cấp quyền mới, user dùng05 tắt4key mới/tăng revision trước source cũ; giữ hai bảng/dữ liệu kiểm kê, không restore DB đè.
