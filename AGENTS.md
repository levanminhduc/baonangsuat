# AGENTS.md

This file provides guidance to agents when working with code in this repository.

## Critical Configuration

- **Database config is EXTERNAL**: `C:/xampp/config/db.php` - outside project root; env `BNS_DB_CONFIG` overrides the path (process env only, used by integration tests)
- **Admin whitelist config is EXTERNAL**: `C:/xampp/config/admin_whitelist.php` - controls which admin users can access admin panel
- **Multi-database pattern**: 3 separate databases with different purposes:
  - `mysqli` → User authentication + permissions (table `user`, `user_permissions`)
  - `nang_suat` → Productivity data (reports, routing, moc_gio, etc.)
  - `quan_ly_nhan_su` → Employee information (read-only)

## Non-Obvious Behaviors

- **`ma_nv` MUST be UPPERCASE**: All code uses `strtoupper(trim($ma_nv))` before queries
- **Authentication via authV2 (SSO)**: No own login/password check. `bootstrap/app.php` opens the shared session via `../authV2/bootstrap.php` (cookie `HTSSOSESSID`); login/logout live in authV2. Pages use `Auth::requirePageLogin()` (redirects to authV2 login); API keeps JSON 401
- **Session keys prefixed `bns_`**: Only `bns_line` (selected LINE + owner) and `bns_csrf_token` are written to the shared session. Role/employee context is rebuilt from DB on every request (`Auth::boot()`), never stored in session
- **LINE selection reconciled each request**: `LineSelection::reconcile()` drops a stored LINE if it belongs to another user or is no longer allowed; auto-picks when a non-admin has exactly one allowed LINE. `auth/select-line` only accepts allowed LINEs (403 otherwise)
- **Logout is a page navigation** to `Auth::logoutUrl()` (authV2 `logout.php` rejects `fetch`), and logs out all projects
- **Base path comes from PHP**: the layout emits `<meta name="bns-base">`; `public/assets/js/modules/config.js` exports `BASE_PATH` and `API_BASE` from it. No hard-coded `/baonangsuat` in JS. Known leftovers: `Auth.php:81,88` still hard-codes `/baonangsuat/index.php` as the login/logout return URL
- **Offline UI**: no CDN, Bootstrap or Font Awesome. One committed bundle `public/assets/tailwind/dist/app.css` (Tailwind v4.1, `tools\build-css.bat`); rebuild and commit it after changing classes in `views/`, `components/` or `public/assets/js/`. The 14-line `@import` order in `public/assets/tailwind/src/app.css` is a contract (nothing in `@layer`); `public/assets/css/ui.css` (the `bns-*` component set: button, form field, input, select, search, check, switch, status, toolbar, tabs, table, skeleton, dialog, bottom-bar) comes right after `admin.css`. `<body class="theme-no-line">` switches `primary` to blue. Chart.js is vendored in `public/assets/vendor/`
- **Layout**: `View::page($template, $data)` wraps the view in `views/layouts/app.php`; the view declares `$page = [...]`. `<head>` exists only in the layout
- **No inline handlers or inline scripts**: use `data-action` / `data-fn` and delegated listeners; admin `data-fn` handlers are registered with `registerActions(map)` (`modules/admin/actions.js`) and run via `runAction`; PHP→JS data goes in `<script type="application/json" id="...">` read with `readPageData(id)` (`modules/page-data.js`). No `window.*` globals. Escape API data with the single `escapeHtml` from `modules/utils.js` before `innerHTML`
- **One API client, one utils**: all HTTP goes through `modules/api.js` (`api`, `apiUpload`, `fetchCsrfToken`; `fetch(` only there). Toast is `modules/toast.js`; confirmations use `confirmDialog` / `showConfirmModal` from `modules/utils.js`, never native `confirm()`/`alert()`. `tests/php/fe_structure_test.php` locks these rules
- **UI kit and radius**: new admin UI uses `bns-*` from `ui.css` (the old `.admin-panel`, `.panel-header`, `.admin-table`, `.btn-sm` are gone; `admin.css` is empty but kept for the import order). Tables become row lists and dialogs (`class="bns-dialog modal hidden"`, backdrop `data-action="close-modal" data-target="<id>"`) become bottom sheets below 640px. Radius is 2px everywhere (only `12px 12px 0 0`, `50%`, `999px`, `0`, `inherit` also allowed); views use `rounded-sm`. `tests/php/ui_structure_test.php` locks sidebar, tab, class, radius and motion rules (next to `css_structure_test.php`)
- **Motion**: all motion is inside `@media (prefers-reduced-motion: no-preference)`. Page-to-page View Transitions (`@view-transition { navigation: auto; }`, exactly one in `dist/app.css`; `view-transition-name` on `.bns-sidebar` and `.bns-appbar`) animate on Chrome/Edge 126+ and Safari 18.2+; Firefox navigates without the effect; the bundle's browser floor is unchanged (Chrome 111, Safari 16.4, Firefox 128). Tab switch adds `.is-entering` (150ms) to `.admin-tab-content`
- **DI**: `App\Support\Container` autowires controllers/middleware/services by constructor type; never `new XxxService()` in a controller (`structure_test` enforces)
- **Tests**: `php tests/php/run.php [filter]` prints "N pass, M fail, K skip". DB integration tests run only when `BNS_DB_CONFIG` points to a config whose DB name ends with `_test`; they rebuild schema + seed there and refuse any other DB
- **Pre-generated entries**: Creating a report auto-generates ALL entries with `so_luong = 0`
- **Entry key format**: `{cong_doan_id}_{moc_gio_id}` - composite key for entry lookup
- **`la_cong_doan_tinh_luy_ke` flag**: Only stages with this flag=1 are cumulative-calculated
- **CSRF protection for API**: All POST/PUT/DELETE endpoints require X-CSRF-Token header. Token fetched via GET /api/csrf-token
- **CSRF token persistence**: Token created once per session, reused until session expires
- **Security headers**: pages get the `security-headers` middleware (nosniff, DENY, CSP with `script-src 'self'`, `style-src 'self'`, no `'unsafe-inline'`); API gets nosniff + DENY from `App\Http\Cors`
- **CORS is loose (known risk)**: API sends `Access-Control-Allow-Origin: *` (what clients effectively got before, via the old `api/.htaccess`); `Allow-Credentials: true` only for localhost origins. See `App\Http\Cors`
- **Permission-based history access**: `can_view_history` permission required for non-admin users to view report history
- **Moc Gio Set fallback**: LINE-specific preset → default preset (is_default=1) for same ca_id
- **`moc_gio_is_fallback` flag**: Context response indicates if using fallback preset
- **Admin bypass**: Admins (and users allowed to report for any LINE) don't need LINE selection for `context` and `bao-cao` (`report` middleware)
- **Transaction wraps bulk updates**: Multiple entry updates wrapped in single transaction
- **Routing Snapshot**: Reports store routing snapshot at creation time (JSON in `routing_snapshot` column) to preserve historical data when routing changes
- **Kết Quả Lũy Kế**: Calculated at submit time and stored in `ket_qua_luy_ke` JSON column. History viewer uses stored result; fallback calculation if null
- **Version Control (Optimistic Locking)**: Reports have `version` column, incremented on each update for conflict detection
- **Excel Import**: PhpSpreadsheet library for importing ma_hang and routing from Excel. Expected format: MH code in C2, công đoạn list from C5 down. Max 10MB
- **Bulk Create Reports**: Admin can create reports in bulk via POST /admin/bao-cao/bulk-create with `skip_existing` option
- **Admin Panel Whitelist**: Only admins with `ma_nv` in `ADMIN_WHITELIST` array (from `C:/xampp/config/admin_whitelist.php`) can access admin.php (`AdminPageController`). If whitelist is empty or file doesn't exist, all admins can access. Admins not in whitelist are redirected to nhap-nang-suat.php but can still use Nhập Năng Suất and Lịch Sử features.

