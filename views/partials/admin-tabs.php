<?php
$adminTabGroups = [
    'danh-muc' => ['label' => 'Danh mục', 'tabs' => [
        ['tab' => 'ma-hang', 'label' => 'Mã hàng'],
        ['tab' => 'cong-doan', 'label' => 'Công đoạn'],
        ['tab' => 'routing', 'label' => 'Routing'],
        ['tab' => 'presets', 'label' => 'Mốc giờ', 'also' => 'moc-gio'],
        ['tab' => 'po-subart', 'label' => 'SL Subart'],
        ['tab' => 'moc-gio', 'label' => 'Mốc giờ theo LINE (cũ)', 'hidden' => true],
    ]],
    'nguoi-dung' => ['label' => 'Người dùng', 'tabs' => [
        ['tab' => 'lines', 'label' => 'LINE'],
        ['tab' => 'user-lines', 'label' => 'Gán LINE'],
        ['tab' => 'permissions', 'label' => 'Quyền'],
    ]],
    'hang-loat' => ['label' => 'Nhập hàng loạt', 'tabs' => [
        ['tab' => 'import', 'label' => 'Import Excel'],
        ['tab' => 'bulk-create', 'label' => 'Tạo báo cáo hàng loạt'],
        ['tab' => 'import-history', 'label' => 'Lịch sử import'],
    ]],
];
$adminDefaultGroup = 'nguoi-dung';
$adminTabToGroup = [];
foreach ($adminTabGroups as $groupKey => $group) {
    foreach ($group['tabs'] as $item) {
        $adminTabToGroup[$item['tab']] = $groupKey;
    }
}
?>
<?php foreach ($adminTabGroups as $groupKey => $group): ?>
<div class="bns-tabs-wrap<?php echo $groupKey === $adminDefaultGroup ? '' : ' hidden'; ?>" data-tab-group="<?php echo $groupKey; ?>">
    <nav class="bns-tabs" role="tablist" aria-label="<?php echo htmlspecialchars($group['label']); ?>">
        <?php foreach ($group['tabs'] as $item): ?>
            <?php if (!empty($item['hidden'])) {
                continue;
            } ?>
        <a class="bns-tab" role="tab" href="admin.php#/<?php echo $item['tab']; ?>" data-tab="<?php echo $item['tab']; ?>"<?php echo isset($item['also']) ? ' data-tab-also="' . $item['also'] . '"' : ''; ?> aria-selected="false"><?php echo htmlspecialchars($item['label']); ?></a>
        <?php endforeach; ?>
    </nav>
</div>
<?php endforeach; ?>
<script type="application/json" id="adminTabGroups"><?php echo json_encode($adminTabToGroup, JSON_HEX_TAG | JSON_HEX_AMP); ?></script>
