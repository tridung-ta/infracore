# Phase18 — UAT ba bước tuần tự trên host

Áp dụng patch sau gói Phase18 source380cd71 (gói30file), có thể đã cài bfaed90 layout2file. Không cần thêm bảng hoặc SQL mới. Cấu hình riêng không nằm trong gói; giữ cờ ITA_ACCESS_ENTRY_ENABLED=true đã bật. Agent không sửa config hoặc deploy.

1. Backup đúng file trùng manifest ra ngoài webroot; giữ backupDB hiện hữu theo quy trình của bạn. Upload đủ nội dung runtime/ vào root sẵn có trong cửa sổ bảo trì, assets/templates/classes trước, includes/modules sau; không đưa tests/mock/docs/manifest/ZIP lên webroot. Tránh để user thao tác lúc PHP chưa đồng bộ. Ctrl+F5 hoặc cửa sổ riêng tư.
2. Truy cập `/admin.php?op=ita&act=signin` trực tiếp khi chưa bắt đầu → phải quay giới thiệu, chưa thấy form. Tương tự access-context phải quay giới thiệu; APIusers trả401. Gõ query step hoặc thay hash không mở bước.
3. Bấm Đăng nhập ở giới thiệu → form. Nếu thiếu/sai CSRF hoặc POSTcredential mà chưa hoàn tất intro → bị chặn, không tạo phiên đăng nhập. Marker giới thiệu hết hạn sau30phút thì phải bắt đầu lại.
4. Đăng nhập đúng → Phân quyền, chỉ có Xác nhận vào hệ thống và Hủy. Không chọn role. Kiểm tên/quyền/nhómchức năng/phạmvi đúng với tài khoản Admin, Hỗ trợ và quyền tùy chỉnh thực tế. Không nhập mật khẩu/cookie vào ảnh kết quả gửi agent.
5. Trước xác nhận, gõ APIusers →401, không mở chức năng. Dùng DevTools gửi context=admin/manager/support hoặc context[]=admin →403 kể cả tài khoảnAdmin. Không tự cấp thêm quyền khi xác nhận.
6. Bấm xác nhận → hệ thống đúng quyền hiện có. Hỗ trợ truy cập APIusers bị403. Tài khoản bị khóa/thu hồi/thayrevision/scope ở phiênAdminkhác trong lúc chờ phải bị chặn. Tài khoản zero grant hoặc chỉscope không vào fullsession.
7. Chờ5phút ở Phân quyền rồi xác nhận → hết phiên, bắt đầu lại. Hai tabcùngpending: Hủy ởtab1, xác nhận ởtab2 phải từ chối token cũ. Hủy xóa danh tính đã xác thực và markerintro.
8. Refresh/back/POSTlặp không cho vượt bước: POSTcredential lặp khi pending chỉ quay đúngPhânquyền, không xác thực lần nữa; POSTxácnhậnlặp sau hoàn tất bị từ chối, không đổi quyền. Phiên chọnmodebảncũ yêu cầu đăng nhập lại.
9. QR hồ sơ asset: đi đủ3bước quay đúng thiết bị nội bộ theo quyền; nếu pendinghếthạn phải đăng nhập lại nhưng không đổi sangURL ngoài. Chủ độnghủy sẽ bỏQRreturn.
10. Kiểm Command/Focus và390/768/1366:3bước hiệnđủ, nội dung khôngtràn, nềnchuyểnđộng thấyđược nhưng khôngđèchữ/form; reduced-motion/touch khôngcản thao tác. DevTools Network CSS/JS/fonts200 đúngMIME, khôngCSP/consolelỗi ngoài requestnegative chủ động. HTTPSsessioncookie Secure/HttpOnly/SameSiteLax.

Gửi kết quả từngmục PASS/FAIL, URLaction và mãthamchiếu nếu có; không gửi DBpassword/token/session. Đây là checklist user tự chạy, chưa đánh dấu nghiệm thu.

Rollback: tắt cờ cũ vềfalse để đăng nhập gốc. Phiên context mới bị vô hiệu khi dùng tiếp. Trước restore PHPbảncũ phải vô hiệu toàn bộ ITAsession mới bằng cơ chếhosting đã xác minh; khôi phục đồng bộ filebackup, không restoređèDB/DROP/DELETE. Không cần rollbackSQL.
