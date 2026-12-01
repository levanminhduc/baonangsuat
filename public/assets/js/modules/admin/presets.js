import { api } from '../api.js';
import { escapeHtml, showToast, closeModal, showConfirmModal, showLoading, hideLoading } from '../utils.js';
import { getState, setPresets, setCurrentPresetDetail, setAssignedLines } from './state.js';
import { registerActions } from './actions.js';
import { renderAssignedLinesSection, bindPresetLinesEvents } from './preset-lines.js';

const ICON_CHECK = '<svg class="inline size-4 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Mặc định"><path d="M5 12l5 5L20 7"></path></svg>';
const ICON_COPY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="1"></rect><path d="M5 15V5a1 1 0 0 1 1-1h10"></path></svg>';
const ICON_EDIT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>';
const ICON_DELETE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"></path><path d="M8 6V4h8v2"></path><path d="M19 6l-1 14H6L5 6"></path></svg>';
const SUMMARY_TAIL = 'LINE chưa gán bộ riêng sẽ dùng bộ mặc định của ca.';
const MAX_LINE_NAMES = 3;

let summaryRun = 0;

export async function loadPresets() {
    try {
        const response = await api('GET', '/moc-gio-sets');
        if (response.success) {
            setPresets(response.data);
            renderPresetsTable();
        }
    } catch (error) {
        showToast('Lỗi tải danh sách preset', 'error');
    }
}

function presetLinesText(preset) {
    if (preset.is_default == 1) return 'Mọi LINE chưa gán riêng';
    const count = Number(preset.line_count) || 0;
    return count > 0 ? `${count} LINE` : 'Chưa gán LINE';
}

function presetRowHtml(preset) {
    const id = Number(preset.id);
    const name = escapeHtml(preset.ten_set);
    const active = preset.is_active == 1;
    const caText = [preset.ma_ca, preset.ten_ca].filter(Boolean).join(', ');
    return `
        <tr>
            <td class="is-title"><button type="button" class="text-left font-semibold hover:underline cursor-pointer" data-fn="viewPresetDetail" data-args="[${id}]">${name}</button></td>
            <td class="is-sub">${escapeHtml(caText)}</td>
            <td class="is-muted" data-label="Các mốc" data-preset-moc="${id}">${Number(preset.moc_gio_count) || 0} mốc</td>
            <td class="is-muted" data-label="LINE áp dụng" data-preset-lines="${id}">${escapeHtml(presetLinesText(preset))}</td>
            <td class="is-center is-hide-sm">${preset.is_default == 1 ? ICON_CHECK : '<span class="text-[var(--bns-border-strong)]" aria-label="Không phải mặc định">–</span>'}</td>
            <td class="is-side"><span class="bns-status ${active ? 'is-on' : 'is-off'}">${active ? 'Đang dùng' : 'Đã tắt'}</span></td>
            <td class="is-actions">
                <button type="button" class="bns-button is-icon" data-fn="showCopyPresetModal" data-args="[${id}]" aria-label="Sao chép bộ ${name}" title="Sao chép bộ ${name}">${ICON_COPY}</button>
                <button type="button" class="bns-button is-icon" data-fn="editPreset" data-args="[${id}]" aria-label="Sửa bộ ${name}" title="Sửa bộ ${name}">${ICON_EDIT}</button>
                <button type="button" class="bns-button is-icon is-danger max-sm:hidden" data-fn="deletePreset" data-args="[${id}]" aria-label="Xóa bộ ${name}" title="Xóa bộ ${name}">${ICON_DELETE}</button>
            </td>
        </tr>`;
}

function mocRangeText(mocGio) {
    const sorted = [...mocGio].sort((a, b) => a.thu_tu - b.thu_tu);
    if (sorted.length === 0) return '0 mốc';
    const first = String(sorted[0].gio).slice(0, 5);
    const last = String(sorted[sorted.length - 1].gio).slice(0, 5);
    return `${sorted.length} mốc, ${first} đến ${last}`;
}

function lineNamesText(lines) {
    if (lines.length === 0) return 'Chưa gán LINE';
    const names = lines.slice(0, MAX_LINE_NAMES).map(l => l.ma_line).join(', ');
    return lines.length > MAX_LINE_NAMES ? `${names} và ${lines.length - MAX_LINE_NAMES} LINE khác` : names;
}

