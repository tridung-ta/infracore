# Phase 14 — User upload và kiểm trên host

Ngày 02/11/2026. User chọn tự kiểm bằng dữ liệu hiện có trên host, bỏ dựng fixture DB local. Agent không truy cập host/DB hoặc tự upload/deploy. Gói là **cập nhật ITA cộng dồn**, không phải cài đặt Derasoft độc lập. Source commit cuối, inventory và SHA-256 ở MANIFEST.json và sidecar đi cùng ZIP. Không dùng delta33file cũ.

## Trước khi upload

1. Chọn thời gian ít người dùng. Export backup DB đầy đủ bằng công cụ hosting; giữ private ngoài webroot/Git. Backup source host, config và khóa hiện có về nơi private. Không gửi backup/credential cho agent.
2. Host phải đang chạy nền Derasoft/Smarty4.5.5, entrypoint admin.php/ajax.php đã tích hợp project gate, cấu hình DB/auth/license hợp lệ. Gói không chứa các entrypoint legacy/native/config này và không thay chúng.
3. Xác định PHP host thực tế. Đã kiểm CLI PHP8.3.36 no-DB; PHP host khác cần kiểm tương thích riêng. Không thay version host chỉ theo checklist này.
4. Kiểm schema theo Gói H: H0 backup, H1 chỉ đọc metadata; chỉ chọn H2 khi chứng minh thiếu bảng. Migration001–007 phải phù hợp chức năng đang dùng. Không chạy toàn bộ migrations/seed/Gói L; không đổi isolation/grant để thử trên host. Nếu thiếu/sai schema thì dừng và gửi metadata đã lọc.
5. Giữ nguyên trạng thái ITA_CAPABILITIES_ENABLED và motion hiện có; không bật capabilities chỉ vì có bảng007. Không dùng thông tin fake hoặc mật khẩu test trên dữ liệu thật.

## Giải nén và upload bằng FileZilla

1. Kiểm SHA-256 ZIP bằng Get-FileHash với sidecar do agent bàn giao. Giải nén trên máy vào thư mục riêng trên D, kiểm có runtime/, handoff/, manual-review/, MANIFEST.json, SHA256SUMS.txt.
2. Trong FileZilla, thư mục đích phải là document root website hiện có, ví dụ public_html. Upload **nội dung bên trong runtime/** giữ đường dẫn tương đối; không tạo runtime/ trên host. Không upload ZIP, handoff, manifest, checksum, SQL, docs hoặc toàn workspace.
3. Không ghi đè config/credential/key/uploads của host. Gói runtime không có .htaccess: file trong manual-review chỉ để đối chiếu với rule host, **không upload hoặc thay rule tự động**. Nếu cần thay server/CSP/MIME thì dừng, xử lý phạm vi riêng.
4. Chờ toàn bộ hàng đợi hoàn thành, không file failed/skipped ngoài dự kiến. Nếu được hosting hỗ trợ, staging source/atomic switch tránh người dùng gặp bộ template/JS lệch phiên bản; nếu không, giữ cửa sổ bảo trì và không thao tác nghiệp vụ trong lúc upload.
5. Xử lý compiled Smarty cache chỉ theo quy trình host đã có, không xóa thư mục/cache hàng loạt hoặc đụng session. Ctrl+F5 hoặc mở cửa sổ ẩn danh sau upload.

## Smoke test — dừng khi lỗi

1. Phiên ẩn danh mở trang đăng nhập thật `https://<host>/admin.php?op=ita&act=login`. GET200 HTML đúng, Console không CSP/MIME/font/JS error. Network CSS/JS200 đúng type, WOFF2 font/woff2, không redirect/HTML masquerading. Danh sách path trong PHASE14_APACHE_CHECK.md thay origin bằng host thật.
2. Login carousel: tự chuyển, dừng hover/focus và nút dừng; DevTools Rendering reduced-motion: tĩnh, mọi thẻ đọc được. Kiểm1366/768/390, không tràn ngang, nút có tên truy cập.
3. Đăng nhập bằng tài khoản host do bạn tự quản lý; không gửi credential/cookie/CSRF. Mở Hướng dẫn nhanh từ topbar; kiểm mũi tên/bàn phím/Escape/focus, đóng mở nhiều lần. Trang mạng không áp Swiper/Tom Select; ECharts không bị bọc carousel.
4. Tom Select chỉ bật khi hơn8 lựa chọn thực; <=8 giữ select gốc. Kiểm bộ phận/loại/người nhận/kỹ thuật viên, lọc rồi xóa lọc, mở/đóng form không mất lựa chọn. Không tạo dữ liệu mới chỉ để ép đủ9options. So sánh payload/name/value theo thao tác thật bạn chủ động chọn; giữ CSRF/version, không đưa raw payload chứa dữ liệu nhạy cảm vào chat.
5. Kiểm quyền bằng các vai trò thực được cấp: menu và URL ngoài phạm vi bị chặn. Không chạy bài local-UAT tự động lên host, không thử fault/revoke/isolation/load5000 hoặc cố sửa dữ liệu người khác. Luồng ghi chỉ thử trên bản ghi bạn chủ động xác định an toàn, lưu giá trị trước/sau và version để phục hồi qua UI.
6. Đối chiếu số liệu tài sản, phân bổ, ticket, vòng đời, dự báo với dữ liệu hiện có. User tự xác nhận DB/nghiệp vụ; test fixture local không thay kết quả này.

## Nếu lỗi và rollback

Dừng thao tác ghi, ghi thời điểm/URL/status/nhãn lỗi đã lọc. Khôi phục **đồng bộ source** từ bản backup trước upload (template/JS/CSS/PHP liên quan), không khôi phục đè DB để chữa lỗi FE. Không DROP/reset schema, không đổi khóa/config hoặc xóa dữ liệu mới. File thư viện mới có thể giữ lại khi source cũ không gọi; không xóa hàng loạt. Nếu đã chạy DDL riêng, rollback source không hoàn tác DDL: giữ dữ liệu và review riêng.

Gửi kết quả: thời điểm, source/ZIP hash, PHP host, URL/status/MIME, Console đã lọc, vai trò và bước đạt/lỗi; không gửi password, session, key, dump hoặc raw HAR. Chưa coi Phase14 nghiệm thu host trước phản hồi của user.
