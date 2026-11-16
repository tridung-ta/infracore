# Rà soát trước push — 16/11/2026

## Cập nhật sau khi user duyệt hardening

Đã sửa danh sách SQL backfill (106/106) và guard chứng minh visibility của connection thực trước xóa. Chi tiết ở BACKFILL_PERMISSION_VERIFY_20261116.md và DELETION_VISIBILITY_VERIFY_20261116.md; hai vấn đề source nêu dưới đây đã được xử lý, review không còn finding chặn trong phạm vi này. Có thể tiếp tục push nhánh source đã được user yêu cầu sau kiểm tra cuối; không đồng nghĩa đã xử lý SSL hoặc nghiệm thu DB/host. Phần dưới giữ nguyên bằng chứng của lượt rà soát ban đầu.

## Kết luận tại thời điểm rà soát ban đầu (trước duyệt)

Chưa đủ cơ sở tuyên bố “không còn lỗi” hoặc sẵn sàng nghiệm thu production. User yêu cầu rà xong rồi mới push nên **chưa push**. Đã fetch metadata GitHub, không ghi gì lên remote, không merge main. Nhánh hiện tại feature/ita-phase18-access-entry; HEAD kiểm 878190c, có 136 commit chưa có trên refs origin tại thời điểm fetch.

## Các việc còn mở

1. **Source backfill:** 88 cặp quyền so với 106 preset; thiếu 18 inventory/incident. Script không phù hợp dùng làm capability rollout hoàn chỉnh. Role-mode Admin patch không phụ thuộc backfill đó. Parser source/contract vẫn FAIL đúng; không sửa SQL hoặc nới assertion.
2. **Điều kiện an toàn xóa native:** service giả định metadata thấy đủ bảng. Chưa xác minh bằng runtime grants thật, và code chưa phân biệt bảng vắng với bảng bị ẩn vì privilege. Cần fail-closed proof trước xóa; chưa kết luận host đang sai cấu hình.
3. **Vận hành:** HTTPS trang login kiểm lại 16/11 vẫn certificate hostname mismatch. Cần hosting xử lý chứng chỉ đúng tên miền. Không bypass TLS hoặc deploy server config.

Phạm vi sửa source được chuẩn bị ở BE_GATE_RELEASE_HARDENING_20261116.md, chưa duyệt. Profile/reset chặn tài khoản nền/không provenance là policy đã giải thích và user hiểu, không coi là lỗi trùng DB. Có thể cải thiện nhãn nút cho đối tượng không đủ điều kiện sau, nhưng không tự bỏ bảo vệ.

## Đã dọn và kiểm tra an toàn

- `.gitignore` bổ sung thư mục artifact/cache/tmp sinh tự động, cache Python và đúng hai XML kết nối FileZilla. Không xóa source/cấu hình/dữ liệu; ignore không xóa file hoặc untrack file đã được quản lý.
- Test static SQL bỏ đường dẫn PHP máy cũ, dùng ITA_TEST_PHP/PATH và báo rõ missing/extra. Không đổi điều kiện an toàn hay script SQL để ép PASS.
- Giữ nguyên các chỉnh sửa có sẵn ở docs/sql-manual, tài liệu local/deploy/cleanup và tests/ita_local_uat_browser.js; không gom vào commit hoặc push.
- Git không theo dõi các config riêng/dump/key/XML host thuộc các tên đã kiểm. Không đọc mật khẩu FileZilla trong lượt rà soát này.
- Quét 1.195 text blobs chưa công bố thuộc 136 commit: không phát hiện theo các mẫu private key/GitHub token/AWS key/FileZilla Pass đã chọn. Đây là quét có giới hạn, không phải chứng nhận tuyệt đối không có bí mật. Log `.tmp/prepush-audit-20261116/RESULT.json`, chỉ metadata/path, không in giá trị nhạy cảm.

## Kiểm chứng thực tế

- PHP lint **134 file tracked**, không có lỗi cú pháp; không thực thi PHP nguồn hoặc mở DB.
- Node syntax **220 file JS/CJS tracked ngoài đường dẫn vendor**, không có lỗi cú pháp.
- `ITA_TEST_PHP=<PHP8.3 CLI> python tests/ita_phase14_sql_contract.py`: exit 1 do 88/106 thiếu 18 cặp; không SQL/DB. Log `.tmp/prepush-phase14-contract-20261116.log`.
- Review độc lập xác nhận mismatch và giới hạn metadata; không phát hiện regression quyền mới trong nhóm account gần đây. Không chạy lại test DB cũ hoặc test reset fixture.
- Bộ role/capability/account/frontend mới nhất đã kiểm cùng ngày trong ADMIN_ROLE_MANAGEMENT_VERIFY_20261116.md; không chạy lặp cả bộ khi source không đổi.
- GitHub fetch thành công; nhánh phase18 chưa có remote ref cùng tên. Chưa thử ghi/push và không đổi remote.

## Giới hạn bàn giao

DB/FPM/grants/visibility/locking/EXPLAIN/concurrency và UAT host chưa được nghiệm thu. Năm file PHP email cũ không tương thích 8.3 từng được ghi nhận nằm ngoài phần ITA tracked vừa lint, không được tự xóa hoặc coi là đã sửa. Không thể suy từ kết quả syntax/mock sang toàn bộ host hoặc nền legacy. Không đưa untracked native/legacy/config/data vào Git để làm “working tree sạch”. Repo này là source ITA tích hợp nền hiện có, không phải backup toàn bộ DB/hosting.
