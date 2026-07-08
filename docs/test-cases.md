# Test Cases

## Goal

Validate that the deterministic MVP classifies reviews consistently and produces useful alerts.

## Test Scenarios

1. Positive review
2. Neutral review
3. Mixed review
4. Negative delivery complaint
5. Negative support complaint
6. Quality issue
7. Refund request
8. Pricing complaint
9. Staff or service complaint
10. Urgent escalation
11. Spam or meaningless review
12. Missing info or vague complaint

## Validation Checks

- Sentiment is assigned correctly
- Topics reflect the actual complaint or praise
- Issue type matches the review meaning
- Severity is stable and explainable
- Priority matches severity and urgency
- Summary is concise
- Suggested reply is useful and human-readable
- Action needed is actionable
- Logs are appended
- Telegram alerts appear only for negative or high severity reviews

## Pass Criteria

- The workflow updates the Google Sheet row
- The workflow appends a log row
- The workflow does not break on empty or vague input
- The workflow behaves consistently across repeated runs

