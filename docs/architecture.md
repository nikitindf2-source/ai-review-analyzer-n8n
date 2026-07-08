# Architecture

## Components

- Google Sheets as the input and output store
- n8n as the orchestration layer
- JavaScript Code nodes for normalization and deterministic analysis
- Telegram for alert delivery
- Optional future LLM provider for richer classification

## Data Flow

1. Reviews are read from the `reviews` tab.
2. Each row is normalized to standard fields.
3. The classifier analyzes sentiment, topics, issue type, severity, and priority.
4. The result is written back to Google Sheets.
5. A log row is appended to the `logs` tab.
6. If the review is negative or high severity, Telegram receives an alert.

## Workflow Stages

### 1. Normalize Review

Standardizes text, rating, source, and customer fields. It also protects downstream logic from missing values and inconsistent formatting.

### 2. Sentiment Classifier

Uses a deterministic stub that combines rating, complaint signals, positive signals, urgency words, and context phrases.

### 3. Topic Extractor

Detects major themes such as delivery, support, refund, quality, price, staff, product, booking, and spam/other.

### 4. Issue Detector

Maps the review to a business issue type such as `delay`, `poor_service`, `refund_request`, or `quality_issue`.

### 5. Priority Score

Converts sentiment and severity into a stable priority:

- `urgent`
- `high`
- `medium`
- `low`
- `none`

### 6. Google Sheets Writeback

Writes the analysis fields back to the source row.

### 7. Logs Append

Captures processing step, status, and message for auditability.

### 8. Telegram Alert

Triggers only for negative or high severity cases so managers can react quickly.

## Classifier Design

The deterministic stub avoids one-word matching only. It combines:

- rating strength
- repeated complaint signals
- topic context
- urgency language
- escalation language
- spam or meaningless content detection

This keeps the MVP stable for portfolio demos while still behaving like a real triage system.

## Scoring and Priority Logic

The score is intentionally simple and explainable:

- severe negative complaints get the highest score
- urgent escalation language increases priority
- mixed reviews remain medium if the negative signal is limited
- positive reviews usually remain low or none
- spam gets filtered into `none` or the lowest actionable level

## Error Handling

- Missing review text is handled as vague or incomplete input.
- Empty or spam-like content is flagged.
- Processing errors are written to the `error` column and to logs.
- The workflow should continue processing other reviews when one row fails.

## Alerting Logic

Telegram alerts are sent when:

- sentiment is `negative`
- severity is `high` or `urgent`
- or a review indicates escalation risk

## Future Real LLM Integration

The current stub can later be replaced with a real LLM node that returns JSON matching the schema in `schemas/review-analysis.schema.json`.

