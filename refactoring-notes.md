@'
# Assignment 6 — Refactoring Notes

## 1. Original code smells

The original implementation contained the following issues:

### RF-01 — Duplicated date calculation
- Date-difference calculations were repeated across `src/format.js` and `src/week.js`.
- The milliseconds-per-hour conversion was hard-coded.
- This made date calculations harder to maintain consistently.

### RF-02 — Long and complex report function
- `buildMaintenanceReport()` in `src/report.js` was 81 lines long.
- ESLint reported 44 statements and a complexity of 17.
- Counting requests, calculating priorities, sorting, and formatting were all handled in one function.

### RF-03 — Hard-coded policy values
- Status sorting ranks and display labels were embedded in `src/report.js`.
- Priority thresholds (72 and 24 hours) and priority ranks (3, 2, 1) were hard-coded.
- The overdue threshold was also hard-coded in `src/week.js`.
- These values represent business rules and should be maintained separately from report logic.

### RF-04 — Unclear names and mixed decision logic
- The original report function used short identifiers such as `d`, `n`, and `x`.
- Priority decisions were embedded directly in conditional statements.
- These names and conditions made the code less self-explanatory.

## 2. Refactoring changes

### RF-01 — Shared date helper
- Added `hoursBetween()` in `src/format.js`.
- Updated `hoursSince()` to reuse the shared helper.
- Updated `src/week.js` to use `hoursBetween()`.
- Extracted the milliseconds-per-hour value into a named constant.

### RF-02 — Function decomposition
- Split report generation into smaller functions:
  - `countRequests()`
  - `getPriority()`
  - `buildReportItems()`
  - `sortReportItems()`
  - `formatReportItems()`
  - `formatReport()`
- Kept `buildMaintenanceReport()` as the main coordinator.

### RF-03 — Policy extraction
- Created `src/policy.js`.
- Moved status ranks, status labels, priority thresholds, priority ranks, and overdue threshold into named constants.
- Updated `src/report.js` and `src/week.js` to import these values.

### RF-04 — Naming and readability
- Replaced unclear variable names with descriptive names such as `reportItems`, `ageInHours`, and `reportDateTime`.
- Extracted `isHighPriority()` and `isMediumPriority()` predicates.
- Preserved the original priority precedence: high priority takes precedence over medium priority.

## 3. Verification

The following checks were performed after the refactoring stages:

- `npm test` — all 4 tests passed.
- `npm run lint` — final result: 0 warnings and 0 errors.
- `npm start` — generated report remained unchanged.
- `Compare-Object` was used to compare each refactored CLI report against `evidence/baseline-cli.txt`; no differences were reported.

## 4. Evidence

The `evidence/` directory contains:

- Baseline lint, test, and CLI output.
- RF-01 lint, test, and CLI output.
- RF-02 lint, test, and CLI output.
- RF-03 lint, test, and CLI output.
- RF-04 lint, test, and CLI output.

## 5. Behavior preservation

The refactoring focused on code structure, naming, and policy separation. The sample maintenance report remained identical to the original baseline output.
'@ | Set-Content -Encoding utf8 refactoring-notes.md