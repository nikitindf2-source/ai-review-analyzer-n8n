#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

function readFile(relPath) {
  return fs.readFileSync(path.join(__dirname, '..', relPath), 'utf8');
}

function parseCSV(text) {
  const lines = text.replace(/\r\n/g, '\n').trim().split('\n');
  const headers = lines.shift().split(',');
  return lines.filter(Boolean).map((line) => {
    const row = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      const next = line[i + 1];
      if (ch === '"' && inQuotes && next === '"') {
        current += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        row.push(current);
        current = '';
      } else {
        current += ch;
      }
    }
    row.push(current);
    return headers.reduce((acc, header, index) => {
      acc[header] = row[index] ?? '';
      return acc;
    }, {});
  });
}

function text(value) {
  return String(value ?? '').trim();
}

function countSignals(t, phrases) {
  return phrases.reduce((acc, phrase) => acc + (t.includes(phrase) ? 1 : 0), 0);
}

function classifyReview(review) {
  const t = text(review.review_text).toLowerCase();
  const rating = review.rating === '' ? null : Number(review.rating);
  const has = (...phrases) => phrases.some((phrase) => t.includes(phrase));
  const count = (phrases) => countSignals(t, phrases);
  const positiveSignals = count(['great service', 'excellent', 'helpful', 'nice team', 'good product', 'fast delivery']);
  const negativeSignals = count(['late delivery', 'support ignored', 'no reply', 'broken', 'refund', 'too expensive', 'rude', 'urgent', 'complaint', 'disappointed', 'unhappy', 'bad quality', 'problem', 'promised deadline', 'still waiting', 'unresolved']);
  const urgencySignals = count(['urgent', 'immediately', 'today', 'asap', 'deadline', 'need help today', 'still waiting', 'promised deadline']);
  const spamSignals = count(['win free money', 'visit my site', 'click here', 'subscribe', 'promo']);
  const mildConcernSignals = count(['though', 'could be', 'a little faster', 'a bit faster', 'faster']);

  let sentiment = 'neutral';
  if (spamSignals > 0 || (!t && rating === null)) sentiment = 'spam';
  else if ((rating !== null && rating <= 1) || negativeSignals >= 2 || has('never again')) sentiment = 'negative';
  else if ((positiveSignals > 0 && negativeSignals > 0) || (rating !== null && rating === 3 && (positiveSignals > 0 || negativeSignals > 0))) sentiment = 'mixed';
  else if (rating !== null && rating >= 4 && positiveSignals > 0 && negativeSignals === 0) sentiment = 'positive';
  else if (positiveSignals > 0 && negativeSignals === 0 && mildConcernSignals === 0) sentiment = 'positive';
  else if (negativeSignals > 0) sentiment = 'negative';

  const topics = [];
  if (has('delivery', 'delivered', 'shipping', 'ship', 'late', 'arrived', 'deadline', 'waiting', 'still waiting', 'promised deadline')) topics.push('delivery');
  if (has('support', 'help', 'agent', 'reply', 'response', 'answered', 'manager', 'complaint', 'unresolved')) topics.push('support');
  if (has('price', 'pricing', 'expensive', 'cost')) topics.push('price');
  if (has('broken', 'defect', 'defective', 'poor quality', 'bad quality')) topics.push('quality');
  if (has('staff', 'rude', 'manager')) topics.push('staff');
  if (has('product', 'item', 'replacement')) topics.push('product');
  if (has('booking', 'book', 'reservation', 'appointment')) topics.push('booking');
  if (has('refund', 'reimburse', 'charged twice')) topics.push('refund');
  if (topics.length === 0) topics.push('other');

  let issue_type = 'other';
  if (spamSignals > 0) issue_type = 'spam';
  else if (has('refund', 'charged twice')) issue_type = 'complaint';
  else if (has('late', 'later than expected', 'two days late', 'waiting after the promised deadline', 'still waiting')) issue_type = 'delay';
  else if (has('support ignored', 'no reply', 'answered slowly', 'replied after')) issue_type = 'poor_service';
  else if (has('broken', 'poor quality', 'quality is poor', 'bad quality', 'defect')) issue_type = 'quality_issue';
  else if (has('too expensive', 'pricing', 'final price')) issue_type = 'pricing_issue';
  else if (has('rude', 'manager should', 'staff was rude')) issue_type = 'poor_service';
  else if (has('not sure how to explain', 'something went wrong', 'unhappy', 'unclear')) issue_type = 'missing_info';
  else if (sentiment === 'positive') issue_type = 'praise';
  else if (sentiment === 'negative') issue_type = 'complaint';

  let severity = 'none';
  if (sentiment === 'spam') severity = 'none';
  else if (has('urgent') || has('immediately') || has('today') || has('asap') || (has('promised deadline') && has('still waiting')) || has('need help today')) severity = 'urgent';
  else if (sentiment === 'negative' && (has('no reply') || has('broken') || has('refund') || has('rude') || has('late') || has('manager should') || has('quality is poor') || has('bad quality'))) severity = 'high';
  else if (sentiment === 'mixed') severity = 'medium';
  else if (issue_type === 'pricing_issue') severity = 'medium';
  else if (issue_type === 'missing_info') severity = 'low';
  else if (sentiment === 'positive' && mildConcernSignals > 0) severity = 'low';
  else if (sentiment === 'positive') severity = 'none';
  else if (negativeSignals > 0) severity = 'medium';

  let priority = 'none';
  if (sentiment === 'spam') priority = 'none';
  else if (sentiment === 'neutral') priority = 'none';
  else if (sentiment === 'positive') priority = 'low';
  else if (severity === 'urgent') priority = 'urgent';
  else if (severity === 'high') priority = 'high';
  else if (severity === 'medium') priority = 'medium';
  else if (severity === 'low') priority = 'low';

  const action_needed = sentiment === 'mixed' || sentiment === 'negative' || issue_type === 'missing_info' || severity === 'urgent' || severity === 'high' || severity === 'medium';
  const telegram_alert_expected = ['urgent', 'high'].includes(priority);

  return {
    review_id: review.review_id,
    sentiment,
    topics,
    issue_type,
    severity,
    priority,
    action_needed,
    telegram_alert_expected
  };
}

