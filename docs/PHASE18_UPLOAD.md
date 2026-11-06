# Bản vá Phase18 — chỉ file thay đổi

Source cố định: `380cd71fd058898fa8d1608b00286855aceb0b8e`.
Nền bắt buộc: hệ thống Phase17 và gói UI13file source `f3fad0242446a8c0d33ed5e86eca568800e57d68`, hoặc bản tương đương. Đây không phải gói cài toàn bộ.

Gói cộng dồn cả các sửa nền login sau f3fad02 và luồng truy cập Phase18: **30 file runtime** (PHP/template/CSS/JS). Không cần upload lại gói login2file trước đó nếu áp dụng gói này. Không kèm config, SQL, DB dump, dữ liệu test, session, log, mock, tests hoặc vendor.

- ZIP: `artifacts/ita-phase18-access-380cd71/infracore-phase18-access-380cd71-30files.zip`
- Dung lượng: 1.805.675 byte.
- SHA-256: `524eb8fa4b9a9ef033af84cc6ae1fb20845aa4fb424fd9b7c36b920e5d26c444`.
- 35 entry: runtime30, UPLOAD.txt/HOST_UAT.md/BUILD_VERIFY.md, MANIFEST.json/SHA256SUMS.txt.
- Inventory/hash/CRC/source-byte readback đạt; PowerShell Get-FileHash độc lập khớp. Kiểm literal asset dependencies theo manifest: file được cung cấp hoặc byte giữ nguyên so nền; font Inter ngoài Git được kiểm theo pin của builder đã có trong nền.

Giải nén trên máy, đọc HOST_UAT.md. Backup các đường dẫn trong manifest ra ngoài webroot; giữ cờ tắt trong cửa sổ bảo trì/upload. Upload **nội dung runtime/** vào root InfraCore hiện có, giữ đường dẫn; assets/templates/classes trước, includes/modules sau. Không tạo thư mục runtime trên host. Không đưa ZIP hoặc giấy tờ bàn giao lên webroot.

Sau khi đủ file, user bật `ITA_ACCESS_ENTRY_ENABLED` trong cấu hình riêng hiện có theo `PHASE18_HOST_UAT.md`; mặc định source tắt. Không SQL mới cho Phase18. User tự deploy FileZilla và UAT trên HTTPS bằng tài khoản/quyền thực. Agent chưa upload, chưa chạy host hoặc DB.

Rollback ưu tiên tắt cờ và đăng nhập lại. **Phải vô hiệu toàn bộ phiên ITA mới trước khi khôi phục backend cũ**, vì code cũ không biết context giới hạn. Khôi phục đồng bộ bản backup; không reset hoặc restore đè DB.

| Yêu cầu đợt này | Chức năng | Commit |
|---|---|---|
| Trang chào/ảnh riêng/CTA, form riêng | F18.1–F18.2 | 18bd74a preview; 380cd71 runtime |
| Chọn chế độ, Admin ràng buộc quyền thật | F18.3 | 380cd71 |
| Chế độ thấp hơn, chống giả/replay/stale/scope | F18.4 | 380cd71 |

Phạm vi nghiệm thu: source/local của luồng Phase18 đã xong; không thay mức nghiệm thu 10 yêu cầu toàn dự án hoặc các phase DB trước. Bằng chứng và giới hạn ở PHASE18_BUILD_VERIFY.md. Host còn checklist do user thực hiện.
