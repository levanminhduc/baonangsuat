import { escapeHtml } from '../utils.js';

function statCell(label, value, tone = '') {
    return `
        <div class="rounded-sm border border-(--bns-border) bg-white p-3">
            <div class="text-xs text-(--bns-muted)">${label}</div>
            <div class="text-xl font-semibold ${tone}">${value}</div>
        </div>
    `;
}

function renderStats(stats) {
    const withReports = stats.total_ma_hang_with_reports > 0
        ? statCell('Có báo cáo', stats.total_ma_hang_with_reports, 'text-warning')
        : '';
    return `
        ${statCell('Sheet', stats.total_sheets || 0, 'text-primary')}
        ${statCell('Mã hàng mới', stats.total_ma_hang_new || 0, 'text-success')}
        ${statCell('Mã hàng cũ', stats.total_ma_hang_existing || 0)}
        ${withReports}
        ${statCell('Công đoạn mới', stats.total_cong_doan_new || 0, 'text-success')}
        ${statCell('Công đoạn cũ', stats.total_cong_doan_existing || 0)}
        ${statCell('Routing mới', stats.total_routing_new || 0, 'text-primary')}
    `;
}

function renderErrors(errors) {
    return errors.map(err => `
        <div class="border-l-2 border-danger bg-(--bns-error-bg) px-3 py-2">
            <div class="flex flex-col gap-1 sm:flex-row sm:items-baseline">
                <span class="whitespace-nowrap text-[13px] font-semibold text-danger">${escapeHtml(err.sheet_name)}</span>
                <span class="self-start rounded-sm border border-(--bns-border) bg-white px-1.5 py-0.5 font-mono text-xs text-(--bns-muted) sm:self-auto">${escapeHtml(err.cell || 'N/A')}</span>
                <span class="text-[13px]">${escapeHtml(err.message)}</span>
            </div>
        </div>
    `).join('');
}

