<div id="presetDetailModal" class="bns-dialog modal hidden" data-action="close-modal" data-target="presetDetailModal">
    <div class="bns-dialog-panel is-wide" role="dialog" aria-modal="true" aria-labelledby="presetDetailTitle">
        <div class="bns-dialog-head">
            <h2 id="presetDetailTitle" class="bns-dialog-title m-0">Chi tiết bộ mốc giờ</h2>
            <button type="button" class="bns-button is-icon" aria-label="Đóng" title="Đóng" data-action="close-modal" data-target="presetDetailModal">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
        </div>
        <div class="bns-dialog-body">
            <section>
                <h3 class="m-0 mb-3 text-[15px] font-semibold">Mốc giờ thiết lập</h3>
                <div id="presetMocGioList" class="flex flex-wrap gap-2"></div>
            </section>
            <section>
                <div class="mb-3 flex items-center justify-between gap-3">
                    <h3 class="m-0 text-[15px] font-semibold">LINE áp dụng</h3>
                    <button type="button" class="bns-button is-primary" data-action="show-assign-lines">Gán thêm LINE</button>
                </div>
                <div id="presetAssignedLines"></div>
            </section>
        </div>
        <div class="bns-dialog-foot">
            <button type="button" class="bns-button" data-action="close-modal" data-target="presetDetailModal">Đóng</button>
        </div>
    </div>
</div>
