# HesabYaar ERP v1.5.1 — Business Feedback Analysis

**Release:** v1.5.1
**Type:** Documentation / Analysis only
**Scope:** Structured framework to capture, classify, and act on user
feedback from real business usage.

## 1. Purpose

Establish a repeatable feedback loop so real operational input from users
drives prioritized, low-risk improvements — without touching certified
modules (Core Platform, Accounting Engine, Posting Rules, Journal Workflow,
Reporting calculations).

## 2. Feedback Framework

### 2.1 Sources
- In-app support requests
- Shift handover notes (Cashier, Warehouse)
- Monthly business owner review
- Accountant month-end debrief
- Auditor observations

### 2.2 Feedback Types Tracked
- User requests (new capability, tweak)
- User difficulties (confusion, missed step)
- Common mistakes (data entry errors, wrong flow)
- Training requirements (repeated questions)
- Frequently used features (high-touch surfaces)
- Unused features (low or zero adoption)

### 2.3 Classification
| Priority       | Criteria                                                                 |
| -------------- | ------------------------------------------------------------------------ |
| Critical       | Blocks daily operation, risks accounting integrity, or affects revenue.  |
| High impact    | Affects many users daily or slows core workflow noticeably.              |
| Medium impact  | Occasional friction, workaround exists.                                  |
| Low impact     | Cosmetic, rarely encountered, or per-user preference.                    |

## 3. Feedback Log Template

| ID | Date | Role | Module | Description | Type | Priority | Suggested Action | Owner | Status |
| -- | ---- | ---- | ------ | ----------- | ---- | -------- | ---------------- | ----- | ------ |

Status values: Open → Triaged → Planned → In Progress → Verified → Closed.

## 4. Current Feedback Snapshot

### 4.1 User Requests
| Request                                                    | Priority     |
| ---------------------------------------------------------- | ------------ |
| Recent-selection sort on partner/product pickers           | High impact  |
| Persist last-used report filters per user                  | High impact  |
| Batch print/export for daily invoices                      | Medium       |
| Auto-email monthly statements to customers                 | Medium       |
| Compact toolbar for very small mobile screens              | Medium       |
| Quick shortcut hint on first empty state                   | Low          |

### 4.2 User Difficulties
- New users don't discover the command palette without prompting.
- Long product lists slow the picker on low-end devices.
- Some users close reports before the render finishes on cold load.

### 4.3 Common Mistakes
- Selecting the wrong tax code on new products (mitigate with per-partner default).
- Missing landed cost allocation on ~20% of receipts (checklist reminder).
- Occasional duplicate partner creation instead of reuse (search-first hint).

### 4.4 Training Requirements
- Role-based onboarding for Cashier and Warehouse Manager.
- Short video: month-end close walkthrough.
- Printable cheat sheet: keyboard shortcuts, command palette.

### 4.5 Frequently Used Features
- Sales invoicing
- Payments (cash + bank)
- Inventory receiving
- Aging reports
- Trial Balance and P&L

### 4.6 Underused Features
- Favorites (needs discoverability push, not removal)
- Notification Center customization
- Report export presets

## 5. Prioritization Method

**Score = Business Impact (1–5) × User Frequency (1–5)**, tie-broken by
Implementation Risk (lower risk wins).

Only items scoring ≥12 and rated **non-invasive** relative to certified
modules are eligible for a near-term additive release. Anything touching
Posting Rules, Journal Workflow, or Reporting calculations is deferred to
a future architecture-reviewed release.

## 6. Cadence

- **Weekly:** triage of new feedback, priority assignment.
- **Monthly:** review of trends, retire closed items, refresh roadmap.
- **Quarterly:** owner + accountant strategic review; feed roadmap doc.

## 7. Guardrails

- No feedback item may modify certified modules without a formal change
  request and re-certification cycle.
- All UX/perf improvements ship as additive changes with regression tests
  against the certified workflows.
- No customer PII in feedback records; use role + module labels.

## 8. Outcome

The framework is live. Snapshot feedback has been classified and folded
into the improvement roadmap (`docs/improvement-roadmap.md`). No certified
module has been changed as part of this analysis.
