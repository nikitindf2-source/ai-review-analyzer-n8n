# AI Review Analyzer Real Runtime Test Report

Project: `B:\ai-review-analyzer-n8n`

Test date/time: `2026-07-08 18:21 MSK`

## Status

- n8n import: PASS
- Google Sheets connection: PASS
- Telegram connection: PASS
- Test sheet name: PASS
- Reviews tested: 12
- Reviews writeback: PASS
- Logs append: PASS
- Telegram alerts: PASS
- Expected results match: PASS
- Secrets stayed out of repo: PASS
- Workflow re-exported: NO
- Git commit performed: NO

## Runtime Notes

- The test used a locally configured shared spreadsheet and a `reviews` tab created for the smoke test.
- Google Sheet ID omitted from this report.
- Credentials were stored in local n8n only.
- The workflow was executed end-to-end through local n8n CLI against the live Google Sheets and Telegram integrations.

## What Was Verified

- `Google Sheets - Read Reviews` returned the 12 sample review rows.
- The deterministic classifier produced the expected `sentiment`, `topics`, `issue_type`, `severity`, `priority`, and `action_needed` values.
- The writeback step updated the sheet rows successfully.
- The log append step executed successfully.
- Telegram alerts were sent only for `high` / `urgent` reviews.
- Positive, neutral, and spam reviews did not alert.

## Sample Telegram Alert

```text
Negative review detected

Customer: David
Source: Google Reviews
Rating: 1/5

Topics: delivery, support
Severity: high
Priority: high

Summary:
Negative review requiring follow-up.

Suggested action:
Sorry for the issue. Please share more details so we can help.
```

## Issues Found

- The initial runtime sheet setup included a temporary header-marker row.
- The analyzer workflow was updated locally to filter that row out before processing.
- Telegram routing was tightened so only `high` / `urgent` rows are alerted.

## Issues Fixed

- Seeded the `reviews` sheet with 12 sample rows.
- Removed the temporary header-marker row from the sheet.
- Verified the final workflow run processes exactly 12 sample reviews.
- Verified the final workflow run sends Telegram alerts only for the expected negative/high-severity cases.

## Remaining Issues

- Logs contain entries from the smoke-test iterations, which is acceptable for this runtime evidence run.
- No GUI screenshots were captured; evidence comes from CLI execution output and readback workflow output.

## Manual Evidence

- Bootstrap workflow execution that created the `reviews` tab.
- Bootstrap workflow execution that seeded the 12 sample reviews.
- Cleanup workflow execution that removed the header-marker row.
- Analyzer workflow execution that processed the 12 reviews and sent Telegram alerts only for the negative/high-severity cases.
- Readback workflow execution that showed the final sheet state matching `tests/expected-results.json`.

## Final Recommendation

READY FOR PORTFOLIO POLISH

Reason: the runtime pipeline works end-to-end in local n8n, writes back to Google Sheets, appends logs, and limits Telegram alerts to the intended high-risk reviews.
