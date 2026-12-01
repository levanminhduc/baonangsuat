# F-021 Làm lại giao diện: khung chung, sidebar 7 mục, trang quản lý, chuyển động
Status: DONE   <!-- người dùng duyệt 2026-11-27. DOC = chỉ giữ làm tài liệu, không chạy -->
Related: F-019 depends on (một nguồn token, một cách ẩn, không còn `style=`) · F-016 extends (bundle Tailwind v4, D-005) · F-018 extends (data-fn, CSP) · F-020 đi sau (S13–S16 của F-020 dựng trên khung này)
Complexity: hard   <!-- refactor giao diện lớn: 12 view tab, 12 modal, 13 module admin, navbar, CSS chung -->
Risk: normal
Session model: fable

## 1. Problem & goal
Sidebar quản trị có 4 nhóm đóng mở với 12 mục (`views/partials/navbar.php:68-93`), các trang quản lý dùng bảng và nút kiểu cũ (`.admin-panel`, `.admin-table`, `.btn`, `.status-badge`: `views/admin/tab-lines.php`, `modules/admin/lines.js:26-38`), đổi tab là bật/tắt `display` (`style.css:536-542`) kèm lớp phủ loading toàn màn (`admin.js:201`), chuyển giữa ba trang PHP thì nháy trắng, trên điện thoại bảng tràn ngang và modal không hợp ngón tay.
"Xong": giao diện khớp 13 artboard tiền tố "Ql" trong file Wonder (mục Mockup): sidebar 7 mục phẳng, trang quản lý là tab trong 3 mục, bảng kẻ dòng, bo góc 2px, form trên điện thoại là sheet trượt từ dưới, đổi tab và chuyển trang có chuyển động, không đổi URL và không đổi API.

## 2. Scope
- In:
  - Sidebar: 3 mục chính (Nhập năng suất, Lịch sử, Biểu đồ), vạch ngăn, rồi Danh mục, Người dùng, Nhập hàng loạt (admin). Mục "Cấu hình PO" do F-020 S13 thêm vào đúng vị trí giữa vạch ngăn và Danh mục. Bỏ nhóm đóng mở.
  - Thanh tab trong `admin.php`: Danh mục = Mã hàng, Công đoạn, Routing, Mốc giờ · Người dùng = LINE, Gán LINE, Quyền · Nhập hàng loạt = Import Excel, Tạo báo cáo hàng loạt, Lịch sử import.
  - Bộ thành phần chung tiền tố `bns-`: nút, ô nhập, ô chọn, ô tìm, bảng, trạng thái chấm màu, công tắc, ô tick, thanh tab, thanh công cụ, hộp thoại (≥ 640px) / sheet đáy (< 640px), khung chờ.
  - Dựng lại 11 tab quản trị (không gồm `po-subart`, F-020 gỡ) và 12 modal quản trị theo bộ thành phần trên; bỏ cột ID; Sửa/Xóa thành biểu tượng có `aria-label`.
  - Điện thoại (< 640px): bảng thành danh sách hàng, chạm hàng mở sheet sửa, nút thêm cố định ở đáy, vùng chạm ≥ 44px, ô nhập cỡ chữ 16px.
  - Chuyển động: đổi tab mờ dần + trượt ~150ms, vạch chân tab trượt, khung chờ thay lớp phủ loading; chuyển trang dùng View Transitions; tất cả tắt khi `prefers-reduced-motion: reduce`.
  - Bo góc 2px cho mọi trang qua các class dùng chung (`.btn`, `.modal-content`, ô nhập, `.bns-nav-link`); giữ tròn cho công tắc, chấm trạng thái, avatar thì vuông 2px; sheet điện thoại bo 12px hai góc trên.
