# Làm sạch code sau kiểm thử bàn giao — 13/11/2026

Phạm vi: sửa các regression FE đã tái hiện, bảo trì test theo contract hiện tại. Giữ thay đổi có sẵn, không xóa source cũ, không SQL/PHP/config/deploy hoặc dữ liệu thật. Skill Feature Development/Code Review được áp dụng; không rewrite lớn.

## F18.CLEAN01 — Khởi tạo mạng với Tom Select

Label lookup nhận cả for gốc và for của input Tom Select, có null guard; không throw trước activate. Khi catalog bộ phận thay đổi dùng ItaSelect.options để giữ instance/giá trị và đồng bộ menu. Không thay route/payload/version/quyền. Layout cachekey network cập nhật.

Verify: node --check đạt; tests/ita_redesign_network_live_browser.js qua Playwright cleanup13:35 đạt, cả3vai trò, scope/filter/paging/edit/delete/409/no-auto-retry/CSRF/version/lazy3D/recovery/responsive1366/768/390 và không JS error. Fixture SQL/API giả, chưa host/DB thật.

## F18.CLEAN02 — Cuộn riêng bảng tài sản
Bổ sung asset-table-wrap vào rule overflow-x:auto dùng cho wrapper, không clip toàn panel/filter. Browser ita_redesign_assets_browser68 đạt gồm1366/768/390, form payload, lịch sử/so sánh,Command/Focus và các trạng thái form và các tình huống lỗi. Không đổi nghiệp vụ/API; cachekey layoutrefine mới.

## F18.CLEAN03 — Tách cờ lỗi khỏi giữ thông báo
ItaUi.autoDismiss truyền data-error rõ ràng; admin truyền error và hold riêng, tránh coi success/pending là error. Giữ nguyên bản giới hạn inline-expire/permissionhint có sẵn của user, đã được kiểm lại; chỉ topbarẩn3giây, lỗi inline không bịẩn. Không thay request/API/quyền. Verify: userfilters12, contract10, topbar65, timer54 đạt; node syntax3JS đạt. Test timer giữ hai assertion permission/context có sẵn.

## F18.CLEAN04 — Bảo trì các bài kiểm tra cũ
Forecast/admin bounds đo cả wrapper ts-control, bỏ control opacity0/visibilityhidden thay vì bắt input nội bộ offscreen. Alert reminder kiểm canonical hidden tách khỏi railCSS; vẫn kiểmbell/count/session/noPOST và asset loadonce/versionedURL, không pin URL cache từ bản giao diện cũ. Browser42/14/18 đạt; không thay assertion quyền/CSRF/payload. ErrorHTTPfixture bổ sung class ItaAccessContext và error_log riêng, giữ temp guard có sẵn;56checks HTTP/Smarty đạt không DB. Không sửaSQLbackfill để ép testPhase14 PASS: chênh lệch18cặp permissionmởrộng cần rà scope riêng.

## F18.CLEAN05 — Chốt hồi quy và thông báo tài khoản
Bài accountnotice cũ mong success giữ quá4giây được cập nhật đúng yêu cầu3giây: vẫn kiểm đóng thủ công, history giữ tin, lỗi mạng không tựgửi lại và khóa thao tác khi chưa rõ kết quả. Followup13checks đạt; không sửa sản phẩm để thỏa kỳ vọngcũ.

Lượt hồi quy12suite:11đạt vòngđầu; accountnotice thấtbại do contract4s cũ, sau cập nhật13checks đạt. Gồm matrix98 (13màn×2theme×3width), usercreate/profile, accountfeedback, tickets/licenses/assignments, assetsfeedback/validation, Focusselect và menu351. Log gốc .tmp/cleanup-regression-20261113/results.json giữ FAIL banđầu; followup .tmp/cleanup13-accountnotice-followup.log. Các kiểmmục tiêu bổsung network35, assets68, userfilters12, feedbackcontract10, forecast42, adminaudit14, alerts18, topbar65, timer54 đều đạt. HTTPerror56, PDFtext/bounds, UIallowlist80 và libraries51 chạy lại đạt; node syntax các JS sửa đạt. Không cộng các assertion trùng thành tổng độc lập.

Review độc lập không blocker sau sửa; đã xem ảnh tài sản tablet và matrixhai theme. Runtime ITA liên quan không còn diff chưa commit; các tài liệuSQL/manual/UAT không liên quan cósẵn củauser được giữ nguyên. Không xóa mã chức năng cũ, không sửa PHP nghiệp vụ/DB/config/production. Chưa tạo gói upload mới.

Còn mở: HTTPS host sai tên miền (kết quả13Nov); backfillPhase14 thiếu18cặp key mởrộng so preset hiện tại, cần chốt phạm vi SQL/quyền riêng;5file PHPemail/legacy không tương thíchPHP8.3; UAT/EXPLAIN/transaction trênDBthật chưa làm. Đợt FEcleanup không tuyên bố nghiệmthu toàn dựán.
