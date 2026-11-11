# F18.UI13 — Focus đăng nhập đồng bộ độ tương phản với Command

11/11/2026, user phản hồi nền trắng Focus khó nhìn và yêu cầu đồng bộ. Source nền3d788ee. Chỉ FE: scoped token cho body.login-page khi theme Focus, không PHP/auth/SQL/deploy.

Trang chào/signin/xác nhận và login cũ dùng nền xanh xám14283b, form1b3549, chữ sáng và cyan dịu; bỏ surface trắng ở phạm vi login. Cùng bố cục/ảnh/luồng xử lý với Command, vẫn dùng trạng thái motion Focus riêng. Native controls dùng color-scheme dark. Dashboard và workspace Focus giữ palette sáng đã duyệt; không đổi token toàn cục của chúng.

Kiểm Playwright CLI `.tools/pw-ui.ps1 -s=assetday11 run-code --filename=tests/ita_login_focus_slate_browser.js`:31kiểm đạt trên fixture18773/RAM18767, Command/Focus ×welcome/signin ×1366/768/390. Đo contrast bodytext/mutedtext/inputtext với nền>=4,5:1; Focus đúng slate, bounds không tràn; chuyển sang workspace xác nhận --ita-bg vẫn eff4ff.6ảnh `.tmp/focus-slate-*`, đã xem signin Focusdesktop.

Smarty render, node syntax test và diff check liên quan đạt. Impeccable detector tokens trả2cảnh báo fontInter ởsource cũ, font đã duyệt và không đổi trong diff nên giữ theo brief. Không lấy warning kế thừa làm lý do đổi typography ngoài phạm vi.

Runtime3file: ita-tokens.css và2template access/login cachefocus-slate. Hoàn tác3file từ commit cha, không dữ liệu hoặc migration. Chỉ local/fake transport, không DB/host. Không tuyên bố kiểm mọi control ngoài phạm vi hoặc GPUthiết bịthật.

Hồi quy ita_access_steps_preview_browser.js đạt76kiểm/18ảnh trên3bước,2theme3viewport; console bình thường sạch. Review độc lập không phát hiện defect, đã xem Focusdesktop/mobile và xác nhận scope/độ rõ; chưa đo lại contrast ngoài bộ test hoặc host.