async function hydratePresetSummary(preset, run) {
    const id = Number(preset.id);
    const [detail, lines] = await Promise.all([
        api('GET', `/moc-gio-sets/${id}`),
        preset.is_default == 1 ? Promise.resolve(null) : api('GET', `/moc-gio-sets/${id}/lines`)
    ]);
    if (run !== summaryRun) return;
    const mocCell = document.querySelector(`[data-preset-moc="${id}"]`);
    if (mocCell && detail.success) mocCell.textContent = mocRangeText(detail.data.moc_gio || []);
    const lineCell = document.querySelector(`[data-preset-lines="${id}"]`);
    if (lineCell && lines && lines.success) lineCell.textContent = lineNamesText(lines.data || []);
}

async function hydratePresetSummaries(presets) {
    const run = ++summaryRun;
    for (const preset of presets) {
        if (run !== summaryRun) return;
        try {
            await hydratePresetSummary(preset, run);
        } catch (error) {
            continue;
        }
    }
}

export function renderPresetsTable() {
    const state = getState();
    const tbody = document.querySelector('#presetsTable tbody');
    if (!tbody) return;

    const summary = document.getElementById('presetsSummary');
    if (summary) summary.textContent = `${state.presets.length} bộ mốc giờ. ${SUMMARY_TAIL}`;

    if (state.presets.length === 0) {
        summaryRun++;
        tbody.innerHTML = '<tr><td colspan="7" class="is-empty">Chưa có bộ mốc giờ nào. Nhấn "Thêm bộ mốc giờ" để tạo.</td></tr>';
        return;
    }

    tbody.innerHTML = state.presets.map(presetRowHtml).join('');
    hydratePresetSummaries(state.presets);
}

export function showPresetModal(presetId = null) {
    const state = getState();
    const modal = document.getElementById('presetModal');
    if (!modal) return;
    
    const title = document.getElementById('presetModalTitle');
    const form = document.getElementById('presetForm');
    const isActiveGroup = document.getElementById('presetIsActiveGroup');
    const caSelect = document.getElementById('presetCaSelect');
    const deleteBtn = document.getElementById('presetDeleteBtn');

    form.reset();
    document.getElementById('presetId').value = '';
    
    caSelect.innerHTML = '<option value="">-- Chọn ca --</option>' +
        state.caList.map(ca =>
            `<option value="${ca.id}">${escapeHtml(ca.ma_ca)} - ${escapeHtml(ca.ten_ca)}</option>`
        ).join('');
    
    if (presetId) {
        title.textContent = 'Sửa bộ mốc giờ';
        isActiveGroup.classList.remove('hidden');
        deleteBtn.classList.remove('hidden');
        deleteBtn.dataset.args = JSON.stringify([Number(presetId)]);
        const preset = state.presets.find(p => p.id == presetId);
        if (preset) {
            document.getElementById('presetId').value = preset.id;
            document.getElementById('presetTenSet').value = preset.ten_set;
            document.getElementById('presetCaSelect').value = preset.ca_id;
            document.getElementById('presetIsDefault').checked = preset.is_default == 1;
            document.getElementById('presetIsActive').checked = preset.is_active == 1;
        }
    } else {
        title.textContent = 'Thêm bộ mốc giờ';
        isActiveGroup.classList.add('hidden');
        deleteBtn.classList.add('hidden');
        delete deleteBtn.dataset.args;
    }
    
    modal.classList.remove('hidden');
}

export function editPreset(presetId) {
    showPresetModal(presetId);
}

export async function handlePresetSubmit(e) {
    e.preventDefault();
    
    const state = getState();
    const presetId = document.getElementById('presetId').value;
    const ten_set = document.getElementById('presetTenSet').value.trim();
    const ca_id = parseInt(document.getElementById('presetCaSelect').value);
    const is_default = document.getElementById('presetIsDefault').checked ? 1 : 0;
    const is_active = document.getElementById('presetIsActive')?.checked ? 1 : 0;
    
    if (!ten_set || !ca_id) {
        showToast('Vui lòng nhập đầy đủ thông tin', 'error');
        return;
    }
    
    showLoading();
    try {
        let response;
        if (presetId) {
            response = await api('PUT', `/moc-gio-sets/${presetId}`, { ten_set, is_default, is_active });
        } else {
            response = await api('POST', '/moc-gio-sets', { ca_id, ten_set, is_default });
        }
        
        if (response.success) {
            showToast(response.message, 'success');
            closeModal('presetModal');
            
            const caInfo = state.caList.find(c => c.id == ca_id) || { ma_ca: '', ten_ca: '' };
            
            if (is_default === 1) {
                state.presets.forEach(p => {
                    if (p.ca_id == ca_id) {
                        p.is_default = 0;
                    }
                });
            }

            if (presetId) {
                const index = state.presets.findIndex(p => p.id == presetId);
                if (index !== -1) {
                    state.presets[index] = {
                        ...state.presets[index],
                        ten_set,
                        ca_id,
                        ma_ca: caInfo.ma_ca,
                        ten_ca: caInfo.ten_ca,
                        is_default,
                        is_active
                    };
                    
                    if (state.currentPresetDetail && state.currentPresetDetail.id == presetId) {
                        state.currentPresetDetail.ten_set = ten_set;
                        document.getElementById('presetDetailTitle').textContent = `Chi tiết: ${ten_set}`;
                    }
                }
            } else {
                const newId = response.data?.id || response.id; 
                
                const newPreset = response.data && typeof response.data === 'object' && response.data.ten_set ? response.data : {
                    id: newId,
                    ten_set,
                    ca_id,
                    ma_ca: caInfo.ma_ca,
                    ten_ca: caInfo.ten_ca,
                    is_default,
                    is_active: 1
                };
                
                if (!newPreset.ma_ca) newPreset.ma_ca = caInfo.ma_ca;
                if (!newPreset.ten_ca) newPreset.ten_ca = caInfo.ten_ca;

                state.presets.push(newPreset);
            }
            
            renderPresetsTable();
        } else {
            showToast(response.message, 'error');
        }
    } catch (error) {
        console.error(error);
        showToast('Lỗi lưu preset', 'error');
    } finally {
        hideLoading();
    }
}

