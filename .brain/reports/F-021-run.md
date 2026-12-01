# Run report — F-021 Làm lại giao diện: khung chung, sidebar 7 mục, trang quản lý, chuyển động
Spec: ../features/F-021-lam-lai-giao-dien-khung-chung.md
Mode: auto
Started: 2026-11-27 23:27   Finished: 2026-11-28 00:21
Base: 793ad2f   Dirty at start: none
Result: PASS

## Summary
Giao diện quản trị dựng lại trên bộ `bns-*` (`ui.css`): sidebar phẳng 6 mục (mục thứ 7 "Cấu hình PO" thuộc F-020), 3 nhóm tab, bảng → danh sách và hộp thoại → sheet đáy dưới 640px, bo góc 2px, khung chờ thay lớp phủ, chuyển trang bằng View Transitions. API, route và `app/` không đổi.
12 bước, 0 leo thang khi chạy; verifier R1 FAIL 9 điểm (lớp confirm dưới hộp thoại, chữ lệch AC, thiếu nút Xóa trong sheet…) → implementer-high sửa, R2 PASS.
Cổng: run.php 97/0/6 (DB test 103/0/0), cs-fixer 0, smoke anon 122 khớp (baseline chụp lại vì body CSS đổi).
Chưa kiểm được: Firefox, Apache thật có đăng nhập, baseline-auth — người dùng kiểm tay.
<!-- Orchestrator viết khi kết thúc: 3–5 dòng cho người đọc lướt -->

## Steps
<!-- Status: PENDING · RUNNING → kết thúc là DONE · SKIPPED · FAILED · PLAN_ISSUE (leo thang ghi ở bảng Escalations)
     ví dụ: | S1 | Acceptance tests | tester (sonnet) | DONE | 2 | 5 test fail đúng như mong đợi | | -->