## Key Files

- [`public/index.php`](public/index.php) - Front controller (only PHP entry)
- [`config/routes.php`](config/routes.php) - Route table: pages, API groups, API routes + middleware
- [`app/Http/Router.php`](app/Http/Router.php) - METHOD + path router, group middleware, error messages
- [`app/Support/Database.php`](app/Support/Database.php) - Multi-DB singleton with 3 static methods
- [`app/Auth/Auth.php`](app/Auth/Auth.php) - Authentication + LINE user mapping + Permissions
- [`app/Support/Container.php`](app/Support/Container.php) - Autowiring container used by the Router
- [`app/Services/BaoCaoService.php`](app/Services/BaoCaoService.php) - Report create/get/list, entries, header (with `BaoCaoBulkService`, `BaoCaoWorkflowService`, `BaoCaoPoService`)
- [`app/Services/LuyKeCalculator.php`](app/Services/LuyKeCalculator.php) - Pure cumulative calculation + `ket_qua_luy_ke`
- [`app/Services/DanhMucLookup.php`](app/Services/DanhMucLookup.php) - Context, ca, moc gio, ma hang, routing lookups
- [`app/Services/MocGioSetService.php`](app/Services/MocGioSetService.php) - Moc gio preset management
- [`app/Services/HistoryService.php`](app/Services/HistoryService.php) - Report history with pagination
- [`app/Services/ImportService.php`](app/Services/ImportService.php) - Excel import preview/confirm (with `ImportExcelParser`, `ImportLookupService`, `ImportHistoryService`)
- [`app/Services/UserPermissionService.php`](app/Services/UserPermissionService.php) - `user_permissions` grant/revoke
- [`views/layouts/app.php`](views/layouts/app.php) - The only layout (`<head>`, navbar, scripts)
- [`public/assets/js/app.js`](public/assets/js/app.js) - Main frontend entry (NangSuatApp class; parts in `modules/nhap/`)
- [`public/assets/js/bieu-do.js`](public/assets/js/bieu-do.js) - Chart page entry (parts in `modules/bieu-do/`)
- [`public/assets/js/admin.js`](public/assets/js/admin.js) - Admin SPA with lazy-loaded modules
- [`public/assets/js/modules/router.js`](public/assets/js/modules/router.js) - Hash-based router