- Out (cố ý không làm):
  - Màn nhập năng suất, modal tạo phiếu, hàng chờ, trang cấu hình PO: thuộc F-020 (artboard "Man Nhap … V2", "Modal …", "Trang Cau Hinh Po"…). F-021 chỉ đổi khung bao quanh và bo góc của chúng.
  - Bố cục trang Biểu đồ, Lịch sử, Hướng dẫn, chọn LINE, no-line: chỉ nhận khung mới và bo góc, không xếp lại nội dung.
  - Ô PO ở trang Tạo báo cáo hàng loạt và cột "Cấu hình PO" ở trang Quyền (có trong mockup): F-020 S12, S8 thêm.
  - Giao diện riêng iOS / Android (đã chốt "native mức nhẹ": một bộ style, chỉ đổi theo bề rộng màn hình).
  - Gộp ba trang PHP thành SPA; đổi URL, hash route, API, shape JSON; thêm `@layer` (D-005); đổi font.
  - Gỡ màn "Mốc giờ theo LINE" cũ (`tab-moc-gio.php`, `modules/admin/moc-gio.js`, `/api/admin/moc-gio`): vẫn giữ, xem AC3.

## 3. Acceptance criteria
- AC1 Sidebar 7 mục, không nhóm đóng mở.
  - Admin thấy đúng thứ tự: Nhập năng suất, Lịch sử, Biểu đồ, vạch ngăn, Danh mục, Người dùng, Nhập hàng loạt (thêm Cấu hình PO sau khi F-020 S13 chạy). Người không phải admin thấy như hiện nay (các mục chính theo `Auth::canViewHistory()`, `Auth::hasLine()`, navbar.php mảng `$mainLinks`).
  - `rg -n "bns-group|data-bns-group" views public/assets/js public/assets/css` = 0.
  - Mục đang xem có vạch trái 2px màu primary + nền primary nhạt (`aria-current="page"`); ba mục quản trị sáng theo nhóm chứa tab đang mở.
  - Thu gọn sidebar về dải biểu tượng (`html[data-bns-collapsed]`, `nav-early.js`) và ngăn kéo trên điện thoại vẫn chạy.
- AC2 Tab trong trang quản trị, URL giữ nguyên.
  - Mọi hash cũ vẫn mở đúng màn: `admin.php#/lines, /user-lines, /permissions, /ma-hang, /cong-doan, /routing, /presets, /moc-gio, /bulk-create, /import, /import-history` và dạng cũ không gạch chéo (`legacyAliases`, `admin.js:169-181`).
  - Mục sidebar trỏ tab đầu của nhóm: Danh mục → `#/ma-hang`, Người dùng → `#/lines`, Nhập hàng loạt → `#/import`. Route mặc định vẫn `/lines` (`admin.js:185`).
  - Thanh tab là các thẻ `<a href="admin.php#/...">` trong `role="tablist"`, tab đang mở có `aria-selected="true"`; tiêu đề thanh trên là tên nhóm.
- AC3 Mốc giờ: một tab.
  - Tab "Mốc giờ" mở danh sách bộ mốc giờ (`#/presets`), có cột "Các mốc" (số mốc, giờ đầu đến giờ cuối) và "LINE áp dụng"; bỏ nút "Chi tiết" khỏi hàng, chạm tên bộ mở chi tiết (`viewPresetDetail`, presets.js:37).
  - Màn "Mốc giờ theo LINE" cũ không còn mục riêng; vào được bằng liên kết "Mốc giờ theo LINE (cũ)" ở thanh công cụ tab Mốc giờ (`#/moc-gio`), chức năng không đổi (chọn ca, chọn LINE, copy mặc định, thêm/sửa/xóa — `tab-moc-gio.php`).
- AC4 Bảng và nút theo mockup.
  - Không còn cột ID ở LINE, Mã hàng, Công đoạn, Mốc giờ (`tab-lines.php`, `tab-ma-hang.php`, `tab-cong-doan.php`, `tab-presets.php` và các hàm render tương ứng).
  - Trạng thái là chấm màu + chữ ("Đang dùng" / "Đã tắt"); cột có/không ("Thành phẩm", "Mặc định", "Tính lũy kế", "Bắt buộc") là dấu tick hoặc gạch.
  - `rg -n "status-badge|admin-table|admin-panel|panel-header|btn-sm|btn-info" views/admin public/assets/js/modules/admin public/assets/js/admin.js` = 0.
  - Nút chỉ có biểu tượng đều có `aria-label` và `title`; xóa vẫn hỏi lại qua `showConfirmModal`.
  - Trang Quyền dùng công tắc `bns-switch`, bật tắt lưu ngay như hiện nay (`data-change-fn`, admin.js:256-259); tiêu đề cột rút gọn: Xem lịch sử, Tạo báo cáo, Tạo cho mọi LINE, Import.
  - Import Excel: vùng thả file bên trái, 4 lần import gần nhất bên phải (đọc `GET /api/import-history`, lỗi tải thì ẩn khối, không chặn import).