| Step | Title | Agent (model) | Status | Files changed | Check | Note |
|---|---|---|---|---|---|---|
| S1 | Test cấu trúc (test) | tester (sonnet) | DONE | 2 | `php tests/php/run.php ui_structure` → 0 pass, 9 fail đúng như mong đợi; css_structure ac5 fail vì thiếu dòng import ui.css | |
| S2 | Bộ thành phần ui.css + chuyển động | orchestrator | DONE | 3 (+dist) | build OK; dist có đúng 1 `@view-transition`; trang thử 1440/390 khớp "Ql Line Desktop/Mobile", "Ql Sua Line Mobile"; test 90 pass, 7 fail (đều của S3–S9) | đổi tên: bns-button, bns-form-field |
| S3 | Sidebar 7 mục + thanh tab nhóm | implementer (sonnet) | DONE | 6 | ui_structure ac1×2, ac2 PASS; `rg "bns-group|data-bns-group"` = 0; soát trình duyệt dồn vào S10 | |
| S4 | switchTab: nhóm, vạch chân, khung chờ | implementer (sonnet) | DONE | 3 | ui_structure ac7 PASS; admin.js 269 dòng; soát trình duyệt dồn vào S10 | |
| S5 | Nhóm Người dùng: LINE, Gán LINE, Quyền | implementer (sonnet) | DONE | 8 | `rg` class cũ + rounded lớn trên 8 file = 0; `php tests/php/run.php` 94 pass, 3 fail (file bước khác); thử tay dồn vào S10 | |
| S6 | Nhóm Danh mục: Mã hàng, Công đoạn, Routing | implementer (sonnet) | DONE | 11 | `rg` class cũ + rounded lớn trên 11 file = 0; `php tests/php/run.php` 95 pass, 2 fail (ac6: components/*, admin.css — S9); thử tay dồn vào S10 | |
| S7 | Mốc giờ (bộ mốc giờ + màn cũ) | implementer (sonnet) | DONE | 11 | `rg` class cũ + rounded lớn trên 11 file = 0; `php tests/php/run.php` 94 pass, 3 fail (file bước khác); thử tay dồn vào S10 | |
| S8 | Nhóm Nhập hàng loạt | implementer (sonnet) | DONE | 9 | `rg` class cũ + rounded lớn trên file của bước = 0; import-history.js 128 dòng; `php tests/php/run.php` 94 pass, 3 fail (file bước khác); thử tay dồn vào S10 | |
| S9 | Bo góc và nút các trang còn lại | implementer (sonnet) | DONE | 8 | `php tests/php/run.php` → 97 pass, 0 fail, 6 skip; soát bố cục dồn vào S10 | |
| S10 | Build, soát, chụp so mockup | orchestrator | DONE | style.css, ui.css, admin-tabs.php, tabs-nav.js, modal-{ma-hang,cong-doan,routing}.php, dist/app.css, tests/smoke/baseline-anon.json | run.php 97/0/6 (DB 103/0/0); cs-fixer 0; php -l sạch; smoke anon 122 khớp sau --update; 12 hash × 1440/390 không tràn ngang, 0 lỗi console | Firefox + Apache thật: kiểm tay |
| S11 | (doc) Tài liệu | doc-writer (sonnet) | DONE | CLAUDE.md, AGENTS.md, .claude/rules/tailwind-js.md, views/huong-dan.php | rg "13" import claim hết trong 4 file; run.php 97 pass, 0 fail, 6 skip (103 test) | doc-writer |
| S12 | Update brain | orchestrator | DONE | .brain/* | REGISTRY DONE, SYSTEM, D-016..019, KNOWLEDGE +6, BACKLOG +16 | |

## Step log
<!-- Thêm một khối ngay khi xong mỗi bước. Đây là nhật ký để xem lại và để chạy tiếp khi bị ngắt.
### S1 — <HH:mm> — tester (sonnet) — DONE
- Files: path/a.test.ts
- Check: `<cmd>` → 5 failing as expected
- Notes: PLAN_ISSUE, sửa đổi kế hoạch, quyết định của orchestrator (nếu có)
-->
### S1 — 23:28 — tester (sonnet) — DONE
- Files: tests/php/ui_structure_test.php (mới, 9 test), tests/php/css_structure_test.php (ac5: 14 dòng import, thêm ui.css sau admin.css)
- Check: `php tests/php/run.php ui_structure` → 0 pass, 9 fail (chưa có code); `css_structure` → 4 pass, 1 fail (ac5, thiếu import ui.css)
- git hash-object: ui_structure_test.php bb6dca664c050cbb31a8ca7de3eea6cdbe4a7136 · css_structure_test.php 7901e186687382c4b22444f55ae56e097b2dcacb
- UNTESTABLE (kiểm tay / verifier): AC9 `git diff --stat config/routes.php app/`; AC3, AC5, phần chuyển động AC7, hiệu ứng AC8, "bỏ cột ID" của AC4.
- Notes: test AC1 đòi `navbar.php` có chuỗi literal `#/ma-hang`, `#/lines`, `#/import` theo thứ tự và không hash tab nào khác. AC4/AC6 quét cả `tab-po-subart.php`, `po-subart.js` → Amended S6: đổi class cũ ở hai file này sang `bns-*` (giữ bố cục).
### S2 — 23:32 — orchestrator — DONE
- Files: public/assets/css/ui.css (mới), public/assets/tailwind/src/app.css (+@import ui.css sau admin.css), public/assets/tailwind/dist/app.css (build, 83304 byte)
- Check: `build()` OK; dist: 1 `@view-transition`, 2 `@starting-style`; `php tests/php/run.php` → 90 pass, 7 fail (ui_structure ac1×2, ac2, ac4, ac6×2, ac7 — thuộc S3–S9), css_structure ac5 + ui ac8×2 PASS. Trang thử ngoài repo (scratchpad f021/ui) chụp 1440 và 390: danh sách, sheet đáy, dialog giữa màn khớp mockup.
- Amended: tên thành phần (tránh trùng `.bns-btn`, `.bns-field`, `.bns-dot`, `.bns-label` của màn nhập):
  - Nút: `bns-button` + `is-primary | is-ghost | is-danger | is-icon | is-block`
  - Form: `bns-form-field` > `bns-form-label` + `bns-input` / `bns-select` (+ `is-invalid`), `bns-form-hint`, `bns-form-error`; `bns-search` (svg + `bns-input`); `bns-check`, `bns-switch` (đặt trên `<input type=checkbox>`)
  - Trạng thái: `bns-status` + `is-on | is-off | is-warn | is-error`
  - Thanh công cụ: `bns-toolbar` > `bns-toolbar-sub` + ô tìm + nút (nút `is-primary` trong toolbar ẩn < 640px, thay bằng `bns-bottom-bar`)
  - Tab: `bns-tabs-wrap` > `bns-tabs` (role=tablist; vạch chân `::after` theo `--tab-x`, `--tab-w`) > `bns-tab` (`aria-selected`)
  - Bảng: `bns-table-wrap` > `table.bns-table` (ô: `is-title`, `is-sub`, `is-side`, `is-actions`, `is-center`, `is-num`, `is-muted`, `is-empty`, `is-hide-sm`, `data-label`; dòng `is-selected`) + `bns-table-foot`
  - Khung chờ: `bns-skeleton-row` > 3 × `bns-skeleton`
  - Hộp thoại: `bns-dialog` (lớp phủ, ẩn/hiện bằng `hidden`) > `bns-dialog-panel` (+ `is-wide`, `is-full`) > `bns-dialog-head` (`bns-dialog-title`) / `bns-dialog-body` (`bns-dialog-row`) / `bns-dialog-foot`
  - `bns-bottom-bar` (chỉ hiện < 640px)
- Notes: `view-transition-name` của `.bns-sidebar`, `.bns-appbar` đặt trong ui.css (không sửa layout.css ở bước này); bo góc 6px còn lại trong layout.css/admin.css để S3/S9 xử lý (test ac6 đang fail vì thế). Đóng hộp thoại không có chuyển động (ẩn bằng `display:none`), chỉ mở mới có.
### S3 + S4 — 23:34 — implementer (sonnet) — DONE (một lượt)
- Files: views/partials/navbar.php, views/partials/admin-tabs.php (mới), views/admin.php, public/assets/css/layout.css, public/assets/css/style.css, public/assets/js/modules/nav.js, public/assets/js/modules/admin/tabs-nav.js (mới), public/assets/js/admin.js
- Check: `php tests/php/run.php` → 94 pass, 3 fail (ac4, ac6×2 — thuộc S5–S9); ac1×2, ac2, ac7, ac8×2 PASS; `php -l` 3 file PHP OK
- Notes: `moc-gio` có trong mảng nhóm nhưng không có tab (vào bằng URL) cho tới khi S7 thêm liên kết "màn cũ". Animation vào tab: `.admin-tab-content.is-entering` trong style.css, trong `@media (prefers-reduced-motion: no-preference)`. Chưa soát trình duyệt (vạch chân, khung chờ, ngăn kéo, thu gọn) → S10.
- LEARNED: `--bns-primary-light` khai ở entry.css :root, layout.css dùng được vì chung một bundle.
- NOTICED: `$bnsIcons` trong navbar.php còn biểu tượng không dùng (`chevron-down`).
### S5 — 23:36 — implementer (sonnet) — DONE
- Files: views/admin/{tab-lines,tab-user-lines,tab-permissions,modal-line,modal-user-line}.php, public/assets/js/modules/admin/{lines,user-lines,permissions}.js
- Check: `rg` class cũ / rounded lớn trên 8 file → 0; `php -l` OK; `php tests/php/run.php` → 94 pass, 3 fail (ac4, ac6×2 ở file của bước khác)
- Notes: thêm `#linesSearch`, `#userLinesSearch` (lọc phía trình duyệt), `#lineDeleteBtn` trong hộp thoại; `deleteLine` đóng `#lineModal` khi xóa xong; hàng có `data-fn="editLine"`. Lớp phủ giữ class `modal` cạnh `bns-dialog` vì `admin.js` đóng hộp thoại khi bấm vào phần tử có class `modal` → S10 kiểm rule `.modal` cũ không phá bố cục.
- NOTICED: `ICON_DELETE` lặp ở lines.js và user-lines.js (chưa có helper biểu tượng chung).
### S7 — 23:37 — implementer (sonnet) — DONE
- Files: views/admin/{tab-presets,tab-moc-gio,modal-preset,modal-preset-detail,modal-preset-moc-gio,modal-assign-lines,modal-copy-preset,modal-moc-gio}.php, public/assets/js/modules/admin/{presets,preset-lines,moc-gio}.js
- Check: `rg` class cũ / rounded lớn trên 11 file → 0; `php -l` OK; `php tests/php/run.php` → 94 pass, 3 fail (file bước khác)
- Notes: danh sách đã có `line_count`, `moc_gio_count` nên hiện ngay "N mốc", "N LINE"; sau đó gọi lần lượt `GET /moc-gio-sets/{id}` và `/{id}/lines` để điền giờ đầu–cuối và mã LINE (không đổi API). Gán/bỏ gán LINE xong vẽ lại bảng. Liên kết hai chiều presets ↔ màn cũ. Thêm `#addPresetBtnMobile`.
- NOTICED: thiếu kiểu nút chữ gọn trong hàng bảng ("Bỏ gán" đang dùng `bns-button is-ghost is-danger` cao 36px); `preset-lines.js` nhận callback vẽ lại qua tham số + hook cấp module, nên gộp một đường.
### S8 — 23:39 — implementer (sonnet) — DONE
- Files: views/admin/{tab-import,tab-bulk-create,tab-import-history,modal-import-history-detail}.php, public/assets/js/modules/admin/{import,import-preview,bulk-create,import-history}.js, + import-history-render.js (mới: phần render + formatDateTime/formatFileSize tách từ import-history.js 414 → 128 dòng)
- Check: `rg` class cũ / rounded lớn → 0; `node --check` 5 file JS OK; `php tests/php/run.php` → 94 pass, 3 fail (po-subart.js, components/*, admin.css — S6, S9)
- Notes: khối "Lần import gần đây" đọc `GET /import-history?page=1&page_size=4` (API có sẵn), lỗi thì ẩn khối; bỏ emoji và chữ in hoa ở preview/lịch sử. Ô tìm lịch sử chỉ lọc theo người import (API không lọc tên file) → placeholder "Tìm người import" (lệch mockup, có chủ đích).
- NOTICED: `import.js` `renderUploadUI` thoát sớm vì view không có `#importContainer` → nút "Hủy"/xóa file chỉ `resetState`, vùng thả file không hiện lại (lỗi có từ trước).
### S6 — 23:39 — implementer (sonnet) — DONE
- Files: views/admin/{tab-ma-hang,tab-cong-doan,tab-routing,tab-po-subart,modal-ma-hang,modal-cong-doan,modal-routing}.php, public/assets/js/modules/admin/{ma-hang,cong-doan,routing,po-subart}.js
- Check: `rg` class cũ / rounded lớn → 0; `php -l`, `node --check` OK; `php tests/php/run.php` → 95 pass, 2 fail (ac6 ở components/* và admin.css → S9); ac4 PASS
- Notes: Routing có cột trái danh sách mã hàng + ô tìm (action mới `selectRoutingMaHang`), `#routingMaHangSelect` vẫn là nguồn sự thật và hiện dưới 640px. Action mới cho nút đáy: `showMaHangModal`, `showCongDoanModal`, `showRoutingModal`. Không có tay nắm kéo-thả (routing.js không có đổi thứ tự) → BACKLOG.
- NOTICED (S10 xử lý): lớp phủ của 3 hộp thoại nhóm này không mang class `modal` (khác S5/S7) → bấm nền không đóng; nút Xóa chưa có trong sheet sửa của Mã hàng/Công đoạn (điện thoại vẫn xóa bằng biểu tượng trên hàng); ô mã công đoạn đậm trong khi mockup để mờ; chuỗi SVG sửa/xóa lặp ở 5 module.
- LEARNED: heredoc tới `python3` trong Bash bị treo (stub Windows Store) → dùng `node` với file script.
### S9 — 23:41 — implementer (sonnet) — DONE
- Files: public/assets/css/{admin,style,entry}.css, components/{confirm-modal,loading-overlay}.php, views/{bieu-do,nhap-nang-suat,huong-dan}.php
- Check: `php tests/php/run.php` → 97 pass, 0 fail, 6 skip (DB); `php -l` OK
- Notes: admin.css rỗng (mọi rule hết nơi dùng; giữ file vì dòng @import bị test khoá). style.css gỡ `.admin-panel`, `.panel-header`, `.admin-table`, `.btn-sm`; giữ `.status-badge` (history.js, report-list.js còn dùng). `views/nhap-nang-suat.php:52` giữ `rounded-lg` vì `history.js` tìm khối lọc bằng selector `.bg-white.p-4.rounded-lg.shadow-sm.mb-4`. confirm-modal giữ cấu trúc cũ, chỉ đổi bo góc.
- LEARNED: history.js tìm khối lọc bằng chuỗi class utility → đổi class là hỏng lọc.
- NOTICED: `rounded-md/lg/2xl` còn ở history.js (phân trang), network-monitor.js, toast.js (ngoài phạm vi AC6); baseline smoke có `/assets/css/admin.css`.
### S10 [opus] Build, soát, chụp so mockup — DONE
- Sửa trong bước: `.admin-content` padding 24px (mobile 16px 16px 84px); `.bns-bottom-bar` fixed đáy; `data-tab-also` để màn Mốc giờ cũ chọn đúng tab; thêm `modal` + `data-action="close-modal"` cho 3 hộp thoại S6.
- Cổng: `php tests/php/run.php` 97 pass 0 fail 6 skip; với `BNS_DB_CONFIG` DB test 103/0/0; cs-fixer 0 file; `php -l` sạch; `git diff --stat config/routes.php app/` rỗng (AC9); dist có đúng 1 `@view-transition`, không dính class từ `.brain/`.
- Smoke anon: 3 khác biệt có chủ đích (body `style.css`, `admin.css`, `dist/app.css`) → `php tools/smoke.php --update`, chạy lại khớp 122 URL.
- Trình duyệt (Chromium 158, phiên giả): 12 hash admin × 1440/390 đúng nhóm/tab/nav/tiêu đề, không tràn ngang, 0 lỗi console; hộp thoại, sheet đáy, ngăn kéo, sidebar thu gọn, reduced motion (0 animation) đạt; trang Nhập, Biểu đồ, Hướng dẫn hiển thị đúng sau khi đổi bo góc.
- View Transition giữa các trang: có hiệu ứng trên server đa luồng (3/3 lần, bản sao tĩnh của trang thật); trên `php -S` đơn luồng Chromium huỷ hiệu ứng ("ViewTransition opt-in disabled") khi trang nạp ≥ 3 script — do harness, không phải code.
- Chưa kiểm được: Firefox (công cụ chỉ có Chromium) và Apache thật có đăng nhập → kiểm tay.
- Có sẵn từ trước, không do F-021: `huong-dan.php` tràn ngang ở 390px (scrollWidth 697).
- Khác mockup: danh sách mobile là thẻ có viền + lề 16px (không tràn mép); dòng mobile giữ icon sửa thay chevron; Lịch sử import chỉ tìm theo người import; Routing không có tay kéo và không có số công đoạn trên danh sách mã hàng; sheet Mã hàng/Công đoạn không có nút Xóa (xóa ở dòng); đóng hộp thoại không có hiệu ứng; chưa có mục "Cấu hình PO" (F-020).
### S11 [sonnet] (doc) Tài liệu — DONE (doc-writer)
- CLAUDE.md, AGENTS.md, .claude/rules/tailwind-js.md: 14 dòng @import + ui.css, sidebar phẳng 6 mục, nhóm tab (admin-tabs.php, tabs-nav.js), bộ bns-*, bo góc 2px, chuyển động + View Transitions, ui_structure_test.
- views/huong-dan.php: 1 dòng chữ ("Vào Nhập hàng loạt, chọn tab Tạo báo cáo hàng loạt").
- NOTICED: docs/tailwind-offline-design.md:33 còn ghi "13 dòng @import"; huong-dan.php:175,186-188 dùng tên nhãn cũ.

## Verification
<!-- ví dụ: | 1 | test ✅ lint ❌ (2) | FAIL | 3 |   — ghi "skipped: small fix" ở cột Verifier nếu bỏ qua theo chính sách -->
| Round | Runner (haiku) | Verifier (opus) | Blockers |
|---|---|---|---|
| 1 | test ✅ 97/0/6 · cs-fixer ✅ · build ✅ · smoke ✅ (orchestrator chạy, đầu ra ngắn) | FAIL | 9 |
| 2 | test ✅ 97/0/6 · cs-fixer ✅ · build ✅ · smoke ✅ | PASS | 0 |

### Blockers & how they were fixed
- R1 [S2] ui.css .bns-dialog z-index 100 che confirm (z-60) và loading (z-100) → confirm z-[1100], loading z-[1200], toast z-[1300] — implementer-high
- R1 [S8] import-history.js mở tab lần đầu còn showLoading (AC7) → tham số silent ở đường init — implementer-high
- R1 [S5] tiêu đề cột Quyền lệch AC4 → "Xem lịch sử, Tạo báo cáo, Tạo cho mọi LINE, Import" — implementer-high
- R1 [S5/S7] 14 nút chỉ có biểu tượng thiếu title (AC4) → thêm title — implementer-high
- R1 [S5/S7] trạng thái "Tắt" → "Đã tắt" (lines.js, presets.js) — implementer-high
- R1 [S7] nhãn liên kết → "Mốc giờ theo LINE (cũ)" — implementer-high
- R1 [S2] sheet max-height 92% → 90% (AC5) — implementer-high
- R1 [S6/S7] thiếu nút Xóa trong sheet (AC5) → thêm #maHangDeleteBtn, #congDoanDeleteBtn, #routingDeleteBtn, #presetDeleteBtn theo mẫu #lineDeleteBtn — implementer-high; orchestrator ẩn nút xóa trên dòng ở mobile (max-sm:hidden) và đổi nút Hủy 3 hộp thoại sang is-ghost cho đồng nhất
- R1 [S7] presets.js ghi đè 6 dòng skeleton bằng 3 (AC7) → bỏ skeleton riêng — implementer-high
- R1 nits sửa kèm: loadModule dedupe promise đang nạp (admin.js), th is-center (tab-presets), ô tìm Quyền full-width mobile, padding mũi tên .bns-select mobile
<!-- - R1 [S2] path:line — vấn đề → sửa ở R2 bởi implementer-high -->

## Escalations
<!-- ví dụ: | S3 | chore → implementer | NEEDS_SONNET: check failed | -->
| Step | Ladder | Reason |
|---|---|---|
| Verify R1 | verifier → implementer-high | 9 blocker (S2, S5, S6, S7, S8) |

## Learned & noticed
- LEARNED (→ KNOWLEDGE): `.bns-dialog` mang `.modal`, lớp nổi trên cần z > 100; `history.js` chọn theo chuỗi class có `rounded-lg`; View Transition bị huỷ trên `php -S` đơn luồng; BOM trong admin_whitelist.php; build-css.bat không gọi được từ Git Bash; biến `--bns-*` phụ ở entry.css.
- NOTICED / NITS (→ BACKLOG): 16 mục nguồn F-021 (kiểm tay Apache/Firefox, baseline-auth, BOM, huong-dan tràn ngang 390px, dòng lỗi rỗng import-history, `.bns-skeleton-row` thừa, id thô trong data-args, 2 GET mỗi preset, `#import` alias, vạch chân không đo lại, icon thừa, nhãn cũ, docs 13→14, helper icon lặp, khác mockup chưa làm, subagent thiếu auggie-local).
- Đã đóng mục BACKLOG F-019: JS chết `.admin-tab` trong admin.js.
<!-- Gom từ dòng LEARNED / NOTICED / NITS của các agent. Đánh dấu mục nào đã chép sang KNOWLEDGE.md hoặc BACKLOG.md. -->

## Retro notes
- R1 B3/B5/B6 (chữ lệch AC) + B4 (thiếu title) — agent-prompt: prompt giao S5–S7 dựa vào outline mockup, không chép nguyên văn chuỗi trong AC3/AC4; implementer theo chữ của mockup/code cũ.
- R1 B1 (z-index confirm/loading dưới hộp thoại) — orchestrator S2 + S10: không mở trạng thái "confirm bên trong hộp thoại" khi soát trình duyệt (P-004: phải mở mọi trạng thái cần tương tác).
- R1 B8 (thiếu nút Xóa trong sheet) — orchestrator S10: ghi thành "khác mockup chấp nhận được" dù AC5 nêu rõ; khác biệt trái AC phải sửa, không được liệt kê cho qua.
- R1 B2/B9 (overlay lần mở đầu, 6 dòng skeleton) — spec-quality/test: test AC7 chỉ soi thân `switchTab`, không soi đường init của module.
- R1 B7 (92% vs 90%) — orchestrator S2: one-off.
- S10 tốn nhiều lượt dò View Transition trên `php -S` — project-knowledge (nay đã ghi KNOWLEDGE).
- Subagent không có auggie-local (lặp lại từ F-019) — one-off/ops, đã có trong BACKLOG.
<!-- /go ghi nhanh nguyên nhân dự đoán cho mỗi lần leo thang, blocker, PLAN_ISSUE; /retro dùng để rút bài học.
     ví dụ: - S3 escalation — tagging: bước có logic định dạng ngày, không nên gắn [haiku] -->

## Cost check
<!-- /go điền dòng Steps. Dòng Usage do BẠN điền nếu muốn so sánh: gõ /usage trước và sau khi chạy (model không tự chạy được /usage). -->
- Steps by agent: haiku 0 · sonnet 9 (tester 1, implementer 7, doc-writer 1) + implementer-high 1 vòng sửa · orchestrator 3 (S2, S10, S12) · verifier (opus) 2 vòng
- Usage (tuỳ chọn, bạn điền): before ...   after ...

## Contract changes
- + public/assets/css/ui.css (bộ bns-*, @view-transition, view-transition-name .bns-sidebar/.bns-appbar); src/app.css 14 @import
- + views/partials/admin-tabs.php ($adminTabGroups, page data adminTabGroups, data-tab-group/data-tab/data-tab-also)
- + modules/admin/tabs-nav.js (getTabGroup, showTabGroup, playTabEnter, showSkeleton, clearSkeleton)
- + modules/admin/import-history-render.js (ngoài mục Contracts của spec; tách theo điều khoản tách file của S8)
- + data-fn: selectRoutingMaHang, showMaHangModal, showCongDoanModal, showRoutingModal
- + id: linesSearch, userLinesSearch, lineDeleteBtn, maHangDeleteBtn, congDoanDeleteBtn, routingDeleteBtn, presetDeleteBtn, addPresetBtnMobile (và các id tóm tắt/chân bảng)
- ~ navbar.php: 3 mục quản trị phẳng (admin:danh-muc|nguoi-dung|hang-loat), bỏ bns-group; nav.js setActiveNav khoá nhóm
- ~ admin.js: switchTab không showLoading; loadModule dùng chung promise đang nạp
- ~ import-history.js: loadImportHistory(page = 1, silent = false)
- ~ z-index: .bns-dialog 100 < confirm 1100 < loading 1200 < toast 1300
- ~ style.css: bỏ .admin-panel/.panel-header/.admin-table/.btn-sm; admin.css rỗng; bo góc 2px
- ~ tests: + ui_structure_test.php, ~ css_structure_test.php (14 dòng), ~ tests/smoke/baseline-anon.json
- API / route / app/: không đổi
<!-- từ CONTRACT DIFF của verifier. ví dụ: - + GET /reports?from&to -->

## Brain updates
- REGISTRY: F-021 → DONE · SYSTEM: Shared FE components (+3 dòng, ~2), Architecture rules · DECISIONS: D-016..D-019 · KNOWLEDGE: +6 · BACKLOG: +16, đóng 1 · F-020 spec: sửa tham chiếu dòng (navbar → admin-tabs.php, admin.js, permissions.js)
<!-- ví dụ: - REGISTRY: F-012 → DONE · SYSTEM: APIs, Data · DECISIONS: D-004 · KNOWLEDGE: +1 · BACKLOG: +2 -->

## Open items
- Người dùng kiểm tay trên Apache thật: hiệu ứng chuyển trang (Chrome/Edge), Firefox, sheet 360px; chụp lại baseline-auth.json.
- BOM trong C:/xampp/config/admin_whitelist.php (ngoài repo).
- Thao tác ghi (lưu/xóa trong hộp thoại mới) chưa chạy bằng phiên thật.
