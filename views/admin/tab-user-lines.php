<div id="user-linesTab" class="admin-tab-content">
    <div class="bns-toolbar">
        <p id="userLinesSummary" class="bns-toolbar-sub m-0">Một người có thể phụ trách nhiều LINE.</p>
        <select id="userLineFilterLine" class="bns-select w-[180px] max-sm:w-full" aria-label="Lọc theo LINE">
            <option value="">Tất cả LINE</option>
        </select>
        <div class="bns-search">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>
            <input type="search" id="userLinesSearch" class="bns-input" placeholder="Tìm mã nhân viên hoặc họ tên" aria-label="Tìm mã nhân viên hoặc họ tên" autocomplete="off">
        </div>
        <button type="button" id="addUserLineBtn" class="bns-button is-primary">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"></path></svg>
            Gán LINE
        </button>
    </div>
    <div class="bns-table-wrap">
        <table class="bns-table" id="userLinesTable">
            <thead>
                <tr>
                    <th>Mã NV</th>
                    <th>Họ tên</th>
                    <th>Mã LINE</th>
                    <th>Tên LINE</th>
                    <th><span class="sr-only">Thao tác</span></th>
                </tr>
            </thead>
            <tbody></tbody>
        </table>
        <div class="bns-table-foot" id="userLinesFoot"></div>
    </div>
    <div class="bns-bottom-bar">
        <button type="button" id="addUserLineBarBtn" class="bns-button is-primary">Gán LINE</button>
    </div>
</div>