function reportsTable(reports) {
    return `
        <div class="bns-table-wrap mt-2">
            <table class="bns-table">
                <thead><tr><th>Ngày</th><th>Line</th><th>Ca</th><th>Trạng thái</th></tr></thead>
                <tbody>
                    ${reports.map(rep => `
                        <tr>
                            <td class="is-title">${escapeHtml(rep.ngay_bao_cao)}</td>
                            <td class="is-sub">${escapeHtml(rep.ten_line)}</td>
                            <td class="is-hide-sm">${escapeHtml(rep.ma_ca)}</td>
                            <td class="is-side">${escapeHtml(rep.trang_thai_label || rep.trang_thai_display || rep.trang_thai)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function activeReportsHtml(check) {
    return `
        <div class="mt-3 border-l-2 border-primary bg-(--bns-primary-light) px-3 py-2">
            <p class="m-0 text-[13px] font-semibold">Có báo cáo đang sử dụng</p>
            <p class="m-0 mt-1 text-xs">${escapeHtml(check.message)} Các báo cáo này sẽ giữ nguyên routing cũ (không bị ảnh hưởng).</p>
            <details class="mt-2">
                <summary class="cursor-pointer text-xs font-medium text-primary">Xem danh sách báo cáo</summary>
                ${reportsTable(check.blocking_reports || [])}
            </details>
        </div>
    `;
}

function warningHtml(message, reportStats) {
    const stats = reportStats ? `
        <div class="mt-2 flex gap-3 text-xs">
            <span>Tổng: ${reportStats.total_reports} báo cáo</span>
            <span class="font-medium text-danger">Đã chốt: ${reportStats.locked_reports}</span>
            <span class="text-(--bns-muted)">Nháp: ${reportStats.draft_reports}</span>
        </div>
    ` : '';
    return `
        <div class="mt-3 border-l-2 border-warning bg-(--bns-warning-bg) px-3 py-2">
            <p class="m-0 text-[13px] font-semibold">Cảnh báo</p>
            <p class="m-0 mt-1 text-xs">${escapeHtml(message)}</p>
            ${stats}
        </div>
    `;
}

function dinhMucHtml(list) {
    if (list.length === 0) return '';
    const chips = list.map(dm => dm.line_id
        ? `<span class="rounded-sm border border-(--bns-border) px-1.5 py-0.5">${escapeHtml(dm.ma_line)}: LĐ ${dm.so_lao_dong} · CTNS ${dm.ctns}</span>`
        : `<span class="rounded-sm border border-(--bns-border) px-1.5 py-0.5 text-(--bns-muted)" title="Không có LINE tương ứng trong hệ thống, không lưu">LINE ${escapeHtml(dm.line_label)}: LĐ ${dm.so_lao_dong} · CTNS ${dm.ctns} (bỏ qua)</span>`
    ).join('');
    return `<div class="mt-2 flex flex-wrap gap-2 text-xs">${chips}</div>`;
}

function congDoanHtml(list) {
    if (list.length === 0) return '';
    return `
        <details class="mt-3 rounded-sm border border-(--bns-border)">
            <summary class="cursor-pointer select-none px-3 py-2 text-[13px] font-medium text-primary">Xem chi tiết công đoạn</summary>
            <div class="max-h-60 overflow-y-auto px-3 pb-2">
                ${list.map((cd, idx) => `
                    <div class="flex items-start justify-between gap-2 border-b border-(--bns-border) py-2 text-[13px] last:border-0">
                        <div class="flex gap-2">
                            <span class="w-5 shrink-0 text-right text-xs text-(--bns-muted)">${idx + 1}.</span>
                            <span class="break-words">${escapeHtml(cd.ten_cong_doan)}</span>
                        </div>
                        <span class="whitespace-nowrap text-xs ${cd.is_new ? 'font-medium text-success' : 'text-(--bns-muted)'}">${escapeHtml(cd.ma_cong_doan)} ${cd.is_new ? '(Mới)' : ''}</span>
                    </div>
                `).join('')}
            </div>
        </details>
    `;
}

function itemHtml(item) {
    const hasActive = item.has_active_reports || false;
    const hasWarning = item.has_warning || false;
    const congDoanList = item.cong_doan_list || [];
    const newCount = congDoanList.filter(cd => cd.is_new).length;
    const existingCount = congDoanList.length - newCount;
    const border = hasActive ? 'border-primary' : (hasWarning ? 'border-warning' : 'border-(--bns-border)');
    const extra = hasActive && item.active_reports_check
        ? activeReportsHtml(item.active_reports_check)
        : (hasWarning ? warningHtml(item.warning_message || '', item.report_stats || null) : '');

    return `
        <div class="rounded-sm border ${border} bg-white p-4">
            <div class="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                <div class="min-w-0 flex-1">
                    <div class="flex flex-wrap items-center gap-3">
                        <span class="truncate text-base font-semibold" title="${escapeHtml(item.ma_hang)}">${escapeHtml(item.ma_hang)}</span>
                        <span class="bns-status ${item.is_new ? 'is-on' : ''}">${item.is_new ? 'Mới' : 'Cập nhật'}</span>
                        ${hasActive || hasWarning ? '<span class="bns-status is-warn">Cần xem lại</span>' : ''}
                    </div>
                    <p class="m-0 mt-1 truncate text-[13px] text-(--bns-muted)" title="${escapeHtml(item.ten_hang || '')}">${escapeHtml(item.ten_hang || '')}</p>
                </div>
                <span class="max-w-[150px] shrink-0 self-start truncate text-xs text-(--bns-muted)" title="Sheet: ${escapeHtml(item.sheet_name)}">Sheet: ${escapeHtml(item.sheet_name)}</span>
            </div>
            ${extra}
            <div class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-(--bns-border) pt-3 text-[13px]">
                <span class="font-medium">${congDoanList.length} công đoạn</span>
                ${newCount > 0 ? `<span class="text-xs font-medium text-success">+${newCount} mới</span>` : ''}
                ${existingCount > 0 ? `<span class="text-xs text-(--bns-muted)">${existingCount} có sẵn</span>` : ''}
            </div>
            ${dinhMucHtml(item.dinh_muc_list || [])}
            ${congDoanHtml(congDoanList)}
        </div>
    `;
}

function showActiveReportsNotice(listContainer, total) {
    const el = document.createElement('div');
    el.className = 'mb-3 border-l-2 border-warning bg-(--bns-warning-bg) px-3 py-2 text-[13px]';
    el.textContent = `Có ${total} mã hàng đang có báo cáo sử dụng. Các báo cáo này sẽ giữ nguyên routing cũ (dùng snapshot, không bị ảnh hưởng).`;
    listContainer.before(el);
}

export function renderPreview(response) {
    const previewSection = document.getElementById('importPreviewSection');
    const errorsContainer = document.getElementById('importErrors');
    const errorsListContainer = document.getElementById('importErrorsList');
    const previewListContainer = document.getElementById('importPreviewList');
    const confirmBtn = document.getElementById('importConfirmBtn');

    previewSection.classList.remove('hidden');
    document.getElementById('importStats').innerHTML = renderStats(response.stats || {});

    const errors = response.errors || [];
    errorsContainer.classList.toggle('hidden', errors.length === 0);
    errorsListContainer.innerHTML = renderErrors(errors);

    const data = response.data || [];
    if (data.length === 0) {
        previewListContainer.innerHTML = '<p class="m-0 py-4 text-center text-[13px] text-(--bns-muted)">Không có dữ liệu hợp lệ để import</p>';
        confirmBtn.disabled = true;
        return;
    }

    confirmBtn.disabled = false;
    if (response.has_active_reports) {
        showActiveReportsNotice(previewListContainer, response.stats?.total_ma_hang_with_reports || 0);
    }
    previewListContainer.innerHTML = data.map(itemHtml).join('');
}
