# Upload bổ sung — 11 file giao diện

[Gói ZIP](../artifacts/ita-motion-update-6b1083a/infracore-motion-update-6b1083a-11files.zip),25.059byte. Source6b1083a5f255bb65759a78b3924c13dcfd13bc80, nềnccc9348897f23d6f885f0ef3a9cbafe93bd6043f.

Áp dụng SAU gói infracore-update-ccc9348-26files.zip đã gửi trước, hoặc source tương đương. Đây là11file sửa thêm, không phải cài mới/toàn source. Chưa có gói26file thì áp gói đó trước. Không upload lại ảnhCSS lớn không đổi.

Sao lưu đúng11đường dẫn trên host, giải nén rồi upload NỘI DUNG runtime/ vào webroot hiện tại, assets trước/templates sau. Không upload ZIP/tài liệu/metadata hoặc tạo thư mục runtime. Giữ config riêng, không SQL mới. Ctrl+F5, kiểm theo HOST_UAT.md trong ZIP. Rollback bằng backup11file thực tế, không restoreDB.

Đã kiểm inventory/CRC/hash/UTF8/sourceGitbytes và dependency không đổi so với nền; Get-FileHash độc lập khớp. SHA256: `ff8e163df201bc1faab121b045cc5a4a4ee29273eeb3469e25d844773cd8df11`. Sidecar REVIEW.json/VERIFY.json/SHA256.txt cùng thư mụcartifact. Agent chưa deploy hoặc UAT host/DB.
