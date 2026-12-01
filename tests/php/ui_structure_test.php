<?php

function ui_structure_rel(string $path): string
{
    return ltrim(substr($path, strlen(str_replace('\\', '/', BNS_ROOT))), '/');
}

function ui_structure_files(string $path): array
{
    $full = BNS_ROOT . '/' . $path;
    if (is_file($full)) {
        return [str_replace('\\', '/', $full)];
    }
    if (!is_dir($full)) {
        return [];
    }
    $files = [];
    $iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($full, FilesystemIterator::SKIP_DOTS));
    foreach ($iterator as $file) {
        if ($file->isFile()) {
            $files[] = str_replace('\\', '/', $file->getPathname());
        }
    }
    sort($files);
    return $files;
}

function ui_structure_match_lines(array $paths, string $pattern): array
{
    $found = [];
    foreach ($paths as $path) {
        foreach (ui_structure_files($path) as $file) {
            foreach (file($file) as $i => $line) {
                if (preg_match($pattern, $line) === 1) {
                    $found[] = ui_structure_rel($file) . ':' . ($i + 1);
                }
            }
        }
    }
    return $found;
}

function ui_structure_read(string $path): ?string
{
    $full = BNS_ROOT . '/' . $path;
    if (!is_file($full)) {
        return null;
    }
    return str_replace("\r\n", "\n", (string) file_get_contents($full));
}

function ui_structure_function_body(string $source, string $name): ?string
{
    if (preg_match('/function\s+' . preg_quote($name, '/') . '\s*\(/', $source, $m, PREG_OFFSET_CAPTURE) !== 1) {
        return null;
    }
    $start = strpos($source, '{', $m[0][1]);
    if ($start === false) {
        return null;
    }
    $depth = 0;
    $length = strlen($source);
    for ($i = $start; $i < $length; $i++) {
        if ($source[$i] === '{') {
            $depth++;
        } elseif ($source[$i] === '}') {
            $depth--;
            if ($depth === 0) {
                return substr($source, $start, $i - $start + 1);
            }
        }
    }
    return null;
}

test('ui_structure_ac1_no_collapsible_group_markup', function () {
    $found = ui_structure_match_lines(
        ['views', 'public/assets/js', 'public/assets/css'],
        '/bns-group|data-bns-group/'
    );
    assertSame([], $found, 'còn bns-group / data-bns-group');
});

test('ui_structure_ac1_navbar_declares_three_admin_groups_in_order', function () {
    $navbar = ui_structure_read('views/partials/navbar.php');
    assertSame(true, $navbar !== null, 'thiếu views/partials/navbar.php');

    $positions = [];
    foreach (['#/ma-hang', '#/lines', '#/import'] as $hash) {
        $quoted = preg_quote($hash, '/');
        $ok = preg_match('/' . $quoted . '(?![\w-])/', $navbar, $m, PREG_OFFSET_CAPTURE) === 1;
        assertSame(true, $ok, 'navbar.php thiếu href ' . $hash);
        $positions[] = $m[0][1];
    }
    $sorted = $positions;
    sort($sorted);
    assertSame($sorted, $positions, 'thứ tự phải là Danh mục, Người dùng, Nhập hàng loạt');

    foreach (['danh-muc', 'nguoi-dung', 'hang-loat'] as $key) {
        assertSame(true, str_contains($navbar, 'admin:' . $key) || str_contains($navbar, "'" . $key . "'"), 'navbar.php thiếu nhóm ' . $key);
    }

    $others = '/#\/(?:user-lines|permissions|cong-doan|routing|presets|moc-gio|bulk-create|import-history|po-subart)(?![\w-])/';
    assertSame(0, preg_match($others, $navbar), 'navbar.php chỉ được có 3 mục quản trị, còn href tab con');
});

