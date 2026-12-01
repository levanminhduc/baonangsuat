<div id="import-historyTab" class="admin-tab-content">
    <div class="bns-toolbar">
        <p id="importHistorySummary" class="bns-toolbar-sub m-0">Lịch sử các lần import Excel.</p>
        <input type="date" id="historyDateFrom" class="bns-input w-[140px] max-sm:w-full" aria-label="Từ ngày">
        <input type="date" id="historyDateTo" class="bns-input w-[140px] max-sm:w-full" aria-label="Đến ngày">
        <div class="bns-search">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>
            <input type="search" id="historyUserSearch" class="bns-input" placeholder="Tìm người import" aria-label="Tìm người import" autocomplete="off">
        </div>
        <select id="historyStatusFilter" class="bns-select w-auto max-sm:w-full" aria-label="Trạng thái">
            <option value="">Tất cả trạng thái</option>
            <option value="success">Thành công</option>
            <option value="partial">Một phần</option>
            <option value="failed">Thất bại</option>
        </select>
    </div>

    <div class="bns-table-wrap">
        <table class="bns-table" id="importHistoryTable">
            <thead>
                <tr>
                    <th>Thời gian</th>
                    <th>File</th>
                    <th>Người thực hiện</th>
                    <th>Kết quả</th>
                    <th><span class="sr-only">Thao tác</span></th>
                </tr>
            </thead>
            <tbody></tbody>
        </table>
        <div id="importHistoryPagination" class="bns-table-foot"></div>
    </div>
</div>
