# Bản upload bổ sung ngày 11/11/2026

Gói: `artifacts/ita-focus-update-a3d41a0/infracore-focus-update-a3d41a0-11files.zip`.

Chỉ gồm 11 file giao diện thay đổi từ bản `6b1083a` đến `a3d41a0`: bố cục giới thiệu và phân quyền, nền mạch độc lập, chuyển theme quét sáng, màu Focus dịu hơn. Không có PHP, SQL hay cấu hình riêng.

Điều kiện: host đã áp dụng gói `infracore-update-ccc9348-26files.zip` rồi gói `infracore-motion-update-6b1083a-11files.zip` trước đó.

Sao lưu các file tương ứng trên host. Giải nén và upload nội dung bên trong `runtime/` vào root web hiện tại, assets trước, templates sau. Không upload thư mục runtime, ZIP hoặc tài liệu. Giữ nguyên cấu hình và DB. Sau khi truyền đủ, Ctrl+F5 và kiểm theo HOST_UAT.md trong gói. Hoàn tác bằng backup file thực tế trên host.

Gói 26.490 byte; SHA-256 `7c0d1e2d210992c0c6f72ccac9371f243df457e1287b5d3b54f2b8fa7e78a3b7`. Đã kiểm inventory, CRC, hash, UTF-8, từng byte so với Git và dependency so với bản nền. 196 kiểm tra giao diện local của bản màu mới đã đạt trước khi đóng gói; không chạy lại browser chỉ để tạo ZIP. Chưa deploy hay kiểm thử DB/host thật.