- AC5 Điện thoại (< 640px).
  - Mỗi bảng quản trị hiện thành danh sách hàng cao ≥ 56px (mã đậm, tên bên dưới, trạng thái bên phải), không cuộn ngang ở bề rộng 360px.
  - Chạm hàng mở form sửa; form là sheet dính đáy, cao tối đa 90% màn hình, cuộn bên trong; nút chính rộng hết sheet cao 46px; nút Xóa nằm trong sheet.
  - Nút thêm cố định ở đáy màn hình, chừa `env(safe-area-inset-bottom)`.
  - Ô nhập trong sheet cỡ chữ 16px (iOS không tự phóng to).
- AC6 Bo góc.
  - `rg -n "rounded-(md|lg|xl|2xl|3xl)" views/admin views/partials components public/assets/js/admin.js public/assets/js/modules/admin` = 0.
  - `layout.css`, `admin.css`, `ui.css`: `border-radius` chỉ nhận `2px`, `12px 12px 0 0` (sheet), `50%` / `999px` (chấm, công tắc).
- AC7 Đổi tab có chuyển động, không lớp phủ.
  - `switchTab` không gọi `showLoading()`; lần đầu mở tab, vùng bảng hiện 6 hàng khung chờ cho đến khi dữ liệu về.
  - Nội dung tab mới mờ vào + trượt 4px trong 150ms; vạch chân tab trượt tới tab mới trong 200ms.
  - Với `prefers-reduced-motion: reduce`: không trượt, không mờ, đổi tức thì.
- AC8 Chuyển trang có View Transitions.
  - `dist/app.css` chứa đúng một `@view-transition` với `navigation: auto`, nằm trong `@media (prefers-reduced-motion: no-preference)`.
  - Sidebar và thanh trên có `view-transition-name` riêng nên đứng yên khi chuyển Nhập ↔ Biểu đồ ↔ Quản trị trên Chrome ≥ 126 / Safari ≥ 18.2; trình duyệt khác chuyển trang như cũ, không lỗi console.
- AC9 Không đổi hợp đồng.
  - `git diff --stat config/routes.php app/` rỗng (không đụng PHP ngoài `views/`, `components/`).
  - `php tests/php/run.php` 0 fail; `php tools/smoke.php` (chưa đăng nhập) khớp baseline.
  - Không JS nào > 500 dòng; không `on*=`, không `window.*`, `fetch(` chỉ trong `modules/api.js` (`fe_structure_test.php`).

## 4. Contracts
- API: `=` toàn bộ (`/api/admin/*`, `/api/moc-gio-sets*`, `/api/import*`, `/api/user-permissions*`). Không thêm, không sửa.
- Data: không đụng.
- Trang / URL: `=` `admin.php` và 11 hash route.
- FE:
  - `+ public/assets/css/ui.css` (thành phần `bns-*`), `+` dòng `@import "../../css/ui.css"` trong `src/app.css` đặt ngay sau `admin.css` (trước preflight, không layer — D-005); `~` test khoá thứ tự import của F-019 S1.
  - `+ views/partials/admin-tabs.php` (thanh tab theo nhóm), `+ public/assets/js/modules/admin/tabs-nav.js` (nhóm ↔ tab, vạch chân, khung chờ).
  - `~ views/partials/navbar.php` (mảng `$adminGroups` → 3 mục; bỏ `bns-group`), `~ public/assets/css/layout.css` (owner F-016/F-018), `~ modules/nav.js` `setActiveNav(key, updateTitle)` giữ chữ ký, thêm khoá nhóm `admin:<nhóm>`.
  - `~ admin.js` `switchTab` (owner F-005/F-018): bỏ `showLoading`, gọi `tabs-nav`.
  - `~ views/admin.php`, `views/admin/tab-*.php` (11), `views/admin/modal-*.php` (12), `components/confirm-modal.php`, `modules/admin/*.js` (hàm render).
  - `~ style.css`, `admin.css`: bán kính của `.btn`, `.modal-content`, ô nhập; gỡ rule của class không còn dùng.
  - `= modules/utils.js` (`closeModal`, `showConfirmModal`, `confirmDialog`), `= modules/admin/actions.js` (`registerActions`), `= data-fn` / `data-change-fn`.
  - `~ dist/app.css` (build lại, commit).

