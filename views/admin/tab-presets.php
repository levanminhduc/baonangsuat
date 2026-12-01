<div id="presetsTab" class="admin-tab-content">
    <div id="presetsListView">
        <div class="bns-toolbar">
            <p id="presetsSummary" class="bns-toolbar-sub m-0">LINE chưa gán bộ riêng sẽ dùng bộ mặc định của ca.</p>
            <a href="admin.php#/moc-gio" class="bns-button is-ghost">Mốc giờ theo LINE (cũ)</a>
            <button type="button" id="addPresetBtn" class="bns-button is-primary">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"></path></svg>
                Thêm bộ mốc giờ
            </button>
        </div>
        <div class="bns-table-wrap">
            <table class="bns-table" id="presetsTable">
                <thead>
                    <tr>
                        <th>Tên bộ mốc giờ</th>
                        <th>Ca</th>
                        <th>Các mốc</th>
                        <th>LINE áp dụng</th>
                        <th class="is-center">Mặc định</th>
                        <th>Trạng thái</th>
                        <th><span class="sr-only">Thao tác</span></th>
                    </tr>
                </thead>
                <tbody></tbody>
            </table>
        </div>
        <div class="bns-bottom-bar">
            <button type="button" id="addPresetBtnMobile" class="bns-button is-primary">Thêm bộ mốc giờ</button>
        </div>
    </div>
</div>
