# HesabYaar ERP — Improvement Roadmap (post v1.5.1)

**Basis:** Real production usage review (v1.5.1) + business feedback analysis.
**Constraint:** Certified modules — Core Platform v1.0.0, Accounting Engine,
Financial Reporting Engine v1.0.1, Enterprise Navigation & UX v1.1.1 —
remain **frozen**. All roadmap items are additive or non-invasive.

## 1. Required Improvements (near-term, additive)

Non-invasive UX/perf improvements eligible for a future minor release.

| # | Item                                                  | Area        | Risk |
| - | ----------------------------------------------------- | ----------- | ---- |
| 1 | Recent-selection sort on partner & product pickers    | UX          | Low  |
| 2 | Persist last-used report filters per user             | UX          | Low  |
| 3 | Command palette hint on first empty state             | UX          | Low  |
| 4 | Compact toolbar variant for viewports ≤360px          | UX          | Low  |
| 5 | Product picker virtualization for catalogs >5k SKUs   | Performance | Low  |
| 6 | Cold-render prewarm for heaviest reports              | Performance | Low  |
| 7 | Batch print/export queue for daily invoices           | UX          | Low  |
| 8 | Onboarding tour surfacing shortcuts and favorites     | UX          | Low  |

None modify Posting Rules, Journal Workflow, or Reporting calculations.

## 2. Nice-to-Have Improvements

| # | Item                                                        | Area          |
| - | ----------------------------------------------------------- | ------------- |
| 1 | Auto-email monthly statements to customers                  | Automation    |
| 2 | Per-partner default tax and payment method                  | UX            |
| 3 | Landed cost checklist reminder on receiving                 | Data quality  |
| 4 | Report export presets per user                              | Reporting UX  |
| 5 | Notification Center customization surfaced in settings      | UX            |
| 6 | Role-based quick-start guides & printable cheat sheets      | Documentation |

## 3. Future Modules (v2 candidates — not implemented now)

Roadmap only. Each requires its own design, security review, and
certification cycle. None to be introduced in this release.

### 3.1 POS
- Fast in-store sales flow, cash drawer + receipt printer support.
- Offline-tolerant queue that syncs to the certified accounting engine.

### 3.2 CRM
- Lead → opportunity → quote pipeline linked to Sales.
- Activity timeline on partners; segmentation and mailing lists.

### 3.3 HR & Payroll
- Employee records, contracts, attendance.
- Payroll runs posted to GL via the certified posting layer.
- Local statutory deductions configurable per company.

### 3.4 Mobile App
- Managers: dashboards, approvals, notifications.
- Warehouse: receiving, transfers, stock counts via barcode.
- Sales: quotes and invoices on the go.

### 3.5 AI Assistant
- Natural-language queries over reports (read-only).
- Anomaly hints (unusual expenses, aging spikes).
- Assisted data entry (partner match, tax suggestion).
- Strictly non-authoritative — accounting engine remains source of truth.

### 3.6 Automation
- Rule-based workflows (approvals, recurring invoices, reminders).
- Scheduled report delivery.
- Threshold-based alerts (low stock, overdue receivables).

### 3.7 Advanced Analytics
- Prebuilt KPI dashboards (margin, turnover, aging, cash runway).
- Configurable pivots on read-only replicas.
- Export to BI tools.

## 4. Guardrails for All Future Work

- Certified modules stay frozen. Any change requires a formal change
  request and full re-certification.
- All additive features must ship with regression coverage against the
  certified workflows.
- Security: RLS, `has_role`, company/branch isolation preserved.
- Performance guardrails: Dashboard <1.5s, reports <2s, search <200ms,
  API p95 <500ms.
- Data integrity: Trial Balance must remain balanced under every new flow.

## 5. Sequencing Suggestion

1. **v1.6.x (UX/perf pack)** — items 1–8 from §1.
2. **v1.7.x (Automation & documentation)** — items from §2.
3. **v2.0 (Module expansion)** — begin with POS and Mobile App, then CRM.
4. **v2.x** — HR & Payroll, Advanced Analytics, AI Assistant, deeper Automation.

## 6. Status

Roadmap approved as advisory. No code changes shipped in v1.5.1.
HesabYaar ERP remains **Production Ready Certified** and stable for
continuous business operation.
