# Phase 15 — ba hướng MOCK

Chỉ dùng so sánh thiết kế. Không đăng nhập thật, không API/DB, không nằm trong runtime F11.5. Không đưa thư mục `design/` vào gói deploy.

- A — kính/ánh sáng: http://127.0.0.1:18770/a/index.html
- B — SaaS tối giản: http://127.0.0.1:18770/b/index.html
- C — HUD: http://127.0.0.1:18770/c/index.html

Mỗi hướng có bốn màn trên thanh điều hướng: đăng nhập, dashboard, tài sản, ticket. Thử nút chuyển động, giảm tải, lọc tài sản, mở form/lưu giả, tab ticket bằng phím mũi tên. Các form không gửi dữ liệu. Không nhập thông tin thật.

Nếu server chưa chạy, mở PowerShell trong `D:\InfraCore`:

```powershell
$env:TEMP='D:\InfraCore\.tmp\process'
$env:TMP=$env:TEMP
node design/phase15/serve.cjs
```

Server chỉ nghe 127.0.0.1:18770. Không chạy thêm nếu cổng đang dùng; Ctrl+C để dừng tiến trình vừa khởi động. Server chỉ phục vụ HTML/CSS/JS preview và font Inter hiện có; không phục vụ thư mục gốc dự án hoặc chạy PHP. Không cài npm/package mới. Cần font hiện có ở `assets/fonts/inter/InterVariable.woff2`.

`template.html` là nguồn ba entry HTML. Khi thay template, thay tương ứng ba entry hoặc dùng script tạo lại có kiểm diff. `verify.browser.js` là callback cho Playwright CLI hiện có, không phải script production. Lệnh và kết quả thật ở `docs/REDESIGN_PREVIEW_VERIFY.md`; ảnh nằm trong `.tmp/phase15`, ngoài Git.

Hướng thiết kế chưa được chọn; theme thật mặc định chưa bật và chưa được viết vào runtime. Baseline local: `backup/pre-phase15-20261102` → `31f89e1`.
