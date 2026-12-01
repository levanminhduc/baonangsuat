import { api } from '../api.js';
import { escapeHtml, showToast, closeModal, showConfirmModal } from '../utils.js';
import { getState, setRouting, setSelectedMaHangId } from './state.js';
import { registerActions } from './actions.js';
import { renderRoutingMaHangList } from './ma-hang.js';

const ICON_EDIT = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"></path></svg>';
const ICON_DELETE = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"></path><path d="M8 6V4h8v2"></path><path d="M19 6l-1 14H6L5 6"></path><path d="M10 11v6M14 11v6"></path></svg>';
const ICON_TICK = '<svg class="inline-block size-4 text-primary" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Có"><path d="M5 12l5 5L20 7"></path></svg>';
const DASH = '<span class="text-(--bns-border-strong)" aria-label="Không">–</span>';

function flagCell(on, label) {
    return `<td class="is-center" data-label="${label}">${on ? ICON_TICK : DASH}</td>`;
}

export async function handleRoutingMaHangChange() {
    const state = getState();
    const maHangId = document.getElementById('routingMaHangSelect').value;
    const container = document.getElementById('routingTableContainer');
    const emptyHint = document.getElementById('routingEmpty');

    if (!maHangId) {
        container.classList.add('hidden');
        emptyHint.classList.remove('hidden');
        setSelectedMaHangId(null);
        renderRoutingMaHangList();
        return;
    }

    setSelectedMaHangId(parseInt(maHangId));
    renderRoutingMaHangList();
    const mh = state.maHang.find(m => m.id == state.selectedMaHangId);
    document.getElementById('routingTitle').textContent = mh ? `${mh.ma_hang}, ${mh.ten_hang}` : '';

    await loadRouting(state.selectedMaHangId);
    emptyHint.classList.add('hidden');
    container.classList.remove('hidden');
}

export function selectRoutingMaHang(maHangId) {
    const select = document.getElementById('routingMaHangSelect');
    select.value = String(maHangId);
    return handleRoutingMaHangChange();
}

export async function loadRouting(maHangId) {
    try {
        const response = await api('GET', `/admin/routing?ma_hang_id=${maHangId}`);
        if (response.success) {
            setRouting(response.data);
            renderRoutingTable();
        }
    } catch (error) {
        showToast('Lỗi tải routing', 'error');
    }
}

export function renderRoutingTable() {
    const state = getState();
    const tbody = document.querySelector('#routingTable tbody');
    document.getElementById('routingSub').textContent = `${state.routing.length} công đoạn.`;
    if (state.routing.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="is-empty">Chưa có công đoạn nào trong routing</td></tr>';
        return;
    }

    tbody.innerHTML = state.routing.map(r => `
        <tr data-fn="editRouting" data-args="[${r.id}]">
            <td class="is-muted is-hide-sm">${r.thu_tu}</td>
            <td class="is-title">${escapeHtml(r.ten_cong_doan)}</td>
            <td class="is-sub">${r.ma_line ? escapeHtml(r.ma_line) : 'Tất cả'}</td>
            ${flagCell(r.la_cong_doan_tinh_luy_ke == 1, 'Tính lũy kế')}
            ${flagCell(r.bat_buoc == 1, 'Bắt buộc')}
            <td class="is-muted is-hide-sm">${escapeHtml(r.ghi_chu || '')}</td>
            <td class="is-actions">
                <button type="button" class="bns-button is-icon" aria-label="Sửa dòng routing" title="Sửa" data-fn="editRouting" data-args="[${r.id}]">${ICON_EDIT}</button>
                <button type="button" class="bns-button is-icon is-danger max-sm:hidden" aria-label="Xóa dòng routing" title="Xóa" data-fn="deleteRouting" data-args="[${r.id}]">${ICON_DELETE}</button>
            </td>
        </tr>
    `).join('');
}

