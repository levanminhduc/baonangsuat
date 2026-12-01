import { escapeHtml } from '../utils.js';

const CLOSE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 18L18 6M6 6l12 12"></path></svg>';

export function formatFileSize(bytes) {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

export function formatDateTime(dateString) {
    if (!dateString) return { date: 'N/A', time: '' };
    const date = new Date(dateString);
    return {
        date: date.toLocaleDateString('vi-VN'),
        time: date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    };
}

export function importSummary(item) {
    const maHang = (Number(item.ma_hang_da_tao) || 0) + (Number(item.ma_hang_da_cap_nhat) || 0);
    const congDoan = Number(item.cong_doan_da_tao) || 0;
    const parts = [];
    if (maHang > 0) parts.push(`${maHang} mã hàng`);
    if (congDoan > 0) parts.push(`${congDoan} công đoạn`);
    return parts.length > 0 ? parts.join(', ') : 'Không có thay đổi';
}

export function statusMeta(status) {
    switch (status) {
        case 'success': return { text: 'Thành công', cls: 'is-on' };
        case 'partial': return { text: 'Một phần', cls: 'is-warn' };
        case 'failed': return { text: 'Thất bại', cls: 'is-error' };
        default: return { text: 'Không rõ', cls: '' };
    }
}

function displayUser(item) {
    return item.ho_ten || item.import_boi || '';
}

function historyRow(item) {
    const meta = statusMeta(item.trang_thai);
    const time = formatDateTime(item.import_luc);
    const title = item.ho_ten ? `${item.ho_ten} (${item.import_boi})` : item.import_boi;
    return `
        <tr>
            <td class="is-sub max-sm:order-2" data-label="Thời gian">${escapeHtml(time.date)} ${escapeHtml(time.time)}</td>
            <td class="is-title max-sm:order-1" title="${escapeHtml(item.ten_file)}">${escapeHtml(item.ten_file)}</td>
            <td class="is-hide-sm" title="${escapeHtml(title || '')}">${escapeHtml(displayUser(item))}</td>
            <td class="max-sm:order-3"><span class="bns-status ${meta.cls}">${escapeHtml(importSummary(item))}</span></td>
            <td class="is-actions"><button type="button" class="bns-button is-ghost" data-fn="viewImportDetail" data-args="[${Number(item.id)}]">Chi tiết</button></td>
        </tr>
    `;
}

export function renderHistoryRows(data) {
    if (!data || data.length === 0) {
        return '<tr><td colspan="5" class="is-empty">Chưa có lịch sử import nào</td></tr>';
    }
    return data.map(historyRow).join('');
}

export function renderPaginationHtml(pagination) {
    const { page, total_pages, total } = pagination;
    const summary = `<span class="flex-1">Tổng: ${Number(total)} bản ghi</span>`;
    if (total_pages <= 1) return summary;

    let pagesHtml = '';
    for (let i = 1; i <= total_pages; i++) {
        if (i === 1 || i === total_pages || (i >= page - 2 && i <= page + 2)) {
            const cls = i === page ? 'is-primary' : 'is-ghost';
            pagesHtml += `<button type="button" data-fn="loadImportHistory" data-args="[${i}]" class="bns-button ${cls}">${i}</button>`;
        } else if (i === page - 3 || i === page + 3) {
            pagesHtml += '<span class="px-1">...</span>';
        }
    }

    return `
        ${summary}
        <div class="flex items-center gap-1">
            <button type="button" data-fn="loadImportHistory" data-args="[${page - 1}]" ${page <= 1 ? 'disabled' : ''} class="bns-button is-ghost">Trước</button>
            ${pagesHtml}
            <button type="button" data-fn="loadImportHistory" data-args="[${page + 1}]" ${page >= total_pages ? 'disabled' : ''} class="bns-button is-ghost">Sau</button>
        </div>
    `;
}

function statCell(label, value) {
    return `
        <div class="rounded-sm border border-(--bns-border) p-3">
            <div class="text-xs text-(--bns-muted)">${label}</div>
            <div class="text-xl font-semibold">${value}</div>
        </div>
    `;
}

function maHangTable(list) {
    return `
        <div class="bns-table-wrap max-h-56 overflow-y-auto">
            <table class="bns-table">
                <thead><tr><th>Mã hàng</th><th>Tên hàng</th><th>Trạng thái</th><th class="is-num">Công đoạn</th></tr></thead>
                <tbody>
                    ${list.map(mh => `
                        <tr>
                            <td class="is-title">${escapeHtml(mh.ma_hang)}</td>
                            <td class="is-sub">${escapeHtml(mh.ten_hang || '')}</td>
                            <td class="is-side"><span class="bns-status ${mh.is_new ? 'is-on' : ''}">${mh.is_new ? 'Mới' : 'Cập nhật'}</span></td>
                            <td class="is-num is-hide-sm">${Number(mh.cong_doan_count) || 0}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function section(title, count, body) {
    return `
        <div>
            <h4 class="m-0 mb-2 text-[13px] font-semibold">${title} (${count})</h4>
            ${body}
        </div>
    `;
}

function detailSections(detail) {
    const chiTiet = detail.chi_tiet || { ma_hang: [], cong_doan_moi: [] };
    const maHangList = chiTiet.ma_hang || [];
    const congDoanMoi = chiTiet.cong_doan_moi || [];
    const errors = detail.loi || [];
    let html = '';
    if (maHangList.length > 0) {
        html += section('Chi tiết mã hàng', maHangList.length, maHangTable(maHangList));
    }
    if (congDoanMoi.length > 0) {
        const chips = congDoanMoi.map(cd => `<span class="rounded-sm border border-(--bns-border) px-2 py-1 text-[13px]">${escapeHtml(cd.ten_cong_doan)}</span>`).join('');
        html += section('Công đoạn mới được tạo', congDoanMoi.length, `<div class="flex flex-wrap gap-2">${chips}</div>`);
    }
    if (errors.length > 0) {
        const rows = errors.map(err => `
            <div class="border-l-2 border-danger bg-(--bns-error-bg) px-3 py-2 text-[13px]">
                <span class="font-medium">${escapeHtml(err.sheet_name || 'N/A')}</span>
                <span class="mx-1 text-(--bns-muted)">|</span>
                ${escapeHtml(err.message || 'Lỗi không xác định')}
            </div>
        `).join('');
        html += section('Lỗi khi phân tích', errors.length, `<div class="max-h-32 space-y-2 overflow-y-auto">${rows}</div>`);
    }
    return html;
}

export function renderDetailPanel(detail) {
    const meta = statusMeta(detail.trang_thai);
    const time = formatDateTime(detail.import_luc);
    const title = detail.ho_ten ? `${detail.ho_ten} (${detail.import_boi})` : detail.import_boi;

    return `
        <div class="bns-dialog-panel is-wide" role="dialog" aria-modal="true" aria-labelledby="importHistoryDetailTitle">
            <div class="bns-dialog-head">
                <h2 id="importHistoryDetailTitle" class="bns-dialog-title m-0">Chi tiết import #${Number(detail.id)}</h2>
                <button type="button" class="bns-button is-icon" aria-label="Đóng" title="Đóng" data-fn="closeImportHistoryModal" data-args="[]">${CLOSE_ICON}</button>
            </div>
            <div class="bns-dialog-body">
                <div class="grid grid-cols-4 gap-4 text-[13px] max-sm:grid-cols-2">
                    <div><div class="text-(--bns-muted)">File</div><div class="font-medium break-words">${escapeHtml(detail.ten_file)}</div><div class="text-xs text-(--bns-muted)">${formatFileSize(detail.kich_thuoc_file)}</div></div>
                    <div><div class="text-(--bns-muted)">Người import</div><div class="font-medium" title="${escapeHtml(title || '')}">${escapeHtml(displayUser(detail))}</div></div>
                    <div><div class="text-(--bns-muted)">Thời gian</div><div class="font-medium">${escapeHtml(time.date)} ${escapeHtml(time.time)}</div><div class="text-xs text-(--bns-muted)">${Number(detail.thoi_gian_xu_ly_ms) || 0}ms</div></div>
                    <div><div class="text-(--bns-muted)">Trạng thái</div><div class="bns-status ${meta.cls}">${escapeHtml(meta.text)}</div></div>
                </div>
                <div class="grid grid-cols-4 gap-3 max-sm:grid-cols-2">
                    ${statCell('Mã hàng mới', detail.ma_hang_da_tao || 0)}
                    ${statCell('Mã hàng cập nhật', detail.ma_hang_da_cap_nhat || 0)}
                    ${statCell('Công đoạn mới', detail.cong_doan_da_tao || 0)}
                    ${statCell('Routing (+/-)', `+${detail.routing_da_tao || 0} / -${detail.routing_da_xoa || 0}`)}
                </div>
                ${detailSections(detail)}
            </div>
            <div class="bns-dialog-foot">
                <button type="button" class="bns-button" data-fn="closeImportHistoryModal" data-args="[]">Đóng</button>
            </div>
        </div>
    `;
}
