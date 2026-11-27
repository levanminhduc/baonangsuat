# Chuẩn: Tailwind CSS + JavaScript

## Tailwind

- Không CDN. Mọi trang nạp một file `public/assets/tailwind/dist/app.css` qua `views/layouts/app.php`
  (file dist ĐƯỢC commit; server không cần build).
- Build: `tools\build-css.bat` chạy `tools\tailwindcss.exe` (v4) với `public/assets/tailwind/src/app.css`.
  Đổi class trong `views/`, `components/`, `public/assets/js/` → build lại và commit `dist/app.css`.
- Thứ tự `@import` trong `src/app.css` là hợp đồng, tất cả KHÔNG nằm trong layer: CSS tay
  (`public/assets/css/*.css`) → preflight → `v3-compat.css` → utility → `v3-space.css`. CSS tay có
  specificity cao phải thắng utility như thời CDN; đừng thêm `layer()`. `tests/php/css_structure_test.php`
  khoá đúng 13 dòng `@import` (utilities nạp bằng `source(none)`).
- `v3-palette.css`, `v3-compat.css`, `v3-space.css` giữ giao diện v3 (bảng màu hex, line-height rem,
  nền input, `space-x/y`). Trang no-line đổi tông bằng class `theme-no-line` trên `<body>`.
- Màu thương hiệu chỉ khai ở `@theme` của `src/app.css` (`--color-primary|primary-dark|success|warning|danger`);
  không viết hex của chúng ở nơi khác (test khoá). Biến cũ `--primary-color`, `--primary-dark`,
  `--success-color`, `--warning-color`, `--danger-color` (`style.css`) và `--bns-primary*` (`layout.css`) là bí danh
  `var(--color-*)` khai ở `:root`. Biến tuỳ biến được tính tại phần tử khai báo, nên `theme-no-line` (đặt trên
  `body`) đổi utility `primary` nhưng không đổi các bí danh: thanh trên no-line vẫn xanh đậm. Đừng dời bí danh
  xuống selector khác và đừng thay `var(--primary-color)` bằng `var(--color-primary)`.
- `.hidden` chỉ có một định nghĩa, `display: none !important` trong `src/app.css` sau utility (CSS tay không
  còn định nghĩa). Có `hidden` là ẩn bất kể utility `display` nào khác hay style inline; "ẩn dưới sm" dùng
  `max-sm:hidden`, không dùng `hidden sm:flex`. Ẩn/hiện bằng `classList` đổi class `hidden`.
- Cấm `style="..."` trong `views/`, `components/`, `public/assets/js/` và `.style.display` (CSP
  `style-src 'self'` bỏ qua style inline và `<style>`; gán `element.style.x` từ JS vẫn chạy, dùng cho giá trị
  động như độ rộng %). Utility thua CSS tay thì thêm rule có tên vào file CSS tay của thành phần, không `!important`.
- Utility nạp bằng `source(none)`: chỉ quét các dòng `@source`. Mỗi selector khai một lần, vì bộ nén của
  Tailwind gộp rule cùng selector và có thể làm mất `!important` của rule trước.
- v4 quét class theo các dòng `@source` trong `src/app.css`. Thêm thư mục chứa class → thêm `@source`.
  Class ghép chuỗi trong JS phải nằm trong `@source inline(...)`.
- Màu dùng token (`primary`, `success`, `warning`...), không hard-code hex trong view.
- View mới không dùng lại tên class của CSS tay (`.modal`, `.line-list`, `.login-*`...) trừ khi
  muốn đúng style đó (`.hidden` thì dùng như mô tả ở trên).
- Trình duyệt tối thiểu của CSS v4: Chrome 111, Safari 16.4, Firefox 128.

## JavaScript

- ES6 module, không bundler. Trang chính `public/assets/js/app.js` (NangSuatApp), admin
  `public/assets/js/admin.js` lazy-load module trong `modules/admin/` theo `deps`.
- Gọi API chỉ qua `modules/api.js` (`api`, `apiUpload`, `fetchCsrfToken`; `fetch(` chỉ được nằm ở đây):
  request ghi tự lấy token khi chưa có, gắn `X-CSRF-Token`; gặp `csrf_error: true` thì làm mới token
  và gửi lại đúng 1 lần.
- Base path lấy từ `<meta name="bns-base">` (layout in ra): `modules/config.js` export `BASE_PATH`,
  `API_BASE`. Không viết cứng `/baonangsuat` trong JS.
- Không dùng thuộc tính `on*=` trong HTML (kể cả HTML sinh từ JS): gắn `data-action` / `data-fn` +
  `data-args` và listener uỷ quyền (`admin.js` `bindGlobalEvents`, `app.js` `bindEvents`, `history.js`).
  Hàm sau `data-fn` của admin đăng ký ở cuối module bằng `registerActions({...})`
  (`modules/admin/actions.js`); `admin.js` chỉ gọi `runAction`. Không gán `window.*`.
- Không `<script>` inline thực thi trong `views/`, `components/` (CSP `script-src 'self'`): code vào file
  JS; dữ liệu PHP → JS qua `<script type="application/json" id="...">` + `readPageData(id)`
  (`modules/page-data.js`).
- Một bộ helper `modules/utils.js` (`escapeHtml`, `showLoading/hideLoading`, `showToast`, `closeModal`,
  `showConfirmModal`, `confirmDialog`); toast là module `modules/toast.js`. Không `confirm()`/`alert()`.
- Chèn dữ liệu vào `innerHTML` phải qua `escapeHtml` — chỉ có một bản trong `modules/utils.js`.
- Module mà layout nạp bằng thẻ `<script>` và module khác cũng `import` thì thẻ phải trỏ đúng URL import
  (không `?v=`), nếu không trình duyệt chạy module hai lần (vd. `modules/nav.js`).
- Trang nhập: `app.js` (entry) + `modules/nhap/`; biểu đồ: `bieu-do.js` (entry) + `modules/bieu-do/`.
  Chart.js nạp từ `assets/vendor/chart.umd.min.js`.
- Đồng hồ server qua Web Worker (`workers/realtime-worker.js`), `modules/nav.js` khởi tạo từ
  `data-server-time` của `#server-clock`. Sidebar: `nav-early.js` (script thường, chống nháy) + `nav.js`
  (`setActiveNav`), layout tự nạp `nav.js` khi trang có navbar.
- Đăng xuất là điều hướng trang tới `Auth::logoutUrl()` (authV2 từ chối `fetch`).

## Asset

- Asset tĩnh nằm trong `public/` (`assets/`, `img/`); URL giữ nguyên dạng `/baonangsuat/assets/...`.
- Đường dẫn ảnh/asset trong view viết tương đối (`img/logoht.svg`), không thêm `public/`.
