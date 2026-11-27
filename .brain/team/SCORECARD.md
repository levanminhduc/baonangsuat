# Agent scorecard
<!-- /go cập nhật nhẹ sau mỗi lần chạy; /retro rà lại. Số cộng dồn qua mọi việc (F- và B-). -->

Runs counted: 5   Last update: 2026-11-27 (/go F-019)

| Agent | Model·effort | Steps | Done first try | Escalated away | Verifier blockers | Blockers / step | PLAN_ISSUE (valid/invalid) |
|---|---|---|---|---|---|---|---|
| chore | haiku·low | 5 | 3 | 2 | 0 | 0 | 1 / 0 |
| tester | sonnet·medium | 4 | 4 | 0 | 0 | 0 | — |
| implementer | sonnet·medium | 32 | 32 | 0 | 4 | 0.13 | — |
| implementer-high | sonnet·high | 2 | 2 | 0 | 0 | 0 | — |
| doc-writer | sonnet·medium | 4 | 4 | 0 | 0 | 0 | — |
| orchestrator [opus] steps | session | 18 | 17 | — | 2 | 0.11 | 1 / 0 |

| Team metric | Value |
|---|---|
| Runs PASS at verify round 1 | 2 / 5 |
| Avg verify rounds | 1.6 |
| Runs STOPPED / FAIL | 0 |
| Bugs traced back to a DONE feature (/fix ghi) | 0 |
| debugger: reproduced / asked | 0 / 0 |

## History (mỗi run một dòng)
| Run | Result | Verify rounds | Escalations | Notes |
|---|---|---|---|---|
| F-015 | PASS | 2 | 1 (verify R1 → implementer-high) | R1: timeout datchi (S2), smoke URL (S3), mất PO khi datchi chết (S5); lũy kế SUM mốc do spec sai, orchestrator sửa; verifier R2 treo → orchestrator soát |
| F-016 | PASS | 2 | 1 (verify R1 → orchestrator, 2 blocker 1–2 dòng) | R1: mất window.historyModule (S9 xoá global spec ghi giữ), login.js còn API_BASE riêng (không ghi Amended). Spec sai về layer(components), phát hiện nhờ so computed style. 25 bước, 0 leo thang khi chạy. |
| F-017 | PASS | 1 | 2 (S4 PLAN_ISSUE, S5 smoke lệch — chore → orchestrator, cả hai do spec) | Dọn kho + .gitattributes LF. chore S4 PLAN_ISSUE đúng (urls.txt có URL .scratch), S5 smoke 403→404 /includes (spec nói "không đổi hành vi" — sai). Chạy S3 trước vì reset --hard. |
| F-018 | PASS | 1 | 0 | JS một client/utils, bỏ window.*, CSP script-src 'self'. 0 leo thang, 0 blocker. Regex AC2 của spec bắt nhầm call site (orchestrator sửa test + Amended); spec sót `showLoading` riêng của charts.js (tester NOTICED, S4 Amended); doc-writer để lại câu cũ về login.js, orchestrator sửa. |
| F-019 | PASS | 2 | 1 (verify R1 → implementer-high) | CSS một nguồn token, một .hidden, CSP style-src 'self'. Dừng 1 lần ở S3 (PLAN_ISSUE hợp lệ: dist cũ không có !important cho .hidden — spec kiểm với source, không kiểm dist), người dùng duyệt lại rồi chạy tiếp. R1: ô danh sách rỗng mất căn giữa (utility thua specificity; bộ trạng thái đo thiếu danh sách rỗng). |
