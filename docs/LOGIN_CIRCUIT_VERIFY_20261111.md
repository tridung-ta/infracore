# F18.UI25 — Mạch điện tự chạy, hình3D thuộc bố cục

User cung cấp ảnhthamkhảo PCB, yêu cầu giữ palette nhưng nền chuyển động tự động nhanh/rõ, không theo chuột; hình3D đồng bộ nội dung/nútĐăngnhập, chỉ nền độc lập. Dùng Impeccable animate/craftfloor trên hệ nhận diện hiện có, không tạo bitmap nền: SVGroute cho phép chuyển động thật, nét ởmọi kíchthước.

## Đã triển khai

-16tuyến gấp khúc ở rìa trang, signal/head/tail độc lập3–4,2giây/lượt;8luồng trênmobile. Giữ Commandnavy/cyan và Focuslight/cyan theo tokens, không thêm màu từ ảnhthamkhảo.
- ControllerPCB mới không đăng ký pointermove, không parallax/halo/orbit chuột. Sampling161điểm mỗi route một lần; rAF chỉ cập nhật transform/opacity16node, không đọc layout mỗi frame. Không thêmdependency/canvas/WebGL.
- Scene được đưa về `.login-visual-stage` trong normalflow; CSSfit đúngslotwelcome/signin, ảnh không hover/tilt/bob. FLIP520ms từ geometryhandoff khi bấmĐăngnhập giữ nguyênnativePOST; ảnh/lỗiCSSfallback còn dùng được.
- SVGmask chừa header/copy/assurance/headingrole theo boundingbox thật, cập nhật khi scroll/resize/ResizeObserver/fontready, không tô ôtrắng và không che scene. Palette mask trắng/đen nằm trong tokens, không phải màu hiển thị mới.
- Globaloff/reduced/contrast/hidden/pagehide dừng rAF; pageshow resume không cộng thời gianẩn. Statictrace vẫn làm fallback. Core/Theme chuyển cảnh không sửa. Assetlocal thuộc allowlistCSS/JS hiện có; không PHP/config mới.
- Topology/controllerpointer cũ giữ trongsource để khôi phục, template chuyển sang controller/CSSPCB mới. Historicalsignal suite cập nhật contractPCB; continuity/fallbacksuite bỏ assertionmouse theo yêu cầu mới, giữ kiểm nativePOST/CSRF/form.

## Kiểm thật local

PlaywrightCLI `.tools/pw-ui.ps1 -s=assetday11 run-code --filename=tests/<suite>.js`:

| Suite | Kết quả | Phạm vi |
|---|---|---|
| ita_login_circuit_browser |68đạt|2theme×1366/768/390, timeadvancekhôngchuột,16/8density, parentstage, pointerkhôngdịch, readingmaskgeometry, inputhit, gates/lifecycle|
| ita_access_steps_preview_browser |130đạt/18views|bố cục mở/contrast>=4.5, ba bước/assignedPOST, consoleCSP bình thường sạch|
| ita_signin_layout_browser |66đạt|form/order/44pxtargets/keyboard/image-slot|
| ita_art_continuity_browser |17đạt|ảnhkhôngchuột, nativeintroPOST, FLIP/resize/reduced và form|
| ita_ecosystem_art_browser |59đạt|ảnhpending/failedCSS, primitivefallback, singleassetrequest, khôngcheform|
| ita_blend_slide_browser |50đạt|themedissolvefallback, foregroundanchor, khôngpointer, focus/form/sidebar|

Đã nhìn batched desktopFocus và mobileCommand signin; sửa maskchừa chữ rồi xác nhận lại cùnghai kíchthước và Focuswelcome. Backgroundcheck qua timestamp/transform, không suy từảnh tĩnh. Lifecyclehidden/pagehide/pageshow là eventgiảlập trongbrowser, không phải chứng nhậnBFCache thật.

Nodecheckcontroller/diffcheck đạt; detectorCSS/controller/partial mới `[]`. Reviewsource độc lập không findingchặn, reviewer không chạybrowser/GPU riêng. Không benchmarkGPUthiết bịthật, không kiểmDB/host/UAT. Không tuyên bố đảm bảoFPSmọithiếtbị. FE-only6runtimefiles, không BE-GATE/SQL/config. ZIP đãgửi trước chưa có UI22–25.