export function showRoutingModal(routingId = null) {
    const state = getState();
    if (!state.selectedMaHangId) {
        showToast('Vui lòng chọn mã hàng trước', 'error');
        return;
    }
    
    const modal = document.getElementById('routingModal');
    const title = document.getElementById('routingModalTitle');
    const form = document.getElementById('routingForm');
    const congDoanGroup = document.getElementById('routingCongDoanGroup');
    const congDoanSelect = document.getElementById('routingCongDoanSelect');
    const lineSelect = document.getElementById('routingLineSelect');
    const deleteBtn = document.getElementById('routingDeleteBtn');

    form.reset();
    document.getElementById('routingId').value = '';
    document.getElementById('routingMaHangId').value = state.selectedMaHangId;
    document.getElementById('routingBatBuoc').checked = true;
    document.getElementById('routingTinhLuyKe').checked = false;
    
    congDoanSelect.innerHTML = '<option value="">-- Chọn công đoạn --</option>' +
        state.congDoan.filter(cd => cd.is_active == 1).map(cd =>
            `<option value="${cd.id}">${escapeHtml(cd.ma_cong_doan)} - ${escapeHtml(cd.ten_cong_doan)}</option>`
        ).join('');
    
    lineSelect.innerHTML = '<option value="">-- Tất cả LINE --</option>' +
        state.lines.filter(l => l.is_active == 1).map(l =>
            `<option value="${l.id}">${escapeHtml(l.ma_line)} - ${escapeHtml(l.ten_line)}</option>`
        ).join('');
    
    if (routingId) {
        title.textContent = 'Sửa Routing';
        congDoanGroup.classList.add('hidden');
        deleteBtn.classList.remove('hidden');
        deleteBtn.dataset.args = JSON.stringify([Number(routingId)]);
        const r = state.routing.find(rt => rt.id == routingId);
        if (r) {
            document.getElementById('routingId').value = r.id;
            document.getElementById('routingThuTu').value = r.thu_tu;
            document.getElementById('routingLineSelect').value = r.line_id || '';
            document.getElementById('routingBatBuoc').checked = r.bat_buoc == 1;
            document.getElementById('routingTinhLuyKe').checked = r.la_cong_doan_tinh_luy_ke == 1;
            document.getElementById('routingGhiChu').value = r.ghi_chu || '';
        }
    } else {
        title.textContent = 'Thêm Công đoạn vào Routing';
        congDoanGroup.classList.remove('hidden');
        deleteBtn.classList.add('hidden');
        delete deleteBtn.dataset.args;
        const maxThuTu = state.routing.length > 0 ? Math.max(...state.routing.map(r => r.thu_tu)) : 0;
        document.getElementById('routingThuTu').value = maxThuTu + 1;
    }
    
    modal.classList.remove('hidden');
}

export function editRouting(routingId) {
    showRoutingModal(routingId);
}

export async function handleRoutingSubmit(e) {
    e.preventDefault();
    
    const state = getState();
    const routingId = document.getElementById('routingId').value;
    const ma_hang_id = parseInt(document.getElementById('routingMaHangId').value);
    const cong_doan_id = parseInt(document.getElementById('routingCongDoanSelect').value) || null;
    const thu_tu = parseInt(document.getElementById('routingThuTu').value);
    const line_id = document.getElementById('routingLineSelect').value || null;
    const bat_buoc = document.getElementById('routingBatBuoc').checked ? 1 : 0;
    const la_cong_doan_tinh_luy_ke = document.getElementById('routingTinhLuyKe').checked ? 1 : 0;
    const ghi_chu = document.getElementById('routingGhiChu').value.trim();
    
    try {
        let response;
        if (routingId) {
            response = await api('PUT', `/admin/routing/${routingId}`, { thu_tu, bat_buoc, la_cong_doan_tinh_luy_ke, line_id, ghi_chu });
        } else {
            if (!cong_doan_id) {
                showToast('Vui lòng chọn công đoạn', 'error');
                return;
            }
            response = await api('POST', '/admin/routing', { ma_hang_id, cong_doan_id, thu_tu, bat_buoc, la_cong_doan_tinh_luy_ke, line_id, ghi_chu });
        }
        
        if (response.success) {
            showToast(response.message, 'success');
            closeModal('routingModal');
            loadRouting(state.selectedMaHangId);
        } else {
            showToast(response.message, 'error');
        }
    } catch (error) {
        showToast('Lỗi lưu routing', 'error');
    }
}

export function deleteRouting(routingId) {
    const state = getState();
    showConfirmModal('Bạn có chắc muốn xóa công đoạn này khỏi routing?', async () => {
        try {
            const response = await api('DELETE', `/admin/routing/${routingId}`);
            if (response.success) {
                showToast(response.message, 'success');
                closeModal('routingModal');
                loadRouting(state.selectedMaHangId);
            } else {
                showToast(response.message, 'error');
            }
        } catch (error) {
            showToast('Lỗi xóa routing', 'error');
        }
        closeModal('confirmModal');
    });
}

export function bindEvents() {
    document.getElementById('addRoutingBtn').addEventListener('click', () => showRoutingModal());
    document.getElementById('routingForm').addEventListener('submit', handleRoutingSubmit);
    document.getElementById('routingMaHangSelect').addEventListener('change', handleRoutingMaHangChange);
    document.getElementById('routingMaHangSearch').addEventListener('input', renderRoutingMaHangList);
}

export function init() {
    bindEvents();
    renderRoutingMaHangList();
}

registerActions({ editRouting, deleteRouting, showRoutingModal, selectRoutingMaHang });