export function deletePreset(presetId) {
    const state = getState();
    showConfirmModal('Bạn có chắc muốn xóa preset này?', async () => {
        showLoading();
        try {
            const response = await api('DELETE', `/moc-gio-sets/${presetId}`);
            if (response.success) {
                showToast(response.message, 'success');
                closeModal('presetModal');

                const index = state.presets.findIndex(p => p.id == presetId);
                if (index !== -1) {
                    state.presets.splice(index, 1);
                }
                renderPresetsTable();
                
                if (state.currentPresetDetail && state.currentPresetDetail.id == presetId) {
                    closeModal('presetDetailModal');
                    setCurrentPresetDetail(null);
                }
            } else {
                showToast(response.message, 'error');
            }
        } catch (error) {
            showToast('Lỗi xóa preset', 'error');
        } finally {
            hideLoading();
        }
        closeModal('confirmModal');
    });
}

export async function viewPresetDetail(presetId) {
    try {
        const [presetResponse, linesResponse] = await Promise.all([
            api('GET', `/moc-gio-sets/${presetId}`),
            api('GET', `/moc-gio-sets/${presetId}/lines`)
        ]);
        
        if (presetResponse.success) {
            setCurrentPresetDetail(presetResponse.data);
            setAssignedLines(linesResponse.success ? linesResponse.data : []);
            renderPresetDetailModal();
        } else {
            showToast(presetResponse.message, 'error');
        }
    } catch (error) {
        showToast('Lỗi tải chi tiết preset', 'error');
    }
}

export function renderPresetDetailModal() {
    const state = getState();
    const modal = document.getElementById('presetDetailModal');
    if (!modal || !state.currentPresetDetail) return;
    
    document.getElementById('presetDetailTitle').textContent = `Chi tiết: ${state.currentPresetDetail.ten_set}`;
    
    const mocGioContainer = document.getElementById('presetMocGioList');
    if (mocGioContainer) {
        const mocGios = state.currentPresetDetail.moc_gio || [];
        if (mocGios.length === 0) {
            mocGioContainer.innerHTML = '<p class="w-full text-[13px] text-[var(--bns-muted)]">Chưa có mốc giờ nào được thiết lập. Vui lòng thêm mốc giờ trong phần quản lý Mốc giờ.</p>';
        } else {
            mocGios.sort((a, b) => a.thu_tu - b.thu_tu);

            mocGioContainer.innerHTML = mocGios.map(mg => `
                <div class="flex items-center gap-2 rounded-xs border border-[var(--bns-border)] px-2.5 py-1 text-[13px]">
                    <span class="font-semibold">${escapeHtml(mg.gio)}</span>
                    <span class="text-[var(--bns-muted)]" title="Phút lũy kế">${Number(mg.so_phut_hieu_dung_luy_ke)} phút</span>
                </div>
            `).join('');
        }
    }
    
    renderAssignedLinesSection();
    
    modal.classList.remove('hidden');
}

export function bindEvents() {
    const presetForm = document.getElementById('presetForm');
    if (presetForm) {
        presetForm.addEventListener('submit', handlePresetSubmit);
    }
    
    ['addPresetBtn', 'addPresetBtnMobile'].forEach(id => {
        const btn = document.getElementById(id);
        if (btn) btn.addEventListener('click', () => showPresetModal());
    });

    bindPresetLinesEvents(renderPresetsTable);
}

export function init() {
    bindEvents();
}

registerActions({ viewPresetDetail, editPreset, deletePreset });
