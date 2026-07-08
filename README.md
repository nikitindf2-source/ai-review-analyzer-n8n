# AI Review Analyzer

AI-powered customer review analysis automation for n8n, Google Sheets, and Telegram alerts.

## Problem

Small businesses receive reviews across Google, booking platforms, forms, and chat channels. Negative feedback can stay hidden, urgent complaints can be missed, and managers often spend time reading each review manually instead of focusing on action.

## Solution

This workflow reads customer reviews from Google Sheets, classifies sentiment and issue type, assigns severity and priority, writes the analysis back to the sheet, appends processing logs, and sends Telegram alerts for negative or high-priority reviews.

## Workflow Overview

Google Sheets `reviews` tab -> n8n workflow -> Normalize Review -> Sentiment Classifier -> Topic Extractor -> Issue Detector -> Priority Score -> Google Sheets writeback -> logs append -> Telegram alert for negative or high severity reviews

## Tech Stack

- n8n
- Google Sheets
- Google Service Account
- Telegram Bot API
- JavaScript Code nodes
- Deterministic classifier stub
- JSON Schema validation

## Google Sheets Structure

### `reviews` tab

| Column | Purpose |
| --- | --- |
| `review_id` | Unique review ID |
| `created_at` | Review timestamp |
| `source` | Review source |
| `customer_name` | Customer name |
| `rating` | Star rating |
| `review_text` | Raw review text |
| `sentiment` | Analysis output |
| `topics` | Detected topics |
| `issue_type` | Detected issue type |
| `severity` | Severity level |
| `priority` | Priority level |
| `summary` | Short human-readable summary |
| `suggested_reply` | Suggested response |
| `action_needed` | Recommended action |
| `processed` | Processing flag |
| `processed_at` | Processing time |
| `error` | Error message if any |

### `logs` tab

| Column | Purpose |
| --- | --- |
| `timestamp` | Log time |
| `review_id` | Related review |
| `step` | Workflow step |
| `status` | Step status |
| `message` | Human-readable log message |
| `raw_data` | Debug payload |

## Classification Output

The deterministic MVP returns:

- `sentiment`
- `topics`
- `issue_type`
- `severity`
- `priority`
- `summary`
- `suggested_reply`
- `action_needed`
- `risk_flags`
- `confidence`

## Sample Result

Example output for a negative delivery complaint:

- sentiment: `negative`
- topics: `delivery`
- issue_type: `delay`
- severity: `high`
- priority: `high`
- action_needed: `Reply and escalate to operations`

## Setup Overview

1. Install n8n locally or on a server.
2. Create a Google Sheet with `reviews` and `logs` tabs.
3. Share the sheet with the Google Service Account email.
4. Create a Telegram bot and note the chat ID.
5. Add environment variables locally or in n8n credentials.
6. Import the workflow JSON.
7. Run the workflow on sample reviews first.

## Security Notes

- Do not commit `.secrets/`
- Do not commit private keys
- Do not commit Telegram bot tokens
- Do not store real customer reviews in public sample files
- Use placeholders in public docs

## Portfolio Value

This project demonstrates practical automation for customer experience operations. It shows how to turn unstructured review text into actionable triage, prioritization, and alerts using a lightweight and auditable n8n workflow.

## Roadmap

- Replace the deterministic stub with a real LLM classifier
- Add webhook intake from review forms and support channels
- Add escalation routing to Slack or email
- Add dashboard reporting and trend summaries
- Add multilingual review support
- Add human review approval for critical alerts