## 5. Overlap check
| Việc liên quan | Chồng ở đâu | Quyết định |
|---|---|---|
| F-019 (DONE 793ad2f; Amended 2026-11-27: `.hidden` có `!important` nên "ẩn dưới 640px" viết `max-sm:hidden`, không `hidden sm:flex`; CSP `style-src 'self'` + `css_structure_test` cấm `style=` và `.style.display`, vị trí vạch chân tab đặt bằng `style.setProperty`; utility thua CSS tay thì thêm rule có tên — D-014, D-015) | Cùng `style.css`, `admin.css`, `layout.css`, `views/admin/*`, `modules/admin/*.js`; F-019 gom token và bỏ `style=` | F-019 phải DONE trước S2. F-021 dùng token `var(--color-*)` và `.hidden` của F-019, không khai màu mới ngoài `@theme` |
| F-019 AC "computed style trước/sau giống nhau" | F-021 cố ý đổi giao diện | Cổng computed-style của F-019 không áp cho F-021; thay bằng so ảnh chụp với mockup (mục 8) |
| F-020 (DRAFT) S13 gỡ tab `po-subart`, thêm link "Cấu hình PO" ở navbar.php:82 | Cùng `navbar.php`, `admin.js`, `views/admin.php` | F-021 chạy trước S13–S16 của F-020. F-021 để nguyên tab `po-subart` trong nhóm Danh mục (tab thứ 5, giữ giao diện cũ bọc trong khung mới) cho tới khi F-020 gỡ. F-020 S13–S16 dùng thành phần `bns-*` của `ui.css` |
| F-020 S12 (bulk-create có PO), S8 (quyền `cau_hinh_po`) | Mockup "Ql Tao Hang Loat", "Ql Quyen" đã vẽ sẵn ô PO và cột Cấu hình PO | F-021 không thêm hai thứ này; chừa chỗ trong lưới |
| `components/tabs.php` + `modules/tabs.js` (F-016/F-018) | Cũng là "tab" | Không dùng lại: đó là tab bật/tắt nội dung tại chỗ bằng nút, còn tab quản trị là liên kết hash do `Router` điều khiển. Giữ nguyên component cũ cho nơi đang dùng |
| D-005 (Active) | Thêm file CSS vào bundle | Tuân thủ: `ui.css` không layer, đứng trong khối CSS tay trước preflight; selector tiền tố `bns-` nên không đụng tên cũ (KNOWLEDGE [css] dòng 42) |
| D-007, D-010 (Active) | Hàng bảng chạm được, nút biểu tượng | Tuân thủ: `data-fn` + `registerActions`, không `on*=` |
| KNOWLEDGE [css] dòng 50 | Tailwind dò class cả `.brain/*.md` | Spec này không viết class dạng tuỳ biến trong ngoặc vuông; build xong soát `git diff dist/app.css` |
| BACKLOG "bulk-create thiếu trong legacyAliases" (đã có trong admin.js:178 theo bản hiện tại), "admin.js import api không dùng" | Cùng `admin.js` | Gộp nit "import api không dùng" vào S5; dòng legacyAliases kiểm lại rồi đóng |

