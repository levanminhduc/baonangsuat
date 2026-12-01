import { api } from '../api.js';
import { escapeHtml, showToast, closeModal, showConfirmModal } from '../utils.js';
import { getState, setMaHang } from './state.js';
import { registerActions } from './actions.js';

export async function loadMaHang() {
    try {
        const response = await api('GET', '/admin/ma-hang');
        if (response.success) {
            setMaHang(response.data);
            renderMaHangTable();
            updateRoutingMaHangSelect();
        }
    } catch (error) {
        showToast('Lỗi tải danh sách mã hàng', 'error');
    }
}

const ICON_EDIT = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"></path></svg>';
const ICON_DELETE = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"></path><path d="M8 6V4h8v2"></path><path d="M19 6l-1 14H6L5 6"></path><path d="M10 11v6M14 11v6"></path></svg>';

function matchesSearch(term, ...values) {
    if (!term) return true;
    return values.some(v => String(v || '').toLowerCase().includes(term));
}

export function renderMaHangTable() {
    const state = getState();
    const tbody = document.querySelector('#maHangTable tbody');
    const term = document.getElementById('maHangSearch').value.trim().toLowerCase();
    const total = state.maHang.length;
    const active = state.maHang.filter(mh => mh.is_active == 1).length;
    const items = state.maHang.filter(mh => matchesSearch(term, mh.ma_hang, mh.ten_hang));
    document.getElementById('maHangSummary').textContent = `${total} mã hàng, ${active} đang dùng.`;
    document.getElementById('maHangFoot').textContent = `${items.length} dòng`;

    if (items.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="is-empty">${total === 0 ? 'Chưa có mã hàng nào' : 'Không có mã hàng phù hợp'}</td></tr>`;
        return;
    }

    tbody.innerHTML = items.map(mh => `
        <tr data-fn="editMaHang" data-args="[${mh.id}]">
            <td class="is-title">${escapeHtml(mh.ma_hang)}</td>
            <td class="is-sub">${escapeHtml(mh.ten_hang)}</td>
            <td class="is-side"><span class="bns-status ${mh.is_active == 1 ? 'is-on' : 'is-off'}">${mh.is_active == 1 ? 'Đang dùng' : 'Đã tắt'}</span></td>
            <td class="is-actions">
                <button type="button" class="bns-button is-icon" aria-label="Sửa mã hàng" title="Sửa" data-fn="editMaHang" data-args="[${mh.id}]">${ICON_EDIT}</button>
                <button type="button" class="bns-button is-icon is-danger max-sm:hidden" aria-label="Xóa mã hàng" title="Xóa" data-fn="deleteMaHang" data-args="[${mh.id}]">${ICON_DELETE}</button>
            </td>
        </tr>
    `).join('');
}

export function renderRoutingMaHangList() {
    const list = document.getElementById('routingMaHangList');
    if (!list) return;
    const state = getState();
    const search = document.getElementById('routingMaHangSearch');
    const term = search ? search.value.trim().toLowerCase() : '';
    const items = state.maHang.filter(mh => mh.is_active == 1 && matchesSearch(term, mh.ma_hang, mh.ten_hang));

    if (items.length === 0) {
        list.innerHTML = '<div class="p-4 text-center text-[13px] text-(--bns-muted)">Không có mã hàng phù hợp</div>';
        return;
    }

    list.innerHTML = items.map(mh => {
        const selected = mh.id == state.selectedMaHangId;
        return `<button type="button" class="flex min-h-13 w-full cursor-pointer flex-col items-start justify-center border-0 border-b border-solid border-(--bns-border) px-3.5 text-left ${selected ? 'bg-(--bns-primary-light)' : 'bg-transparent hover:bg-(--bns-hover)'}" data-fn="selectRoutingMaHang" data-args="[${mh.id}]" aria-current="${selected ? 'true' : 'false'}">
            <span class="text-[13.5px] font-semibold ${selected ? 'text-primary' : 'text-(--bns-fg)'}">${escapeHtml(mh.ma_hang)}</span>
            <span class="text-xs text-(--bns-muted)">${escapeHtml(mh.ten_hang)}</span>
        </button>`;
    }).join('');
}

export function updateRoutingMaHangSelect() {
    const state = getState();
    const select = document.getElementById('routingMaHangSelect');
    if (!select) return;

    select.innerHTML = '<option value="">-- Chọn mã hàng --</option>' +
        state.maHang.filter(mh => mh.is_active == 1).map(mh =>
            `<option value="${mh.id}">${escapeHtml(mh.ma_hang)} - ${escapeHtml(mh.ten_hang)}</option>`
        ).join('');
    if (state.selectedMaHangId) select.value = state.selectedMaHangId;
    renderRoutingMaHangList();
}

export function showMaHangModal(maHangId = null) {
    const state = getState();
    const modal = document.getElementById('maHangModal');
    const title = document.getElementById('maHangModalTitle');
    const form = document.getElementById('maHangForm');
    const isActiveGroup = document.getElementById('maHangIsActiveGroup');
    const deleteBtn = document.getElementById('maHangDeleteBtn');

    form.reset();
    document.getElementById('maHangId').value = '';
    
    if (maHangId) {
        title.textContent = 'Sửa Mã hàng';
        isActiveGroup.classList.remove('hidden');
        deleteBtn.classList.remove('hidden');
        deleteBtn.dataset.args = JSON.stringify([Number(maHangId)]);
        const mh = state.maHang.find(m => m.id == maHangId);
        if (mh) {
            document.getElementById('maHangId').value = mh.id;
            document.getElementById('maHangCode').value = mh.ma_hang;
            document.getElementById('tenHang').value = mh.ten_hang;
            document.getElementById('maHangIsActive').checked = mh.is_active == 1;
        }
    } else {
        title.textContent = 'Thêm Mã hàng mới';
        isActiveGroup.classList.add('hidden');
        deleteBtn.classList.add('hidden');
        delete deleteBtn.dataset.args;
    }
    
    modal.classList.remove('hidden');
}

export function editMaHang(maHangId) {
    showMaHangModal(maHangId);
}

export async function handleMaHangSubmit(e) {
    e.preventDefault();
    
    const maHangId = document.getElementById('maHangId').value;
    const ma_hang = document.getElementById('maHangCode').value.trim();
    const ten_hang = document.getElementById('tenHang').value.trim();
    const is_active = document.getElementById('maHangIsActive').checked ? 1 : 0;
    
    try {
        let response;
        if (maHangId) {
            response = await api('PUT', `/admin/ma-hang/${maHangId}`, { ma_hang, ten_hang, is_active });
        } else {
            response = await api('POST', '/admin/ma-hang', { ma_hang, ten_hang });
        }
        
        if (response.success) {
            showToast(response.message, 'success');
            closeModal('maHangModal');
            loadMaHang();
        } else {
            showToast(response.message, 'error');
        }
    } catch (error) {
        showToast('Lỗi lưu mã hàng', 'error');
    }
}

export function deleteMaHang(maHangId) {
    showConfirmModal('Bạn có chắc muốn xóa mã hàng này?', async () => {
        try {
            const response = await api('DELETE', `/admin/ma-hang/${maHangId}`);
            if (response.success) {
                showToast(response.message, 'success');
                closeModal('maHangModal');
                loadMaHang();
            } else {
                showToast(response.message, 'error');
            }
        } catch (error) {
            showToast('Lỗi xóa mã hàng', 'error');
        }
        closeModal('confirmModal');
    }, 'Xác nhận xóa', 'danger');
}

export function bindEvents() {
    document.getElementById('addMaHangBtn').addEventListener('click', () => showMaHangModal());
    document.getElementById('maHangForm').addEventListener('submit', handleMaHangSubmit);
    document.getElementById('maHangSearch').addEventListener('input', renderMaHangTable);
}

export function init() {
    bindEvents();
}

registerActions({ editMaHang, deleteMaHang, showMaHangModal });
