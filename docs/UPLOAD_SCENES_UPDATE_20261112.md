# Gói bổ sung menu mượt và hiệu ứng riêng từng chức năng

Gói: `artifacts/ita-scenes-update-db67c59/infracore-scenes-update-db67c59-6files.zip`, 12.156 byte. Source db67c59, nền2e6b9c3. Cần đã áp dụng gói `infracore-menu-update-2e6b9c3-7files.zip` gửi trước và các prerequisite của nó.

Chỉ6file FE thay đổi: nhịp thu/mở380ms, wheel easing và14preset chuyển chức năng. Không PHP/SQL/config. Sao lưu file host, upload nội dung runtime/ vào root web hiện có, assets trước/templates sau. Không upload thư mục runtime, ZIP hay metadata. Giữ cấu hình riêng, không chạy SQL. Ctrl+F5 và kiểm theo HOST_UAT.md trong ZIP.

Rollback bằng backup4file đã tồn tại trên host;2JS motion mới có thể để lại vì template nền không gọi. Không khôi phục DB/session.

Đã kiểm inventory, CRC, UTF-8, SHA256, bytes Git và dependency so với nền. SHA256: `e0e166df8a0cf9878dee1ba65ca9f3c4856d8a5be1c60e4d0a0564e6ca48d038`. 397 kiểm tra local của bộ scene đã đạt trước đóng gói; không chạy lại browser chỉ để đóng ZIP. Chưa deploy/UAT host thật.
