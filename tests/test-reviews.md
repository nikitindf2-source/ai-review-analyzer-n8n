# Review Analyzer Test Plan

This folder contains the deterministic MVP test data and expected results for the AI Review Analyzer project.

## Coverage

- Positive review
- Neutral review
- Mixed review
- Negative delivery complaint
- Negative support complaint
- Quality issue
- Refund request
- Pricing complaint
- Staff/service complaint
- Urgent escalation
- Spam/meaningless review
- Missing info / vague complaint

## How to Run

```bash
node tests/run-review-analyzer-tests.js
```

The runner compares the deterministic classifier output against `tests/expected-results.json`.

