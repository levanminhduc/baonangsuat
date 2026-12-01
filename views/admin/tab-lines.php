<div id="linesTab" class="admin-tab-content active">
    <div class="bns-toolbar">
        <p id="linesSummary" class="bns-toolbar-sub m-0">Danh sách tự đồng bộ từ hệ thống nhân sự.</p>
        <div class="bns-search">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>
            <input type="search" id="linesSearch" class="bns-input" placeholder="Tìm mã hoặc tên LINE" aria-label="Tìm mã hoặc tên LINE" autocomplete="off">
        </div>
        <button type="button" id="addLineBtn" class="bns-button is-primary">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"></path></svg>
            Thêm LINE
        </button>
    </div>
    <div class="bns-table-wrap">
        <table class="bns-table" id="linesTable">
            <thead>
                <tr>
                    <th>Mã LINE</th>
                    <th>Tên LINE</th>
                    <th>Trạng thái</th>
                    <th><span class="sr-only">Thao tác</span></th>
                </tr>
            </thead>
            <tbody></tbody>
        </table>
        <div class="bns-table-foot" id="linesFoot"></div>
    </div>
    <div class="bns-bottom-bar">
        <button type="button" id="addLineBarBtn" class="bns-button is-primary">Thêm LINE</button>
    </div>
</div>