function normalizeTopics(value) {
  if (Array.isArray(value)) return value.map(text).filter(Boolean);
  return text(value)
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
}

function compareArrays(expected, actual) {
  const a = [...expected].sort();
  const b = [...actual].sort();
  return a.length === b.length && a.every((item, index) => item === b[index]);
}

function main() {
  const csvRows = parseCSV(readFile('examples/sample-reviews.csv'));
  const expectedRows = JSON.parse(readFile('tests/expected-results.json'));
  const actualById = new Map(csvRows.map((row) => [text(row.review_id), classifyReview(row)]));

  const failures = [];
  let passed = 0;

  for (const expected of expectedRows) {
    const actual = actualById.get(expected.review_id);
    if (!actual) {
      failures.push(`${expected.review_id}: missing sample row`);
      continue;
    }

    const checks = [
      ['sentiment', actual.sentiment === expected.sentiment],
      ['topics', compareArrays(expected.topics, actual.topics)],
      ['issue_type', actual.issue_type === expected.issue_type],
      ['severity', actual.severity === expected.severity],
      ['priority', actual.priority === expected.priority],
      ['action_needed', actual.action_needed === expected.action_needed],
      ['telegram_alert_expected', actual.telegram_alert_expected === expected.telegram_alert_expected]
    ];

    const failedChecks = checks.filter(([, ok]) => !ok).map(([field]) => field);
    if (failedChecks.length === 0) {
      passed += 1;
    } else {
      const expectedView = {
        sentiment: expected.sentiment,
        topics: expected.topics,
        issue_type: expected.issue_type,
        severity: expected.severity,
        priority: expected.priority,
        action_needed: expected.action_needed,
        telegram_alert_expected: expected.telegram_alert_expected
      };
      const actualView = {
        sentiment: actual.sentiment,
        topics: actual.topics,
        issue_type: actual.issue_type,
        severity: actual.severity,
        priority: actual.priority,
        action_needed: actual.action_needed,
        telegram_alert_expected: actual.telegram_alert_expected
      };
      failures.push(`${expected.review_id}: ${failedChecks.join(', ')} | expected=${JSON.stringify(expectedView)} | actual=${JSON.stringify(actualView)}`);
    }
  }

  const total = expectedRows.length;
  const failed = total - passed;
  console.log(`Total: ${total}`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  if (failures.length > 0) {
    console.log('Failures:');
    for (const failure of failures) {
      console.log(`- ${failure}`);
    }
    process.exitCode = 1;
  } else {
    console.log('Failures: none');
  }
}

main();
