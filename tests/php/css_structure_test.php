<?php
// Khoá cấu trúc CSS theo spec F-019 (mục 3, AC1-AC5): một nguồn màu, một cách ẩn, không style inline.

function cssRel(string $path): string
{
    return ltrim(substr($path, strlen(str_replace('\\', '/', BNS_ROOT))), '/');
}

function cssFiles(string $dir, array $skipContains = []): array
{
    $root = BNS_ROOT . '/' . $dir;
    $files = [];
    if (!is_dir($root)) {
        return $files;
    }
    $iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root, FilesystemIterator::SKIP_DOTS));
    foreach ($iterator as $file) {
        if (!$file->isFile()) {
            continue;
        }
        $path = str_replace('\\', '/', $file->getPathname());
        foreach ($skipContains as $skip) {
            if (str_contains($path, $skip)) {
                continue 2;
            }
        }
        $files[] = $path;
    }
    sort($files);
    return $files;
}

function cssMatchLines(array $files, string $pattern): array
{
    $found = [];
    foreach ($files as $path) {
        foreach (file($path) as $i => $line) {
            if (preg_match($pattern, $line) === 1) {
                $found[] = cssRel($path) . ':' . ($i + 1);
            }
        }
    }
    return $found;
}

function cssJsFiles(): array
{
    return cssFiles('public/assets/js', ['/public/assets/js/vendor/']);
}

test('css_structure_ac1_brand_hex_only_in_tailwind_app_css', function () {
    $pattern = '/#(?:143583|0f2a66|0e255c|4caf50|ff9800|f44336)\b/i';
    $files = array_merge(
        cssFiles('public/assets/css'),
        cssJsFiles(),
        cssFiles('views'),
        cssFiles('components')
    );
    foreach (cssFiles('public/assets/tailwind/src') as $path) {
        if (cssRel($path) !== 'public/assets/tailwind/src/app.css') {
            $files[] = $path;
        }
    }
    assertSame([], cssMatchLines($files, $pattern), 'mã màu thương hiệu viết cứng ngoài src/app.css');
});

test('css_structure_ac2_hidden_rule_defined_once_in_tailwind_src', function () {
    $pattern = '/^\.hidden\b/';
    assertSame([], cssMatchLines(cssFiles('public/assets/css'), $pattern), '.hidden còn trong public/assets/css');
    $found = cssMatchLines(cssFiles('public/assets/tailwind/src'), $pattern);
    assertSame(1, count($found), 'tailwind/src phải có đúng 1 rule .hidden: ' . implode(', ', $found));
});

test('css_structure_ac3_no_inline_style_attribute_or_style_display', function () {
    $attr = cssMatchLines(
        array_merge(cssFiles('views'), cssFiles('components'), cssJsFiles()),
        '/style="/'
    );
    assertSame([], $attr, 'còn style="');
    assertSame([], cssMatchLines(cssJsFiles(), '/\.style\.display/'), 'còn .style.display');
});

test('css_structure_ac4_no_dead_main_tabs_strings', function () {
    $files = array_merge(cssFiles('views'), cssJsFiles(), cssFiles('public/assets/css'));
    assertSame([], cssMatchLines($files, '/mainTabs|main-tabs-container|tabInput|tabHistory/'));
});

test('css_structure_ac5_app_css_import_sequence_and_utilities_source_none', function () {
    $expected = [
        '@import "tailwindcss/theme.css" layer(theme);',
        '@import "./v3-palette.css";',
        '@import "../../css/style.css";',
        '@import "../../css/layout.css";',
        '@import "../../css/luy-ke-status.css";',
        '@import "../../css/entry.css";',
        '@import "../../css/admin.css";',
        '@import "../../css/ui.css";',
        '@import "../../css/guide.css";',
        '@import "../../css/chart.css";',
        '@import "tailwindcss/preflight.css";',
        '@import "./v3-compat.css";',
        '@import "tailwindcss/utilities.css" source(none);',
        '@import "./v3-space.css";',
    ];
    $actual = [];
    foreach (file(BNS_ROOT . '/public/assets/tailwind/src/app.css') as $line) {
        $line = rtrim($line, "\r\n");
        if (str_starts_with($line, '@import')) {
            $actual[] = $line;
        }
    }
    assertSame($expected, $actual);
});
