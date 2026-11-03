# Phase 15 — Kế hoạch xây lại lớp giao diện

02–03/11/2026. **User đã chọn A — Kính mờ / Ánh sáng và yêu cầu BUILD.** Mốc `backup/pre-phase15-20261102` → nhánh `feature/ita-redesign`. Đã triển khai A làm giao diện chính theo chốt mới03/11, chỉ giữ Command/Focus; kiểm bằng Smarty và browser static/API mock. Chưa nghiệm thu Apache/DB/host, chưa đóng gói/push/merge/deploy. Kết quả từng màn và giới hạn xem PHASE15_BUILD_VERIFY.md.

### Định hướng A đã chốt

- Giữ nhận diện navy/cyan và Inter cục bộ. Chế độ sử dụng chính: Operate — đọc nhanh dữ liệu và hoàn thành thao tác.
- Kính mờ có giới hạn ở sidebar/topbar và vùng giới thiệu login/dashboard; bảng, ô nhập và nội dung modal dùng nền đủ đặc, tương phản rõ. Không phủ glow lên dữ liệu.
- Khác biệt đến từ bố cục, phân cấp chữ, chiều sâu khung và chuyển màn có chủ đích; không chỉ thay màu hoặc thêm animation vào giao diện cũ.
- Motion chỉ transform/opacity: chuyển vùng nội dung, phản hồi nút, mở modal và một điểm nhấn sơ đồ. Không lặp nền, không animate từng dòng bảng. Giữ motion off, reduced-motion và fallback nền đặc khi giảm tải.
- Trước tích hợp thật cần xử lý chữ phụ nhỏ đã ghi trong báo cáo preview, kiểm focus/control, Tom Select, Swiper và biểu đồ theo contract hiện có. Không coi kết quả MOCK là nghiệm thu nghiệp vụ.
- B/C giữ làm bản đối chiếu, không phải theme sẽ triển khai. Theme thật vẫn mặc định tắt; thứ tự triển khai dự kiến ở mục 6 không đổi.

## 1. Ba hướng để so sánh

| Hướng | Nguyên tắc | Hợp với | Rủi ro |
|---|---|---|---|
| A — Kính mờ/ánh sáng | Navy/cyan, lớp kính đục giới hạn ở chrome/điểm nhấn, sơ đồ hạ tầng | Login/dashboard có điểm nhận diện rõ | GPU/blur, nền phía sau làm tương phản thay đổi; cần fallback đặc |
| B — SaaS tối giản + điểm nhấn A | Mặt phẳng sáng, hierarchy và mật độ ổn định, điểm nhấn sáng ở login/dashboard | Tác vụ bảng/form thường xuyên, dễ triển khai đồng bộ | Ít cảm giác HUD hơn; phải đo light-mode và semantic trạng thái |
| C — HUD điều khiển | Navy sâu, cấu trúc thiết bị, đường viền mảnh/góc chuẩn, số đo tabular | Không gian điều khiển hạ tầng | Quá nhiều trang trí dễ giảm scanability; tránh chữ quá nhỏ/loop nền |

User đã chọn A sau khi bàn giao ba preview. B/C chỉ giữ để đối chiếu. Không thêm library; CSS/SVG/WAAPI và API có sẵn đáp ứng prototype này. Chưa suy rằng user đã nghiệm thu riêng mọi màn hoặc mọi viewport.

## 2. Token đề xuất và tương thích

Prototype giữ `--p-*` trong design/phase15/tokens.css. BUILD đã thêm token A scoped trong ita-tokens.css, dùng semantic alias `--ita-*` và `--ita-next-*` cho radius/blur/timing; không replace toàn repo. Không bật scope thì hệ cũ tiếp tục áp dụng.

| Nhóm | Đề xuất |
|---|---|
| Màu | bg/surface/raised/chrome; text/muted; border/accent/on-accent/accent-soft; success/warning/danger kèm nền. Giữ >=4.5:1 cho chữ thường, >=3:1 cho control/focus |
| Bo góc | surface A16/B12/C4px; control A9/B9/C4px; badge4–6px. Không dùng radius ngẫu nhiên từng màn |
| Elevation | A shadow0 22 60, B0 20 54, C0 16 44; chỉ khung nổi/dialog, không chồng shadow+border mọi thẻ |
| Khoảng cách |4/8/12/16/24/32/48px; nhómfield12–16, khối24–32; bảng giữ mật độ theo dữ liệu |
| Chữ | Inter cục bộ hiện có; body14, control13–16, headingpage27–32, section17–20, số32–38; tabularnums, không đếm số giả |
| Motion |fast140ms, state220ms, view340ms, focal560ms; ease cubic-bezier(.16,1,.3,1). Exit nhanh hơn entrance |
| Hiệu năng |blurA12px tối đa, tắt ở Giảm tải; không shader/canvas/ảnh mới; các animation chỉ transform/opacity |

