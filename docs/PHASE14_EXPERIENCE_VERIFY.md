# Phase14 — Nâng cấp lớp giao diện chung theo Impeccable

02/11/2026. User xác nhận «Giữ nhận diện, nâng cấp mạnh toàn bộ», yêu cầu animation nổi bật và chuyển trang/nút bấm đồng bộ. Đây là nâng cấp FE trên nhận diện navy/cyan hiện có, không thay sản phẩm/stack/nội dung nghiệp vụ. Không PHP/SQL/server/DB, không tự upload/push/merge.

## Thay đổi nhìn thấy

- Khung điều hướng, active nav, topbar và tiêu đề trang rõ phân cấp; tăng độ đọc của bảng, nhãn/control và số KPI. Bộ lọc, form, modal và thông báo dùng cùng ngôn ngữ hình thức ở Command/Focus.
- Dashboard bỏ khung lồng thừa, KPI thành dải thống kê thống nhất; desktop đặt hai biểu đồ phụ cạnh nhau, tablet/mobile trở về một cột. Nhãn trục dùng font/màu token dễ đọc, không thay số liệu hoặc cấu hình truy vấn.
- Chuyển màn dùng280→340ms cho vùng nội dung và260ms cho heading; các KPI/chart container mới tải300ms với delaytốiđa100ms. Mở native dialog240ms, feedback220ms. Không animate từng ô bảng hoặc chạy loop nền.
- Nút thao tác/nav có phản hồi tại vị trí bấm420ms, hỗ trợ bàn phím; lớp trang trí aria-hidden, không nhận pointer, tự gỡ sau finish/cancel. Backdrop không bị áp ripple; positioning fixed/absolute hiện có không bị đè.
- Login giữ autoplay5s/fade300ms đã duyệt, thêm chuyển động sơ đồ SVG480ms theo slide; mobile compact thẻ giới thiệu để form đến sớm hơn. Focus giữ đủ3thẻ tĩnh nên vẫn cuộn dài hơn Command trên mobile.
- Cùng cờ ItaMotion/UI_MOTION_ENABLED, reduced-motion, tabẩn, pagehide và hủy animation. Tắt motion không còn tạo thêm animation của chính nút toggle. Không có công tắc hoặc thư viện mới.

Màu/shadow mới chỉ trong ita-tokens.css. Hai file mới: ita-experience.css và motion/ita-experience.js. Template chỉ tham chiếu asset, không initializerinline. Giữ nguyên ID/name/value, permission selectors, API/payload/CSRF/version và các nội dung user đã duyệt.

## Kiểm thật trên browser fixture, không DB/host

Lệnh chung: `.tools/pw-ui.ps1 -s=experience run-code --filename=tests/<file>.js`. Output local trong `.tmp/experience-*.log`, screenshots .tmp/pw-output và .playwright-cli; không thuộc runtime.

| Bài | Số kiểm đạt |
|---|---:|
|ita_experience_browser (mới)|23|
|ita_phase10_browser|70|
|ita_phase03_browser|30|
|ita_phase05_browser|35|
|ita_phase07_browser|70|
|ita_phase08_browser|63|
|ita_phase09_browser|42|
|ita_phase14_browser|22|
|ita_phase14_user_create_browser|28|
|ita_user_profile_browser|21|
|ita_user_filters_browser|12|
|ita_ui_tom_browser|22|
|ita_ui_tom_filters_browser|32|
|ita_ui_icons_browser|27|
|ita_ui_swiper_browser|37|
|ita_motion_login_focus_browser|18|
|ita_phase12_motion_browser|21|
|ita_ui_scroll_browser|9|
|ita_asset_feedback_browser|3|

Các bài cũ không sửa selector hoặc nới assertion. Bài mới kiểm chuyển màn/ripple, chỉ opacity/transform, thời lượng hữu hạn, backdropclick thật390, hủy toàn bộ animation/decorative nodes khi off, reduced-motion và bounds/control44px ở1366/768/390 trong2theme. Không đồng nhất fake-API/RAM với auth hoặc persistenceDBthật.

