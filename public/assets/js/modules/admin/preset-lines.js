import { api } from '../api.js';
import { escapeHtml, showToast, closeModal, showConfirmModal, showLoading, hideLoading } from '../utils.js';
import { getState, setAssignedLines } from './state.js';
import { registerActions } from './actions.js';

let onLinesChanged = () => {};

function assignedLineRowHtml(line, presetId) {
    return `
        <tr>
            <td class="is-title">${escapeHtml(line.ma_line)}</td>
            <td class="is-sub">${escapeHtml(line.ten_line)}</td>
            <td class="is-actions">
                <button type="button" class="bns-button is-ghost is-danger" data-fn="unassignLine" data-args="[${Number(presetId)}, ${Number(line.line_id)}]">Bỏ gán</button>
            </td>
        </tr>`;
}

export function renderAssignedLinesSection() {
    const state = getState();
    const linesContainer = document.getElementById('presetAssignedLines');
    if (!linesContainer) return;

    if (state.assignedLines.length === 0) {
        linesContainer.innerHTML = '<div class="bns-table-wrap"><p class="m-0 px-4 py-8 text-center text-[13px] text-[var(--bns-muted)]">Chưa có LINE nào được gán. Dùng nút "Gán thêm LINE" để thêm.</p></div>';
    } else {
        linesContainer.innerHTML = `
            <div class="bns-table-wrap">
                <table class="bns-table">
                    <thead>
                        <tr>
                            <th scope="col">Mã LINE</th>
                            <th scope="col">Tên LINE</th>
                            <th scope="col"><span class="sr-only">Thao tác</span></th>
                        </tr>
                    </thead>
                    <tbody>${state.assignedLines.map(line => assignedLineRowHtml(line, state.currentPresetDetail.id)).join('')}</tbody>
                </table>
                <div class="bns-table-foot">${state.assignedLines.length} LINE</div>
            </div>
        `;
    }
}

export async function showAssignLinesModal(presetId) {
    const state = getState();
    const preset = state.presets.find(p => p.id == presetId);
    if (!preset) return;
    
    try {
        const response = await api('GET', `/moc-gio-sets/unassigned-lines?ca_id=${preset.ca_id}`);
        if (response.success) {
            const unassignedLines = response.data;
            const modal = document.getElementById('assignLinesModal');
            if (!modal) return;
            
            document.getElementById('assignLinesPresetId').value = presetId;
            document.getElementById('assignLinesTitle').textContent = `Gán LINE cho: ${preset.ten_set}`;
            
            const searchInput = document.getElementById('assignLinesSearch');
            if (searchInput) searchInput.value = '';
            
            const container = document.getElementById('unassignedLinesContainer');
            if (unassignedLines.length === 0) {
                container.innerHTML = '<p class="col-span-full py-4 text-center text-[13px] text-[var(--bns-muted)]">Không có LINE nào chưa được gán hoặc tất cả đã được gán</p>';
            } else {
                container.innerHTML = unassignedLines.map(line => `
                    <label class="checkbox-item flex cursor-pointer items-center gap-3 rounded-xs border border-[var(--bns-border)] p-3 hover:bg-[var(--bns-hover)]">
                        <input type="checkbox" name="line_ids" value="${Number(line.id)}" class="bns-check">
                        <span class="flex min-w-0 flex-col">
                            <span class="truncate text-[13.5px] font-semibold">${escapeHtml(line.ma_line)}</span>
                            <span class="truncate text-xs text-[var(--bns-muted)]">${escapeHtml(line.ten_line)}</span>
                        </span>
                    </label>
                `).join('');
            }
            
            modal.classList.remove('hidden');
        } else {
            showToast(response.message, 'error');
        }
    } catch (error) {
        showToast('Lỗi tải danh sách LINE', 'error');
    }
}

export async function handleAssignLines(e) {
    e.preventDefault();
    
    const state = getState();
    const presetId = document.getElementById('assignLinesPresetId').value;
    const checkboxes = document.querySelectorAll('#unassignedLinesContainer input[name="line_ids"]:checked');
    const line_ids = Array.from(checkboxes).map(cb => parseInt(cb.value));
    
    if (line_ids.length === 0) {
        showToast('Vui lòng chọn ít nhất một LINE', 'error');
        return;
    }
    
    showLoading();
    try {
        const response = await api('POST', `/moc-gio-sets/${presetId}/lines`, { line_ids });
        if (response.success) {
            showToast(response.message, 'success');
            closeModal('assignLinesModal');
            
            const newLines = state.lines
                .filter(l => line_ids.includes(Number(l.id)))
                .map(l => ({ line_id: Number(l.id), ma_line: l.ma_line, ten_line: l.ten_line }));
            
            const currentIds = new Set(state.assignedLines.map(l => Number(l.line_id)));
            const linesToAdd = newLines.filter(l => !currentIds.has(l.line_id));
            
            setAssignedLines([...state.assignedLines, ...linesToAdd]);
            renderAssignedLinesSection();
            onLinesChanged();
        } else {
            showToast(response.message, 'error');
        }
    } catch (error) {
        showToast('Lỗi gán LINE', 'error');
    } finally {
        hideLoading();
    }
}

