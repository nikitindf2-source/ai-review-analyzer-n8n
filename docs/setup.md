# Setup

This document describes a safe local setup without real secrets.

## Prerequisites

- n8n installed locally or on a server
- Google account with access to Google Sheets
- Google Service Account for spreadsheet access
- Telegram bot for alerts

## Google Sheets

Create a spreadsheet with two tabs:

- `reviews`
- `logs`

Add the required headers from `README.md` before importing sample data.

## Environment Variables

Use placeholders only in public files:

- `GOOGLE_SHEET_ID`
- `GOOGLE_SERVICE_ACCOUNT_EMAIL`
- `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_CHAT_ID`

## Import Workflow

1. Open n8n.
2. Import `workflows/ai-review-analyzer-mvp.json`.
3. Set your Google Sheets credential.
4. Set your Telegram credential or bot token path.
5. Update the sheet ID placeholder with your own spreadsheet ID.

## Test with Sample Reviews

1. Load `examples/sample-reviews.csv` into the `reviews` tab.
2. Keep the output columns empty before the first run.
3. Execute the workflow.
4. Verify that rows are updated and logs are appended.
5. Confirm that negative or severe reviews produce Telegram alerts.

## Security

- Do not commit `.secrets/`
- Do not paste private keys into docs
- Do not publish real customer review data

