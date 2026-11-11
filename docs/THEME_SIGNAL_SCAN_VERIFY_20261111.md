# F18.UI26 — Chuyển theme bằng quét tín hiệu

User yêu cầu hiệu ứng hợp nềnPCB mới, giữ các phần đãổn. Thay zoomdissolve bằng opacityfade root và vệtcyan quét ngang620ms, đảo chiều theoCommand/Focus. Không translate/scale nội dung. Vệtquét là namedViewTransition riêng của span2px/inert/ariahidden/pointereventsnone; shadowtĩnh, chỉ transform/opacity chuyển động. Dọn span khi hoàn tất, hủy, lỗi, hidden/pagehide. Guardpassword/modal/key/network/reduced/global giữ; fallbackliveopacity260ms không snapshot.

Kiểm localPlaywright:

- `ita_theme_slide_browser.js`:50 đạt (tênsuite lịch sử), 2theme×1366/768/390; namedscan/duration/inert, layout/headertrước-trong-sau,cleanup/rapid/password/reduced/network/fixedsidebar.
- `ita_blend_slide_browser.js`:50 đạt trêncontextAPIoff, fallbackpurefade giữ form/focus/ảnh vàsidebar.
- Đã nhìn midpoint230ms: cyanlinequét thấy rõ, nội dung không đổi vị trí. Nodecheck/diffcheck, detector CSS/controller `[]`.
- Reviewsource độc lập không findingchặn; reviewer không chạy browser riêng.

Không đổiPCB/controllerảnh/bố cục/auth/SQL trong chức năng này. Fixture khôngDB/host/UAT/GPUthật, chưa deploy. Việc bổ sung chú thích khoảngtrốnghero theo yêu cầu user sau đó là phạmviFE riêng.