test('ui_structure_ac2_admin_tabs_partial_has_tablist_and_all_eleven_hashes', function () {
    $tabs = ui_structure_read('views/partials/admin-tabs.php');
    assertSame(true, $tabs !== null, 'thiếu views/partials/admin-tabs.php');
    assertSame(true, str_contains($tabs, 'role="tablist"'), 'thiếu role="tablist"');
    assertSame(true, str_contains($tabs, 'admin.php#/'), 'thẻ tab phải là liên kết admin.php#/...');
    assertSame(true, str_contains($tabs, 'aria-selected'), 'thiếu aria-selected');

    $missing = [];
    foreach (['lines', 'user-lines', 'permissions', 'ma-hang', 'cong-doan', 'routing', 'presets', 'moc-gio', 'bulk-create', 'import', 'import-history'] as $hash) {
        if (preg_match('/(?<![\w-])' . preg_quote($hash, '/') . '(?![\w-])/', $tabs) !== 1) {
            $missing[] = $hash;
        }
    }
    assertSame([], $missing, 'admin-tabs.php thiếu hash');
});

test('ui_structure_ac4_no_legacy_table_and_button_classes_in_admin', function () {
    $found = ui_structure_match_lines(
        ['views/admin', 'public/assets/js/modules/admin', 'public/assets/js/admin.js'],
        '/status-badge|admin-table|admin-panel|panel-header|btn-sm|btn-info/'
    );
    assertSame([], $found, 'còn class cũ của bảng/nút');
});

test('ui_structure_ac6_no_large_tailwind_rounding_in_admin_views_and_components', function () {
    $found = ui_structure_match_lines(
        ['views/admin', 'views/partials', 'components', 'public/assets/js/admin.js', 'public/assets/js/modules/admin'],
        '/rounded-(md|lg|xl|2xl|3xl)/'
    );
    assertSame([], $found, 'còn rounded-md/lg/xl/2xl/3xl');
});

test('ui_structure_ac6_border_radius_values_restricted_in_shared_css', function () {
    $allowed = ['2px', '12px 12px 0 0', '50%', '999px', '0', 'inherit'];
    $bad = [];
    foreach (['layout.css', 'admin.css', 'ui.css'] as $name) {
        $css = ui_structure_read('public/assets/css/' . $name);
        assertSame(true, $css !== null, 'thiếu public/assets/css/' . $name);
        preg_match_all('/(?<![\w-])border-radius\s*:\s*([^;}]+)/i', $css, $matches);
        foreach ($matches[1] as $value) {
            $value = strtolower(trim(preg_replace('/\s*!important\s*$/i', '', trim($value))));
            $value = preg_replace('/\s+/', ' ', $value);
            if (!in_array($value, $allowed, true)) {
                $bad[] = $name . ': ' . $value;
            }
        }
    }
    assertSame([], $bad, 'border-radius ngoài danh sách cho phép');
});

test('ui_structure_ac7_switch_tab_does_not_call_show_loading', function () {
    $source = ui_structure_read('public/assets/js/admin.js');
    assertSame(true, $source !== null, 'thiếu admin.js');
    $body = ui_structure_function_body($source, 'switchTab');
    assertSame(true, $body !== null, 'không tìm thấy hàm switchTab');
    assertSame(false, str_contains($body, 'showLoading'), 'switchTab còn gọi showLoading');
});

test('ui_structure_ac8_view_transition_in_src_inside_no_preference_media', function () {
    $pattern = '/@media\s*\(\s*prefers-reduced-motion\s*:\s*no-preference\s*\)\s*\{[^@]*?@view-transition\s*\{[^}]*navigation\s*:\s*auto/';
    $hits = 0;
    foreach (['public/assets/tailwind/src/app.css', 'public/assets/css/ui.css'] as $path) {
        $css = ui_structure_read($path);
        if ($css !== null && preg_match($pattern, $css) === 1) {
            $hits++;
        }
    }
    assertSame(true, $hits >= 1, 'src/app.css hoặc css/ui.css thiếu @view-transition { navigation: auto } trong media no-preference');
});

test('ui_structure_ac8_dist_has_exactly_one_view_transition', function () {
    $dist = ui_structure_read('public/assets/tailwind/dist/app.css');
    assertSame(true, $dist !== null, 'thiếu dist/app.css');
    assertSame(1, substr_count($dist, '@view-transition'), 'dist/app.css phải có đúng một @view-transition');
    assertSame(1, preg_match('/@view-transition\s*\{[^}]*navigation\s*:\s*auto/', $dist), '@view-transition thiếu navigation: auto');
});
