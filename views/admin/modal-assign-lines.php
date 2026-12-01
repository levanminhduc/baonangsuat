<div id="assignLinesModal" class="bns-dialog modal hidden" data-action="close-modal" data-target="assignLinesModal">
    <div class="bns-dialog-panel is-wide" role="dialog" aria-modal="true" aria-labelledby="assignLinesTitle">
        <div class="bns-dialog-head">
            <h2 id="assignLinesTitle" class="bns-dialog-title m-0">Gán LINE vào bộ mốc giờ</h2>
            <button type="button" class="bns-button is-icon" aria-label="Đóng" title="Đóng" data-action="close-modal" data-target="assignLinesModal">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
        </div>
        <form id="assignLinesForm" class="contents">
            <div class="bns-dialog-body">
                <input type="hidden" id="assignLinesPresetId" name="preset_id">
                <div class="bns-search">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg>
                    <input type="text" id="assignLinesSearch" class="bns-input" placeholder="Tìm LINE" aria-label="Tìm LINE">
                </div>
                <div id="unassignedLinesContainer" class="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3"></div>
            </div>
            <div class="bns-dialog-foot">
                <button type="button" class="bns-button is-ghost" data-action="close-modal" data-target="assignLinesModal">Hủy</button>
                <button type="submit" class="bns-button is-primary">Gán đã chọn</button>
            </div>
        </form>
    </div>
</div>