Token màu của3hướng và cặp tương phản thực đo nằm ở preview và báo cáo verify. `#hex` chỉ ở tokens.css của preview. SVG dùng currentColor/token. Kích thước cục bộ trong prototype là mẫu, chưa phải migration hệtokenruntime hoàn tất.

## 3. Hệ chuyển động có quy tắc

- Motion dùng cờ hiện có/UI_MOTION_ENABLED, reduced-motion, tab visibility và cancellation; không có công tắc product song song. Prototype có preference riêng `ita.phase15.motion` để không đổi Command/Focus của site thật.
- Chuyển view: một vùng nội dung rõ; không animate sidebar/chrome cùng mọi bảng. KPI hoặc biểu đồ chỉ nhấn khi dữ liệu được render, không replay mỗi lần hover và không animate từng hàng/cell.
- Nút: pressed140ms và rippleopacity/scale400ms, kích thước/focus/accessible name không đổi. Keyboard state cần rõ ngay cả khi không có motion. Không áp overlay đóng menu hoặc làm đổi positioning.
- Dialog/state:260/220ms, focus trap và restore trước tính thẩm mỹ. Toast/error phải đọc được khi motionoff; lỗi không tự ẩn nếu contract cũ không cho phép.
- Sơ đồ minh họa: một lần theo vào view, không vòng lặp nền. Nội dung mặc định hiển thị trước khi JS chạy; off/reduced không mất nội dung.
- Mỗi controller phải cleanup listener/observer/rAF/animation/timer trước tháoDOM, skip transition cũ khi navigate nhanh và không để callback cũ ghi đè view mới.

## 4. View Transitions — progressive enhancement