## 6. Decisions
- (durable) Sidebar tối đa 7–8 mục phẳng; màn quản trị gom thành 3 nhóm, mỗi nhóm một thanh tab trong trang. Bác bỏ: 13 mục phẳng (người dùng thấy quá nhiều), nhóm đóng mở (thêm một lần bấm, trạng thái mở/đóng khó nhớ).
- (durable) "Native mức nhẹ": một bộ style, khác biệt theo bề rộng màn hình (sheet đáy, nút đáy, vùng chạm 44px). Bác bỏ: hai bộ style iOS / Android (gấp đôi CSS và kiểm thử, người dùng chủ yếu một loại máy).
- (durable) Thành phần giao diện mới mang tiền tố `bns-` trong `ui.css`; class cũ (`.btn`, `.modal`…) chỉ còn ở trang chưa dựng lại. Bác bỏ: sửa đè class cũ (đổi luôn màn nhập và biểu đồ ngoài ý muốn), viết toàn utility trong view (HTML sinh từ JS lặp chuỗi class dài, khó đổi đồng loạt).
- (durable) Chuyển trang bằng `@view-transition { navigation: auto }`, giữ ba trang PHP. Bác bỏ: SPA một trang (viết lại router và cách nạp script của ba trang). Nguồn: MDN `@view-transition`; webkit.org/blog/16967 (Chrome/Edge 126, Safari 18.2; Firefox chưa có bản ổn định; chỉ cùng origin; cả hai trang phải khai).
- Giữ màn "Mốc giờ theo LINE" cũ sau một liên kết thay vì gỡ: chưa kiểm được còn ai dùng dữ liệu `moc_gio` theo LINE; gỡ là việc riêng.
- Khung chờ thay lớp phủ loading khi đổi tab: lớp phủ che cả thanh tab nên chặn luôn thao tác đổi ý.
- Hộp thoại và sheet dùng chung một markup, khác nhau bằng media query. Bác bỏ: hai markup (trùng form, trùng id).

## 7. Plan
### S1 [sonnet] (test) Test cấu trúc cho mục 3
Files: `tests/php/ui_structure_test.php` (mới), sửa test thứ tự `@import` của F-019.
Do: mỗi tiêu chí kiểm được bằng đọc file có một test: AC1 (không `bns-group`; `navbar.php` khai đúng 3 mục quản trị với href `#/ma-hang`, `#/lines`, `#/import`), AC2 (`admin-tabs.php` có đủ 11 hash, `role="tablist"`), AC4 (rg class cũ = 0 trong đúng các đường dẫn của AC4), AC6 (rg `rounded-` trong đúng các đường dẫn của AC6; `border-radius` trong ba file CSS chỉ nhận giá trị cho phép), AC7 (`switchTab` không chứa `showLoading`), AC8 (`src` có `@view-transition` trong media reduced-motion; `dist/app.css` có đúng một), AC9 (không file JS > 500 dòng — nếu `fe_structure_test.php` đã có thì không lặp).
Done when: `php tests/php/run.php ui_structure` chạy được và FAIL vì chưa có code.

### S2 [opus] Bộ thành phần `ui.css` + chuyển động
Files: `public/assets/css/ui.css` (mới), `public/assets/tailwind/src/app.css`, `public/assets/css/layout.css`.
Amended 2026-11-27 (S2): `.bns-btn`, `.bns-field`, `.bns-dot`, `.bns-label` đã có nghĩa khác trong `entry.css`/`layout.css` (màn nhập) → bộ mới dùng tên `bns-button`, `bns-form-field` + `bns-input`; tên đầy đủ xem khối S2 trong báo cáo.
Do: viết `bns-btn` (primary / ghost / icon), `bns-field`, `bns-select`, `bns-search`, `bns-table` (kẻ dòng; < 640px thành danh sách), `bns-status`, `bns-switch`, `bns-check`, `bns-tabs` (vạch chân dùng biến `--tab-x`, `--tab-w`), `bns-toolbar`, `bns-dialog` (giữa màn ≥ 640px, sheet đáy < 640px, có `@starting-style` cho lúc mở), `bns-skeleton`, `bns-bottom-bar`; khối `@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }`; `view-transition-name` cho `.bns-sidebar`, `.bns-appbar`. Màu chỉ qua `var(--color-*)` / `var(--bns-*)`. Vì sao orchestrator: quyết định tên và ranh giới của bộ thành phần mà mọi bước sau và F-020 dựa vào; phải khớp cascade D-005.
Phụ thuộc: F-019 DONE.
Done when: build `tools\build-css.bat` không lỗi; `rg -c "@view-transition" public/assets/tailwind/dist/app.css` = 1 (AC8); một trang thử trong `.scratch/` (không commit) hiện đủ thành phần ở 1440px và 390px khớp artboard "Ql Line Desktop", "Ql Line Mobile", "Ql Sua Line Mobile".