## Frontend Architecture

- **ES6 Modules**: Frontend uses ES6 modules with dynamic imports
- **Hash-based Routing**: Router class in `public/assets/js/modules/router.js` handles hash-based navigation
- **Admin Lazy Loading**: Admin modules in `public/assets/js/modules/admin/` are lazy-loaded with declared dependencies; `import-history-render.js` holds the rendering split out of `import-history.js`
- **Admin navigation**: the sidebar is flat (no collapsible groups): Nhập năng suất, Lịch sử, Biểu đồ, a divider (`.bns-nav-divider`), then for admins Danh mục (`data-nav="admin:danh-muc"`, `#/ma-hang`), Người dùng (`admin:nguoi-dung`, `#/lines`), Nhập hàng loạt (`admin:hang-loat`, `#/import`). Inside `admin.php`, `views/partials/admin-tabs.php` defines `$adminTabGroups` (one `role="tablist"` per group, exported as page data `adminTabGroups`); an item with `'also' => '<tab>'` (`data-tab-also`) makes a legacy screen select that tab. `modules/admin/tabs-nav.js` (`getTabGroup`, `showTabGroup`, `playTabEnter`, `showSkeleton`, `clearSkeleton`) drives it; `switchTab` shows skeleton rows instead of the global loading overlay. All hash routes are unchanged
- **Auto-save**: Grid inputs auto-save with debounce
- **Realtime Clock**: Web Worker (`public/assets/js/workers/realtime-worker.js`) for server-time-synced clock display
- **CSRF Auto-refresh**: `api.js` auto-fetches the token for writes if missing; on `csrf_error: true` it refreshes the token and resends the request once
- **Navbar**: `nav-early.js` (classic sync script, anti-flash) + `modules/nav.js` (sidebar, server clock from `data-server-time`, `setActiveNav`); `modules/tabs.js` binds `components/tabs.php`

## API Routes

All in `config/routes.php`; URL prefix `/baonangsuat/api/`. Group middleware runs before route matching.

| Group | Controller | Group middleware | Purpose |
|---|---|---|---|
| `csrf-token` | `CsrfTokenController` | - | Get CSRF token |
| `auth/*` | `AuthController` | - (per route `auth`) | select-line, session (login/logout are in authV2) |
| `context` | `ContextController` | - (route `report`) | App context for current line |
| `bao-cao/*` | `BaoCaoController` | `report` | Report CRUD + submit/approve/unlock/complete/reopen |
| `danh-muc/*` | `DanhMucController` | `auth` | Catalog: ca, ma-hang, moc-gio, routing |
| `admin/*` | `AdminController` | `role:admin` | Lines, users, user-lines, ma-hang, cong-doan, routing, moc-gio, bao-cao/bulk-create |
| `moc-gio-sets/*` | `MocGioSetsController` | `role:admin` | Moc gio preset management |
| `bao-cao-history/*` | `BaoCaoHistoryController` | `history` | Report history with pagination |
| `import/*` | `ImportController` | `import` | Excel import preview/confirm |
| `import-history/*` | `ImportHistoryController` | `role:admin` | Import history |
| `user-permissions/*` | `UserPermissionsController` | `role:admin` | User permission management |
| `bieu-do/*` | `BieuDoController` | `auth` | Chart data |

Writes (POST/PUT/DELETE) carry the `csrf` middleware (exception: read-only `POST user-permissions/bulk`).
