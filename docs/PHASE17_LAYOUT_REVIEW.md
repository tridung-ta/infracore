# Rà soát bố cục Command/Focus — 06/11/2026

Đầu vào `317b761`. FE-only, giữ các working changes có sẵn. Không đổi PHP, SQL, route, quyền, payload hoặc logic nghiệp vụ. Không DB/host/deploy.

## Phạm vi và hướng chỉnh

Chế độ Operate: tiêu đề trang → mốc số liệu/làm mới → bộ lọc → nội dung. Giữ khung kính/cyan và background motion đã chốt. Dùng gutter24px desktop/16px mobile cho form trực tiếp chạm viền panel; không cộng thêm gutter vào body đã padding. Bảng rộng cuộn riêng, giữ DOM/focus order. Không dựng lại giao diện hoặc bỏ thông tin dữ liệu.

Rà14màn: overview, assets, imports, assignments, licenses, tickets, lifecycle, forecast, users, audit, alerts, reports, network, inventory. Hai mode ×1366/768/390px =84 trạng thái mỗi lượt.

## Lỗi tái hiện và sửa

| Vấn đề | Bằng chứng trước sửa | Sửa |
|---|---|---|
| Viền KPI mất/mảnh cạnh | Desktop cạnh1px, mobile cạnh0px/1px thay2px. Rule nth-child và media `!important` trong ita-redesign-dashboard.css thắng từng cạnh | Bỏ divider của bố cục KPI ghép cũ, để frame thẻ độc lập thắng đầy đủ |
| Dashboard lặp tiêu đề và đầu trang quá dài | h1/h2 cùng Tổng quan hạ tầng. KPI desktop y649px trong fixture | Giữ h1; h2 chỉ visually hidden ở overview, giữ accessibility tree. Thu gọn main/page-heading/toolbar/status. KPI desktop còn y568px, giảm khoảng81px trong cùng fixture |
| Khung lọc dính viền panel | Assets/audit/users/license form margin-inline0, cạnh form trùng/gần cạnh panel | Inset đúng các form sát panel, gutter24/16; giữ form trong padded body nguyên trạng |
| Nút bảng mobile bị cắt | Licenses: nút Mở hồ sơ x554–642px trên viewport390; network: Sửa/Ngừng liên kết x485–607px. `.table-scroll` có scrollWidth620/650px nhưng overflow-x:visible, panel cha overflow:hidden | `.table-scroll` overflow-x:auto, max-width100%, min-width0. Giữ bảng và nút, không giấu cột hoặc tràn toàn trang |

Các sửa shared ở `ita-layout-refine.css`, nạp cuối shell. Không thay bảng cũ thành card hoặc đổi nội dung factual. Heading cho phép wrap để action không đẩy bố cục; không đổi thứ tự DOM.

## Kiểm chứng thật

1. `.tools/pw-ui.ps1 -s=layoutqa run-code --filename=.tmp/layout-audit.js`:84 trạng thái trước và84 sau sửa, đo document width và control bounds. Cho phép control ngoài vùng nhìn chỉ khi có ancestor cuộn ngang được đo nằm trong viewport. Trước:4trạng thái báo nút bị cắt (licenses/network390 ở2mode), không document overflow. Sau:failed=[], không pageerror. Đủ4cạnh2px ở4KPI ×6mode/viewport. Log `.tmp/layout-audit/pre-result.log`, `post-result.log`; ảnh thư mục pre/post.
2. `tests/ita_layout_refine_browser.js`:74 kiểm đạt. Hai mode ×3width: viềnKPI, filter inset, nhãn chọn dài/ellipsis, nút license mở hồ sơ, nút network mở editor, vùng cuộn, dialog dài vừa màn hình, focus nằm trong dialog/Escape trả false và trả focus về trigger. Thêm683×450 CSS viewport đại diện không gian desktop200%zoom; đây không phải browser zoom thật.
3. Hồi quy qua cùng Playwright CLI: `ita_redesign_assets_browser.js`30 đạt; `ita_redesign_user_create_browser.js`28 đạt; `ita_focus_filter_select_browser.js`25 đạt. Bao gồm payload/version/CSRF, validation/error/uncertain state, menu/pointer/keyboard/reset/fallback. Lượt tài sản này đạt ngay; không dùng nó để đóng lỗi gián đoạn ghi trong UI_RETEST_20261106.md.
4. `php83 .tmp/render-ui.php`:Smarty layout/login render đạt, không DB. `node --check tests/ita_layout_refine_browser.js` đạt. `git diff --check` tập thay đổi đạt.
5. Hai lượt review độc lập read-only layout/source và mechanical scan xác nhận findings trước sửa; sau batch không thấy blocker. `impeccable.cmd detect --json --scope layout` haiCSS thay đổi trả[]. Đã xem ảnh trước/sau desktop/mobile; không coi detector sạch là chứng minh toàn bộ UX.

Lượt quét đầu chờ Promise animation không trả sau6màn, đã dừng browser QA và chạy lại với chờ450ms hữu hạn, screenshot `animations:disabled`/timeout5s. Chỉ ảnh QA tạm dừng motion, không đổi motion sản phẩm. Chưa kết luận root cause lượt chờ đó. Test focus dialog lần đầu nhắm nút menu bị ẩn ở tablet; đã chọn input tìm kiếm hiển thị ở mọi breakpoint, không đổi sản phẩm hoặc nới focus assertion.

## Giới hạn và URL

`http://127.0.0.1:18767/` là preview RAM/mock loopback. Thanh LOCAL MOCK là công cụ QA ngoài sản phẩm; có thể che một phần sidebar phía trên ảnh, không coi đó là lỗi runtime sản phẩm. Không credential thật, không PHP/DB integration hoặc full session role E2E. Không kiểm mọi trạng thái dữ liệu/extreme của từng chức năng; ghi nhận các bộ kiểm đại diện đã chạy ở trên. Chưa UAT host, camera/in tem, export PDF/Excel thực trong lượt này hoặc kiểm công nghệ hỗ trợ bằng screen reader thật. Không PHP thay đổi nên không chạy lại toàn bộ backend suite.