### S3 [sonnet] Sidebar 7 mục + thanh tab nhóm
Files: `views/partials/navbar.php`, `views/partials/admin-tabs.php` (mới), `views/admin.php`, `public/assets/css/layout.css`, `public/assets/js/modules/nav.js`, `public/assets/js/nav-early.js` (chỉ khi cần).
Do: `$adminGroups` → 3 mục (`data-nav="admin:danh-muc|nguoi-dung|hang-loat"`, `data-title` = tên nhóm); bỏ markup và CSS `bns-group*`, bỏ nhánh `[data-bns-group]` trong `nav.js` (:27-29, :37-45); vạch ngăn; mục đang chọn có vạch trái. `admin-tabs.php` in ba `role="tablist"` (ẩn hai nhóm không mở bằng `.hidden`), bảng nhóm → tab khai một chỗ dưới dạng mảng PHP và xuất cho JS qua `<script type="application/json">` + `readPageData` (D-012). Nhóm Danh mục có tab thứ 5 "SL Subart" (`#/po-subart`) cho tới khi F-020 gỡ. Giữ `html[data-bns-collapsed]` và ngăn kéo điện thoại.
Done when: test AC1, AC2 của S1 PASS; mở `admin.php` với phiên giả (KNOWLEDGE [test] dòng 45) thấy sidebar khớp "Ql Line Desktop" và "Ql Menu Mobile".

### S4 [sonnet] `switchTab`: nhóm, vạch chân, khung chờ, chuyển động
Files: `public/assets/js/admin.js`, `public/assets/js/modules/admin/tabs-nav.js` (mới), `public/assets/css/style.css` (rule `.admin-tab-content` :536-542).
Do: `switchTab(tabName)` → hiện nhóm chứa tab, đặt `aria-selected`, gọi `setActiveNav('admin:' + nhóm, true)`, đặt `--tab-x/--tab-w` bằng `style.setProperty`, thêm class vào nội dung tab để chạy animation 150ms; bỏ `showLoading/hideLoading` quanh `loadModule`; trước khi module nạp xong, chèn 6 hàng `bns-skeleton` vào `tbody` của tab (bỏ qua tab không có bảng); lỗi nạp vẫn `showToast` như cũ và gỡ khung chờ. Gỡ listener `.admin-tab` (admin.js:264-276) nếu `rg -n "admin-tab\b" views` = 0. Gỡ `import { api }` không dùng (BACKLOG).
Done when: test AC7 PASS; 11 hash + dạng cũ mở đúng màn (AC2) thử tay; bật giả lập "reduced motion" thì đổi tức thì.

### S5 [sonnet] Dựng lại nhóm Người dùng: LINE, Gán LINE, Quyền
Files: `views/admin/tab-lines.php`, `tab-user-lines.php`, `tab-permissions.php`, `modal-line.php`, `modal-user-line.php`, `modules/admin/lines.js`, `user-lines.js`, `permissions.js`.
Do: theo "Ql Line Desktop/Mobile", "Ql Sua Line Mobile", "Ql Gan Line Desktop", "Ql Quyen Desktop": thanh công cụ (dòng đếm + ô tìm + nút thêm), `bns-table`, bỏ cột ID, `bns-status`, nút biểu tượng có `aria-label`, hàng có `data-fn` sửa cho điện thoại, nút Xóa trong sheet. Ô tìm lọc phía trình duyệt trên dữ liệu đã tải (LINE, Gán LINE); Quyền giữ cách tìm hiện có (`#permissionsSearch`). Mọi giá trị API qua `escapeHtml`. Giữ nguyên id phần tử mà JS khác đọc (`#linesTable`, `#lineModal`, `#lineForm`, `#isActiveGroup`, `#userLineFilterLine`…).
Done when: test AC4 PASS cho ba tab; thêm/sửa/xóa LINE, gán/gỡ LINE, bật tắt quyền thử tay trên DB `*_test` chạy như trước.

