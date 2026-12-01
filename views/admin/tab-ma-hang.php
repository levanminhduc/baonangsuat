<div id="ma-hangTab" class="admin-tab-content">
    <div class="bns-toolbar">
        <div id="maHangSummary" class="bns-toolbar-sub"></div>
        <label class="bns-search">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M21 21l-4.3-4.3"></path></svg>
            <input type="search" id="maHangSearch" class="bns-input" placeholder="Tìm mã hoặc tên hàng" aria-label="Tìm mã hoặc tên hàng" autocomplete="off">
        </label>
        <button type="button" id="addMaHangBtn" class="bns-button is-primary">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"></path></svg>
            Thêm mã hàng
        </button>
    </div>
    <div class="bns-table-wrap">
        <table class="bns-table" id="maHangTable">
            <thead>
                <tr>
                    <th>Mã hàng</th>
                    <th>Tên hàng</th>
                    <th>Trạng thái</th>
                    <th><span class="sr-only">Thao tác</span></th>
                </tr>
            </thead>
            <tbody></tbody>
        </table>
        <div id="maHangFoot" class="bns-table-foot"></div>
    </div>
    <div class="bns-bottom-bar">
        <button type="button" class="bns-button is-primary" data-fn="showMaHangModal">Thêm mã hàng</button>
    </div>
</div>
