# Upload phần menu và màn chắn mới

Gói `artifacts/ita-menu-update-2e6b9c3/infracore-menu-update-2e6b9c3-7files.zip`, 19.744 byte. Source 2e6b9c3, nền a3d41a0 (bản infracore-focus-update-a3d41a0-11files.zip đã gửi trước và các prerequisite của nó).

Chỉ 7 file FE thay đổi, gồm menu tự thu/mở, nút ghim trong sidebar và màn chắn gập khi chuyển chức năng. Không PHP/SQL/config. Sao lưu file host, giải nén và upload nội dung runtime/ vào root web hiện tại, assets trước/templates sau. Không upload thư mục runtime hay metadata. Giữ config riêng và DB. Ctrl+F5 rồi kiểm theo HOST_UAT.md trong ZIP.

Hoàn tác bằng backup 5 file đã tồn tại trên host; 2 asset sidebar-auto mới không còn được template cũ gọi có thể để nguyên. Không phục hồi DB/session.

Đã kiểm inventory, UTF-8, dependency, CRC/hash và bytes Git. SHA-256: `892a780e56221c74544234573fadae858be93fe8788b18c8a3e55055a01f9c93`. 143 kiểm tra browser local đã đạt trước đóng gói, không chạy lại chỉ để đóng ZIP. Chưa deploy/UAT host thật.