### S6 [sonnet] Dựng lại nhóm Danh mục: Mã hàng, Công đoạn, Routing
Files: `tab-ma-hang.php`, `tab-cong-doan.php`, `tab-routing.php`, `modal-ma-hang.php`, `modal-cong-doan.php`, `modal-routing.php`, `modules/admin/ma-hang.js`, `cong-doan.js`, `routing.js`.
Do: theo "Ql Ma Hang Desktop", "Ql Cong Doan Desktop", "Ql Routing Desktop". Routing: cột trái danh sách mã hàng có ô tìm (thay `#routingMaHangSelect`; giữ `<select>` ẩn nếu module khác đọc nó — kiểm bằng `rg -n "routingMaHangSelect" public/assets/js`), cột phải bảng công đoạn; < 640px hai cột xếp dọc, danh sách mã hàng thành ô chọn. Không thêm kéo-thả đổi thứ tự (mockup vẽ tay nắm; chỉ làm nếu `routing.js` đã có đổi thứ tự — nếu chưa có thì bỏ tay nắm và ghi BACKLOG).
Amended 2026-11-27 (S1): AC4/AC6 quét cả `views/admin/tab-po-subart.php`, `modal-po-subart*.php` (nếu có) và `modules/admin/po-subart.js` → bước này đổi class cũ ở các file đó sang `bns-*` tương ứng (giữ bố cục và chức năng, F-020 sẽ gỡ tab).
Done when: test AC4 PASS cho ba tab; thêm/sửa/xóa mã hàng, công đoạn, dòng routing thử tay chạy như trước.

### S7 [sonnet] Dựng lại Mốc giờ (bộ mốc giờ + màn cũ)
Files: `tab-presets.php`, `tab-moc-gio.php`, `modal-preset.php`, `modal-preset-detail.php`, `modal-preset-moc-gio.php`, `modal-assign-lines.php`, `modal-copy-preset.php`, `modal-moc-gio.php`, `modules/admin/presets.js`, `preset-lines.js`, `moc-gio.js`.
Do: theo "Ql Moc Gio Desktop" và AC3. Cột "Các mốc", "LINE áp dụng": chỉ dùng dữ liệu `GET /api/moc-gio-sets` đã trả; nếu danh sách không kèm số mốc / LINE thì gọi `GET /api/moc-gio-sets/{id}` lần lượt sau khi vẽ bảng và điền dần (không đổi API). Màn cũ: chỉ đổi lớp vỏ sang `bns-*`, thêm liên kết quay lại.
Done when: test AC4 PASS; tạo/sửa/sao chép/xóa bộ, gán LINE, màn cũ thử tay chạy như trước.

### S8 [sonnet] Dựng lại nhóm Nhập hàng loạt: Import, Tạo hàng loạt, Lịch sử import
Files: `tab-import.php`, `tab-bulk-create.php`, `tab-import-history.php`, `modal-import-history-detail.php`, `modules/admin/import.js`, `import-preview.js`, `bulk-create.js`, `import-history.js` (414 dòng — nếu vượt 500 thì tách phần render ra file mới).
Do: theo "Ql Import Desktop", "Ql Tao Hang Loat Desktop" (không có ô PO), "Ql Lich Su Import Desktop". Khối "Lần import gần đây" theo AC4. Giữ nguyên luồng preview → confirm và mọi id form.
Done when: test AC4, AC9 (kích thước file) PASS; import file mẫu `tests/fixtures` và tạo hàng loạt trên DB `*_test` thử tay chạy như trước.