Smarty PHP8.3.36: login14render/escapechecks và layout đạt. Lượt chạy dưới sandboxaccount không ghi được tempLaragonPC-only, không có kết quảPASS; chạy lại đúngPCnhưApacheconsoleđạt. JS node--check và diff--check đạt. Assetcontract51 và validatorZIP74synthetic đạt; chưa dùng các kiểm này làm bằng chứngZIPUI mới trước khi tạo.

Đã kiểm theo nhóm: desktop/tablet/mobile và Command/Focus, mở xem ảnh dashboard, login, permissioneditor, dropdown; sửa cùngbatch Focus specificity và chartlabel. Xác nhận cuối: không tràn ngang, KPIradius0/transparentdashboardroot ở cả2theme. Bảng phụ rộng có vùng cuộn riêng, không làm trang tràn ngang. Không thêm vòng polish sau review cuối.

## Lỗi đã tìm và sửa trong kiểm

- FocusCSS cũ ghi đè min-height44→42 và KPIradius/rootbackground: tăng đúngspecificity trong lớp mới, không thay cờ theme.
- Corecũ tạo animationtoggle160ms sau khi tắt motion: chuyển sang sharedanimate chỉ khi enabled; testcancel toàn cục đạt.
- Review tìm ripple có thể đè backdropfixed: loại backdrop và dùng :where cho position, testclick thậtgiữfixedđạt.
- Bài mới banđầu chạy18767 bị aside local-review-bar sticky chặn click; loghit-test chứng minh toolbarQA. Chuyển sang18768 (cùngSmarty/source, không toolbar), giữclick thật vàassertions, không forceclick hoặc sửa sản phẩm để né.
- Viền Commandđo được2.88:1: tăng tokenoutline, đo lạiđạt3.86:1vớibg/3.47:1vớisurface.

## Impeccable và tương phản

Đã đọc skill4.5.2 gốc, chạy context mộtlần targetlayout với temp/cachehome trênD. Thiếu PRODUCT.md/DESIGN.md, dùng brief/tokens/source và lựa chọn giữ nhận diện củauser; không mở workflow thay nhận diện hoặc tự bật hook. Đã đọc bolder/animate/operate/craft-floor, manualdetect mộtlần sau implementation.

Detector exit1 có8findings:5warningInter,2warninggray-on-color trên tokentext hiện có,1advisoryborder+shadow tổng hợp. Không gọi detectorPASS. GiữInter theo nhận diện/stack sẵn có; text là xanhtrắng đã đo tương phản; border/shadowở các loại surface khác nhau (dialogborder0, panelborder) không tự thayfont/palette vì detector. Đã kiểm token14cặp: text4.5:1vàcontrol3:1 đạt; chữ phụ thấpnhất5.14:1, viền thấpnhất3.4:1 ởFocus. Đây là đo token cụ thể, không tuyên bố auditWCAGtoànsite.

## Bàn giao và giới hạn

Chỉ gửi các file runtime mới/sửa, không thư viện, config, SQL, docs hoặc cache. User backup đúngfile, upload giữ đường dẫn, Ctrl+F5. Màn hình cần giữ các tệp trong cùng bản vì template tham chiếu CSS/adapter mới. Host/DB do user kiểm, không tự đăng nhập/đọc dữ liệu host; không coi kiểm fixture là nghiệm thu toàn chức năng.

Gói đã tạo vàđọclại: artifacts/ita-phase14/infracore-ui-upgrade-98787c3-7files.zip,17.413bytes,source98787c3563d377e09cd4685dcb624d196385cf27. SHA256129da147d2329912e97c3fac39f37086d1bca087ba4f291b9eaa5dc3bbf59b3a. Chỉ7runtimepathsđúngGitdiffso bd4272b, khôngmetadatatrongZIP; kiểmCRC/size/hash/duplicatevàthamchiếuhaiassetmớiđạt. Manifestlàsidecarriêng,khôngupload. Đây làPATCHtrênPhase14đãcódependency,khôngcộngdồn/bộcài.
