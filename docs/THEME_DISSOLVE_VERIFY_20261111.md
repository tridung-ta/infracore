# F18.UI21 — Thay slide bằng zoom dissolve

User không hài lòng kiểu trượt ngang, yêu cầu đổi hiệu ứng; bố cục vẫn ưu tiên. Thay snapshotpush bằng zoomdissolve: trangcũ scale1.025/opacity0 trong120ms, trangmới scale.98→1/opacity0→1 trong560ms, tâm lấy từ nút theme và giới hạn viewport. Chỉ transform/opacity, không blur/clipanimation hay dịch layout. Oldexitngắn tránh chữ chồng lâu. Livefallback cũng đổi sang scale.985/fade340ms, không còn trượt ngang.

Guard sensitive/network/reduced/global/hidden và revisiongiữ; CSSorigin dọn khi finish/hủy/lỗi. TemplateCSS/corecache tăng. Không đổi nativePOST, quyền hoặc scenehandoff520ms.

Kiểm localPlaywright:

- `ita_theme_slide_browser.js`:50 đạt (tên suite lịch sử),2theme×1366/768/390; origin đúng tâmnút,cleanup,layout/header trước/trong/sau,rapid/password/reduced/network và fixedsidebar.
- `ita_blend_slide_browser.js`:50 đạt trên contexttắtViewTransition để kiểm fallback. Bổ sung đợi sceneentry520ms trước đo anchor sau cuộn; assertion hìnhhọc không nới.
- `ita_signin_layout_browser.js`:66 đạt,form/order/44pxtargets/keyboard.
- Đã nhìn midpoint160ms, oldtext đã tan hết, không chia màn thành hai slide. Node/diffcheck đạt; detectorCSS/controller `[]`.
- Reviewsource độc lập không findingchặn; reviewer không chạy browser riêng. Theme50/fallback50/layout66 là kết quả agentchính.

Không PHP/SQL/config/DB/host; không BE-GATE mới. Chưa benchmark GPUthiết bị thật hoặc deploy. ZIP26file cũ chưa có thay đổi.