Theo [MDN startViewTransition](https://developer.mozilla.org/en-US/docs/Web/API/Document/startViewTransition), same-document có Baseline2025 từ10/2025 trên các bản browser mới; máy/bản cũ vẫn cần fallback. [MDN @view-transition](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@view-transition) vẫn đánh dấu Limited availability; không được suy hỗ trợ MPA từ việc SPA API có mặt. [Chrome cross-document](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document) xác nhận từChrome126; browser khác cần kiểm build thực, không tự hứa hỗ trợ.

**Trong shell sau này:** bọc đúng callback đổiDOM của view bằng `document.startViewTransition(update)`, feature-detect hàm, luôn có `update` khôngAPI. Chỉ giữ `view-transition-name` duy nhất cho vùng content; không trùng tên ở nhiều phần tử đang hiện. Fallback WAAPI transform/opacity300ms khi cờ cho phép, hoặc đổi tức thì. Routing, thứ tự fetch, sequence chống response trễ và kiểm quyền hiện có không thay đổi. Không dùng `Element.startViewTransition` mới hơn hoặc thư viện polyfill trong phase này.

**Giữa document cùng origin:** stylesheet riêng `@view-transition{navigation:auto}` trên cả nguồn/đích; chỉ enhancement cho GET thích hợp, cùng origin, không redirectcrossorigin. Prototype3trang đều có opt-in để so sánh. Runtime chỉ cân nhắc trên route đã review sau duyệt; không bật global cho POSTlogin/logout, auth redirect, download/export, lỗi401/403 hoặc thao tác ghi. Không chuyển tiếp snapshot chứa thông tin nhạy cảm; không tin `view-transition-name:none` là cách loại password khỏi root snapshot. Nếu không thể cô lập an toàn thì bỏ MPA trên auth và dùng navigation thường.

Preview tắt stylesheettransition khi preferenceoff/tabẩn và CSS opt-out khi reduced-motion. Browser không hiểu at-rule tự bỏ qua. Same-document API lỗi/không có phải vẫn render được view; view đổi nhanh dùng generation/skip để callback cũ không chèn lại UI. Kiểm browserAPI đang có trênChromelocal không thay kiểm Firefox/Safari/Edgehost thật.

## 5. A làm giao diện chính — đã chốt sau BUILD

HTML layout/login/error khai báo `[data-ita-theme="a"]` trực tiếp. Adapter không còn đọc preference bật/tắt theme/kính; hai nút phụ đã bỏ theo user. Chỉ giữ Command/Focus với hành vi cũ. Không tự chuyển giao diện theo timer. Không viết PHP/config để đưa flag mới vào response. Nếu cần BE/server thay đổi phải gate riêng.

Preview A/B/C vẫn là entry riêng ngoài runtime, preference `ita.phase15.motion` tách với site. Runtime A là giao diện chính; muốn hoàn tác source dùng commit/tag đã kiểm, không thêm công tắc phụ vào sản phẩm. Chưa package hoặc deploy bất kỳ thay đổi Phase15 nào.

## 6. Thứ tự thực hiện sau duyệt — mỗi màn một commit

1. **Khung:** scopeflag/tokens/chrome, sidebar/topbar, primitives, focus/keyboard/mobile. Verify permission menu/URL cũ.
2. **Đăng nhập:** bố cục/Swiper/native form, CSP, autofill/focus, motionoff/reduced và password privacy. Không thay loginAPI.
3. **Dashboard:** KPI/chart/table/timestamp, bố cục, dispose/resize; giữ cùng payload/count/scope.
4. **Tài sản:** filter/table/editor/history/category, TomSelectlifecycle, validation/reset/FormData/version/CSRF.
5. **Ticket:** devicepicker server, technicianselect, trạng thái/confirmation/cost/error/version; không thay nghiệp vụ.
6. **Còn lại, từng màn riêng:** import/export → phân bổ → giấy phép → vòng đời → dự báo → tài khoản/quyền → audit → cảnh báo/báo cáo → mạng → hướng dẫn/lỗi. Không sửa print/PDF mặc định.

Mỗi commit có test phù hợp và ledger `filetest | selectorcũ | selectormới | lýdo | assertiongiữ | lệnh/kếtquả`. Không nới/xóa quyền, CSRF,version,payload hoặc đổi expectedHTTP đểPASS. Sau một màn đạt mới bật tiếp màn kế; chưa merge main, package, upload, push hoặc deploy.

## 7. Rủi ro và cách hoàn tác

- Cascade/đồng tồn tại2theme: scopeCSS và alias token; off phải trở lại snapshot cũ. Không xóaCSS/JS cũ tronggiaiđoạn đầu.
- DOM và accessible name thayđổi: auditselector trước, giữIDs nghiệpvụ khi cóthể; sửa testtheocontractđãchứngminh, không bỏ assertion.
- CSP/staticallowlist: dùng cùngnguồn, JSfile riêng, không inlineinitializer/CDN/fontdata/ảnhđuôichưađượcphép. Không đổi CSP/server để làm previewPASS.
- Thiết bịyếu: CPU4x đo navigation/input/longtasks, glassGPU chưađại diện; nútGiảmtải chuyểnblur0/nềnđặc. Không gắn backgroundloop.
- Race/lifecycle/ViewTransition: rapidnavigate/back/Escape/tabẩn/off tronganimation, nullnode, transitionreject; luôncófallback không gián đoạn chức năng.
- Auth/DB: prototype khôngkiểmđược nghiệpvụ/persistence. UserUAT hoặcHTTP/DBfixture đượcgiao riêng; không chạy các bàiDB trongPhase15.
- Rollback: trởvềtag `backup/pre-phase15-20261102` bằng checkout/worktree mới trongD (không reset hard, không ghiđè workingtree); uploadrollback chỉ khi nhiệm vụ sau đượcduyệt. Giữ DB/config/keys/uploads riêng, Git không khôi phục dữ liệu.

## 8. Đầu ra giai đoạn này

`docs/REDESIGN_AUDIT.md`, tài liệu này, `design/phase15/{a,b,c}/index.html` và các assetpreview riêng; ảnh/thống kê `.tmp/phase15/`; báo cáo `docs/REDESIGN_PREVIEW_VERIFY.md`. Không gói ZIP hoặc uploadhost. Hướng được chọn và cácđiều chỉnh phải đượcuserduyệt trước khi viết themeproduction.