export function unassignLine(presetId, lineId) {
    const state = getState();
    showConfirmModal('Bạn có chắc muốn bỏ gán LINE này?', async () => {
        showLoading();
        try {
            const response = await api('DELETE', `/moc-gio-sets/${presetId}/lines`, { line_ids: [lineId] });
            if (response.success) {
                showToast(response.message, 'success');
                
                setAssignedLines(state.assignedLines.filter(l => Number(l.line_id) !== Number(lineId)));
                renderAssignedLinesSection();
                onLinesChanged();
            } else {
                showToast(response.message, 'error');
            }
        } catch (error) {
            showToast('Lỗi bỏ gán LINE', 'error');
        } finally {
            hideLoading();
        }
        closeModal('confirmModal');
    });
}

export function showCopyPresetModal(presetId) {
    const state = getState();
    const preset = state.presets.find(p => p.id == presetId);
    if (!preset) return;
    
    const modal = document.getElementById('copyPresetModal');
    if (!modal) return;
    
    document.getElementById('copyPresetSourceId').value = presetId;
    document.getElementById('copyPresetNewName').value = `${preset.ten_set} (Copy)`;
    
    modal.classList.remove('hidden');
}

export async function handleCopyPreset(e, renderPresetsTable) {
    e.preventDefault();
    
    const state = getState();
    const source_set_id = parseInt(document.getElementById('copyPresetSourceId').value);
    const ten_set = document.getElementById('copyPresetNewName').value.trim();
    
    if (!ten_set) {
        showToast('Vui lòng nhập tên preset mới', 'error');
        return;
    }
    
    showLoading();
    try {
        const response = await api('POST', '/moc-gio-sets/copy', { source_set_id, ten_set });
        if (response.success) {
            showToast(response.message, 'success');
            closeModal('copyPresetModal');
            
            const sourcePreset = state.presets.find(p => p.id == source_set_id);
            
            const newId = response.data?.id || response.id;
            
            const newPreset = response.data && typeof response.data === 'object' && response.data.ten_set ? response.data : {
                id: newId,
                ten_set,
                ca_id: sourcePreset ? sourcePreset.ca_id : null,
                ma_ca: sourcePreset ? sourcePreset.ma_ca : '',
                ten_ca: sourcePreset ? sourcePreset.ten_ca : '',
                is_default: 0,
                is_active: 1
            };
            
            if (!newPreset.ma_ca && sourcePreset) newPreset.ma_ca = sourcePreset.ma_ca;
            if (!newPreset.ten_ca && sourcePreset) newPreset.ten_ca = sourcePreset.ten_ca;
            
            state.presets.push(newPreset);
            renderPresetsTable();
        } else {
            showToast(response.message, 'error');
        }
    } catch (error) {
        showToast('Lỗi copy preset', 'error');
    } finally {
        hideLoading();
    }
}

export function bindPresetLinesEvents(renderPresetsTable) {
    onLinesChanged = renderPresetsTable;
    const assignLinesForm = document.getElementById('assignLinesForm');
    if (assignLinesForm) {
        assignLinesForm.addEventListener('submit', handleAssignLines);
    }
    
    const copyPresetForm = document.getElementById('copyPresetForm');
    if (copyPresetForm) {
        copyPresetForm.addEventListener('submit', (e) => handleCopyPreset(e, renderPresetsTable));
    }

    const assignLinesSearch = document.getElementById('assignLinesSearch');
    if (assignLinesSearch) {
        assignLinesSearch.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase().trim();
            const items = document.querySelectorAll('#unassignedLinesContainer .checkbox-item');
            items.forEach(item => {
                const text = item.textContent.toLowerCase();
                if (text.includes(term)) {
                    item.classList.remove('hidden');
                } else {
                    item.classList.add('hidden');
                }
            });
        });
    }
}

registerActions({ showAssignLinesModal, unassignLine, showCopyPresetModal });
