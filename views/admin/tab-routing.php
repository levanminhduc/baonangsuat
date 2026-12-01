<div id="routingTab" class="admin-tab-content">
    <div class="flex flex-col gap-4 sm:flex-row">
        <aside class="flex w-full shrink-0 flex-col self-start rounded-sm border border-(--bns-border) bg-(--bns-surface) sm:w-75">
            <div class="border-b border-(--bns-border) p-2.5 max-sm:hidden">
                <label class="bns-search w-full">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M21 21l-4.3-4.3"></path></svg>
                    <input type="search" id="routingMaHangSearch" class="bns-input" placeholder="Tìm mã hàng" aria-label="Tìm mã hàng" autocomplete="off">
                </label>
            </div>
            <div class="p-2.5 sm:hidden">
                <select id="routingMaHangSelect" class="bns-select" aria-label="Chọn mã hàng">
                    <option value="">-- Chọn mã hàng --</option>
                </select>
            </div>
            <div id="routingMaHangList" class="max-h-[60vh] overflow-y-auto max-sm:hidden"></div>
        </aside>
        <section class="flex min-w-0 flex-1 flex-col gap-4">
            <p id="routingEmpty" class="bns-form-hint">Chọn một mã hàng để xem routing.</p>
            <div id="routingTableContainer" class="flex flex-col gap-4 hidden">
                <div class="flex items-end gap-2.5">
                    <div class="flex min-w-0 flex-1 flex-col">
                        <h3 id="routingTitle" class="m-0 text-xl font-semibold leading-snug text-(--bns-fg)"></h3>
                        <span id="routingSub" class="text-[13px] text-(--bns-muted)"></span>
                    </div>
                    <button type="button" id="addRoutingBtn" class="bns-button is-primary max-sm:hidden">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"></path></svg>
                        Thêm công đoạn
                    </button>
                </div>
                <div class="bns-table-wrap">
                    <table class="bns-table" id="routingTable">
                        <thead>
                            <tr>
                                <th>STT</th>
                                <th>Công đoạn</th>
                                <th>LINE</th>
                                <th class="is-center">Tính lũy kế</th>
                                <th class="is-center">Bắt buộc</th>
                                <th>Ghi chú</th>
                                <th><span class="sr-only">Thao tác</span></th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
                <div class="bns-bottom-bar">
                    <button type="button" class="bns-button is-primary" data-fn="showRoutingModal">Thêm công đoạn</button>
                </div>
            </div>
        </section>
    </div>
</div>
