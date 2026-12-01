# Upload thanh trên và thông báo nổi

Gói `artifacts/ita-topbar-update-38d350c/infracore-topbar-update-38d350c-7files.zip`,22.428byte. Source38d350c, nềndb67c59: cần đã áp dụng `infracore-scenes-update-db67c59-6files.zip` và các prerequisite trước đó.

Chỉ7file FE thay đổi: thanh trên sticky, thông báo giữa khung nổi, historyRAM50 và marker thông báo đăng nhập trình bày. Không PHP/SQL/config/DB.

Sao lưu file hiện tại trên host; giải nén và upload nội dung runtime/ vào root web, assets trước/templates sau. Không upload thư mục runtime, ZIP hay tài liệu/metadata. Giữ ita_database.local.php, không chạy SQL. Ctrl+F5 và kiểm theo HOST_UAT.md trong ZIP.

Rollback: khôi phục5file đã tồn tại từ backup host;2asset topbar-feedback CSS/operation-feedback JS mới có thể giữ vì template cũ không gọi. Không restore DB/session.

Đã kiểm inventory, CRC, UTF-8, hash, bytes Git và dependency. SHA256 `b832ca0113a7f84d30ea8838187d418aa6bdd792c12627b205b389676c371aa2`. Test local UI37:65 đạt; UI36 thêm6case UI/API mock save/409. Không chạy lại browser chỉ để đóng gói. Chưa deploy/UAT host thật.