### S9 [sonnet] Bo góc và nút cho các trang còn lại
Files: `public/assets/css/style.css`, `admin.css`, `entry.css`, `components/confirm-modal.php`, `components/loading-overlay.php`, `views/bieu-do.php`, `views/nhap-nang-suat.php`, `views/huong-dan.php`, `views/index.php`, `views/no-line.php`.
Do: bán kính của `.btn`, `.modal-content`, ô nhập, thẻ về 2px; đổi `rounded-(md|lg|xl)` trong các view trên thành `rounded-sm` (`--radius-sm` = 0.125rem, `src/app.css` `@theme`); gỡ rule của class đã hết nơi dùng sau S5–S8 (`.admin-table`, `.admin-panel`, `.panel-header`, `.status-badge` nếu `rg` toàn `views components public/assets/js` = 0). Không xếp lại bố cục.
Done when: test AC6 PASS; ba trang Nhập, Biểu đồ, Lịch sử mở không vỡ bố cục ở 1440px và 390px.

### S10 [opus] Build, soát, chụp so mockup
Do: `tools\build-css.bat`; soát `git diff public/assets/tailwind/dist/app.css` không dính class từ `.brain/` (KNOWLEDGE dòng 50); chạy đủ cổng mục 8; chụp 13 màn tương ứng ở 1440×900 và 390×844 bằng phiên giả, đặt cạnh ảnh artboard và liệt kê khác biệt; thử chuyển trang trên Chrome mới (có hiệu ứng) và Firefox (không hiệu ứng, không lỗi console). Vì sao orchestrator: phán đoán khác biệt nào chấp nhận được, cổng cuối trước khi giao F-020.
Done when: mọi AC có bằng chứng; danh sách khác biệt với mockup đã được người dùng xem.

### S11 [sonnet] (doc) Tài liệu
Files: `CLAUDE.md`, `AGENTS.md`, `.claude/rules/tailwind-js.md`, `views/huong-dan.php` (nếu có ảnh/chữ tả menu cũ).
Do: mô tả sidebar 7 mục, nhóm tab, bộ `bns-*` trong `ui.css`, quy tắc bo góc 2px, View Transitions và ngưỡng trình duyệt.

### S12 [opus] Update brain
Orchestrator cập nhật REGISTRY, SYSTEM (fe-admin, pages, `ui.css`), DECISIONS (4 mục durable), KNOWLEDGE, BACKLOG; sửa số dòng tham chiếu navbar/admin.js trong spec F-020.

## 8. Verification
- Commands: `php tests/php/run.php` · `vendor/bin/php-cs-fixer fix --dry-run` · `tools\build-css.bat` · `php tools/smoke.php` (chưa đăng nhập; chế độ đăng nhập do người dùng chạy và chụp lại `baseline-auth.json` vì HTML `admin.php` đổi).
- Không có test tự động cho giao diện (repo không có khung test trình duyệt): AC3, AC5, AC7 (phần chuyển động), AC8 (phần hiệu ứng) kiểm bằng tay / ảnh chụp ở S10.
- Rủi ro verifier phải soi riêng:
  - Id phần tử mà module khác đọc bị đổi khi dựng lại view (deps giữa module: `admin.js:9-131`).
  - Giá trị API chèn `innerHTML` thiếu `escapeHtml` ở hàm render viết lại.
  - `ui.css` thắng nhầm hoặc thua nhầm CSS tay cũ do thứ tự import (D-005).
  - Sheet điện thoại: form dài (routing, preset) có cuộn được và nút Lưu luôn thấy không.
  - Hàng bảng có `data-fn` sửa: bấm công tắc / nút biểu tượng trong hàng không được kích hoạt luôn sửa.
  - `@view-transition` có bị Tailwind/lightningcss loại khỏi bản build không.

## Mockup
Wonder, file "Baonangsuat – F-020 PO": https://app.wonder.so/c-l/files/01a21c17-dea4-732c-948e-dcce3563719b — 13 artboard tiền tố "Ql": Line Desktop, Routing Desktop, Quyen Desktop, Import Desktop, Ma Hang Desktop, Cong Doan Desktop, Gan Line Desktop, Moc Gio Desktop, Tao Hang Loat Desktop, Lich Su Import Desktop, Line Mobile, Menu Mobile, Sua Line Mobile. Người dùng duyệt 2026-11-27. Trang quản lý khác trên điện thoại theo mẫu ba artboard Mobile.

## Open questions
Không còn.
