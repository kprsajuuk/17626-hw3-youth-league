// US7 post-kickoff reminders: REQ-21 (A4-CR-2), with REQ-10 / REQ-11 (unchanged before the risk
// time), REQ-12 / REQ-20 (alert stays actionable after kickoff), REQ-04 (only the current notice),
// REQ-08 / REQ-18 (only what the parent may see). Scenarios S1–S5 from spec User Story 7.

import { test, assertEqual, assertTrue, assertDeepEqual } from './harness.js';
import { publishChange } from '../src/domain/notices.js';
import { confirmReceipt, noticeStatus } from '../src/domain/confirmations.js';
import { alertsFor } from '../src/domain/queries.js';
import { tick, advanceClock } from '../src/domain/clock.js';
import * as parentView from '../src/ui/parentView.js';
import { freshStore, verifiedInput, canceledInput, at, ADMIN, RAY, MIKE, W, X, Y, ERIN, DANA, GUS } from './fixtures.js';

const MIN = 60 * 1000;
const SAT_T = at('2026-11-21T10:00'); // S1, S3, S4, S5
const SUN_T = at('2026-11-22T10:00'); // S2

function publish(s, input) {
  const res = publishChange(s, ADMIN, input);
  if (!res.ok) throw new Error(`publish failed: ${res.error}`);
  return s.state.notices[res.noticeId];
}

// S1: urgent cancellation of U10 Blue vs U10 Red (Sat 10:00, Field 3).
const s1 = (s) => publish(s, canceledInput());
// S2: non-urgent move of U12 Red vs U12 Gold (Sun 10:00, Field 5) to Field 7.
const s2 = (s) => publish(s, verifiedInput({ gameId: 'g-u12', instruction: 'Go to Field 7 at the original time.' }));
// S3: U10 kickoff moved later, 10:00 → 13:00, field unchanged.
const s3 = (s) => publish(s, verifiedInput({ newField: undefined, newKickoff: at('2026-11-21T13:00'), instruction: 'Arrive for 13:00.' }));

const parentsOf = (s, n) => n.recipients.map((r) => r.personId).filter((id) => s.state.people[id].role === 'parent');
const reminders = (s, noticeId) => s.state.deliveries.filter((d) => d.channel === 'text' && d.trigger === 'reminder-after-kickoff' && (!noticeId || d.messageId === noticeId));
const remindersTo = (s, noticeId, personId) => reminders(s, noticeId).filter((d) => d.personId === personId);
const goTo = (s, ts) => tick(s, ts);

function renderParent(s, personId) {
  const root = document.createElement('div');
  parentView.resetUi && parentView.resetUi();
  parentView.render(s, personId, root);
  return root;
}

// ---- AC-1 first reminder at the risk time ----

test('REQ-21 (A4-CR-2, AC-1) S1/S2/S3: every parent unconfirmed at T gets a reminder stamped exactly T', () => {
  for (const [name, make, T, expected] of [['S1', s1, SAT_T, 15], ['S2', s2, SUN_T, 8], ['S3', s3, SAT_T, 15]]) {
    const s = freshStore();
    const n = make(s);
    const parents = parentsOf(s, n);
    assertEqual(parents.length, expected, `${name} parents notified`);
    goTo(s, T + 5 * MIN);
    for (const p of parents) {
      const r = remindersTo(s, n.id, p);
      assertEqual(r.length, 1, `${name} one reminder for ${p} by T + 5`);
      assertEqual(r[0].at, T, `${name} stamped at T for ${p}`);
    }
    const all = reminders(s, n.id);
    assertEqual(all.length, expected, `${name} no other reminders`);
    assertTrue(all.every((d) => s.state.people[d.personId].role === 'parent'), `${name} no coach reminded`);
  }
});

test('REQ-21 (A4-CR-2, AC-1) a parent with no phone gets a "failed" reminder; others "sent"', () => {
  const s = freshStore();
  const n = s1(s);
  goTo(s, SAT_T + 5 * MIN);
  const gus = remindersTo(s, n.id, GUS);
  assertEqual(gus.length, 1);
  assertEqual(gus[0].status, 'failed');
  assertEqual(gus[0].reason, 'No phone on file');
  assertEqual(remindersTo(s, n.id, MIKE)[0].status, 'sent');
});

test('REQ-21 (A4-CR-2, AC-1 boundary) S1: no reminder to coaches, unaffected teams or Xavier; pre-T texts and calls unchanged', () => {
  const s = freshStore();
  const n = s1(s);
  goTo(s, SAT_T + 90 * MIN);
  const notified = new Set(parentsOf(s, n));
  assertTrue(reminders(s).every((d) => notified.has(d.personId)), 'only notified parents');
  assertEqual(reminders(s).filter((d) => d.personId === X).length, 0, 'Xavier never');
  assertEqual(reminders(s).filter((d) => d.personId === RAY).length, 0, 'Ray never');
  // Before T: the urgent text at publish and the call at +2 min, one each per parent (REQ-10, REQ-11).
  for (const p of notified) {
    const pre = s.state.deliveries.filter((d) => d.messageId === n.id && d.personId === p && d.at < SAT_T && d.trigger !== 'delivery-report');
    const texts = pre.filter((d) => d.channel === 'text');
    const calls = pre.filter((d) => d.channel === 'call');
    assertEqual(texts.length, 1, `one text before T for ${p}`);
    assertEqual(texts[0].trigger, 'urgent');
    assertEqual(texts[0].at, n.publishedAt);
    assertEqual(calls.length, 1, `one call before T for ${p}`);
    assertEqual(calls[0].at, n.publishedAt + 2 * MIN);
  }
  // No call at or after kickoff (REQ-11, REQ-20).
  assertEqual(s.state.deliveries.filter((d) => d.messageId === n.id && d.channel === 'call' && d.at >= SAT_T).length, 0);
});

// ---- AC-2 repeat, then stop ----

function assertFourEach(s, n, T, label) {
  for (const p of parentsOf(s, n)) {
    assertDeepEqual(remindersTo(s, n.id, p).map((d) => d.at), [T, T + 15 * MIN, T + 30 * MIN, T + 45 * MIN], `${label} times for ${p}`);
  }
  assertTrue(reminders(s, n.id).every((d) => d.at < T + 60 * MIN), `${label} none at or after T + 60`);
}

test('REQ-21 (A4-CR-2, AC-2) S1/S2 in 5-minute steps: exactly 4 reminders per parent at T, +15, +30, +45', () => {
  for (const [name, make, T] of [['S1', s1, SAT_T], ['S2', s2, SUN_T]]) {
    const s = freshStore();
    const n = make(s);
    goTo(s, T - 10 * MIN);
    while (s.state.now < T + 90 * MIN) advanceClock(s, 5);
    assertFourEach(s, n, T, name);
  }
});

test('REQ-21 (A4-CR-2, AC-2) S1/S2 with one jump from T − 1 to T + 90: still exactly the due times', () => {
  for (const [name, make, T] of [['S1', s1, SAT_T], ['S2', s2, SUN_T]]) {
    const s = freshStore();
    const n = make(s);
    goTo(s, T - 1 * MIN);
    assertEqual(reminders(s, n.id).length, 0, `${name} none before T`);
    advanceClock(s, 91);
    assertFourEach(s, n, T, `${name} (jump)`);
  }
});

test('REQ-21 / REQ-10 (A4-CR-2, AC-2 boundary) S2: before T each parent has exactly one text per notice', () => {
  const s = freshStore();
  const n = s2(s);
  goTo(s, SUN_T + 90 * MIN);
  for (const p of parentsOf(s, n)) {
    const pre = s.state.deliveries.filter((d) => d.messageId === n.id && d.personId === p && d.channel === 'text' && d.at < SUN_T && d.trigger !== 'delivery-report');
    assertEqual(pre.length, 1, `one fallback text for ${p}`);
    assertEqual(pre[0].trigger, 'no-confirmation-5min');
  }
  assertEqual(s.state.deliveries.filter((d) => d.messageId === n.id && d.channel === 'call').length, 0, 'non-urgent: no calls');
});

// ---- AC-3 reminders stop on confirmation ----

test('REQ-21 / REQ-10 (A4-CR-2, AC-3) S4: Erin and Wes get none; Dana gets 10:00 and 10:15 only; status updates', () => {
  const s = freshStore();
  const n = s1(s);
  goTo(s, at('2026-11-21T09:00'));
  assertTrue(confirmReceipt(s, ERIN, n.id).ok, 'Erin confirms at 09:00');
  goTo(s, at('2026-11-21T10:20'));
  assertTrue(noticeStatus(s, n.id, RAY).notConfirmed.some((f) => f.familyId === 'fam-d'), 'Family D listed before Dana confirms');
  assertTrue(confirmReceipt(s, DANA, n.id).ok, 'confirmation after kickoff accepted');
  assertTrue(!noticeStatus(s, n.id, RAY).notConfirmed.some((f) => f.familyId === 'fam-d'), 'Family D no longer listed');
  assertTrue(!noticeStatus(s, n.id, ADMIN).notConfirmed.some((f) => f.familyId === 'fam-d'), 'admin list too');
  goTo(s, SAT_T + 90 * MIN);
  assertEqual(remindersTo(s, n.id, ERIN).length, 0, 'Erin');
  assertEqual(remindersTo(s, n.id, W).length, 0, 'Wes (Emma confirmed by Erin)');
  assertDeepEqual(remindersTo(s, n.id, DANA).map((d) => d.at), [SAT_T, SAT_T + 15 * MIN], 'Dana');
  assertDeepEqual(remindersTo(s, n.id, MIKE).length, 4, 'others continue');
});

// ---- AC-4 the alert stays actionable after kickoff ----

test('REQ-21 / REQ-12 (A4-CR-2, AC-4) S1/S2: at T + 20 and T + 70 Mike’s alert needs confirmation; one tap confirms it', () => {
  for (const [name, make, T, child] of [['S1', s1, SAT_T, 'Max M.'], ['S2', s2, SUN_T, 'Mia M.']]) {
    const s = freshStore();
    const n = make(s);
    for (const offset of [20, 70]) {
      goTo(s, T + offset * MIN);
      const a = alertsFor(s, MIKE).find((x) => x.id === n.id);
      assertDeepEqual(a.children, [child], `${name} child`);
      assertEqual(a.started, true, `${name} started at T + ${offset}`);
      assertEqual(a.unconfirmed, true, `${name} still unconfirmed at T + ${offset}`);
      const root = renderParent(s, MIKE);
      const text = root.textContent;
      assertTrue(text.includes('Needs your confirmation (1)'), `${name} listed at T + ${offset}`);
      assertTrue(!/no confirmation needed/i.test(text), `${name} no "no confirmation needed"`);
      assertEqual(root.querySelectorAll('.alert-prominent button').length, 1, `${name} Confirm receipt button`);
      assertTrue(text.includes('Started'), `${name} game tagged Started`);
    }
    assertTrue(confirmReceipt(s, MIKE, n.id).ok);
    const after = renderParent(s, MIKE);
    assertTrue(after.textContent.includes('Needs your confirmation (0)'), `${name} moved out after confirming`);
    assertEqual(after.querySelectorAll('button').length, 0, `${name} no Confirm receipt on a confirmed alert`);
    assertTrue(after.textContent.includes('Receipt confirmed'), `${name} wording`);
  }
});

test('REQ-21 / REQ-04 (A4-CR-2, AC-4 boundary) a superseded alert never shows Confirm receipt after kickoff', () => {
  const s = freshStore();
  const first = publish(s, verifiedInput());
  goTo(s, at('2026-11-21T09:40'));
  publish(s, verifiedInput({ newField: 'Field 9', instruction: 'Go to Field 9 at the original time.' }));
  goTo(s, SAT_T + 20 * MIN);
  assertEqual(alertsFor(s, MIKE).find((a) => a.id === first.id).unconfirmed, false);
  const root = renderParent(s, MIKE);
  assertEqual(root.querySelectorAll('button').length, 1, 'only the current notice has the button');
});

// ---- AC-5 only the current notice, only what the parent may see ----

test('REQ-21 / REQ-04 (A4-CR-2, AC-5) S5: every reminder belongs to the second notice and names Field 9', () => {
  const s = freshStore();
  const first = publish(s, verifiedInput());
  goTo(s, at('2026-11-21T09:40'));
  const second = publish(s, verifiedInput({ newField: 'Field 9', instruction: 'Go to Field 9 at the original time.' }));
  goTo(s, SAT_T + 90 * MIN);
  assertEqual(reminders(s, first.id).length, 0, 'none for the superseded notice');
  const all = reminders(s);
  assertEqual(all.length, parentsOf(s, second).length * 4, 'four per parent, second notice');
  assertTrue(all.every((d) => d.messageId === second.id && d.content.includes('Field 9')), 'second notice, Field 9');
});

test('REQ-21 / REQ-08 / REQ-18 (A4-CR-2, AC-5) S1: "Reminder:" + current status; Wes only about Emma; Xavier none', () => {
  const s = freshStore();
  const n = s1(s);
  goTo(s, SAT_T + 90 * MIN);
  const all = reminders(s, n.id);
  assertTrue(all.length > 0);
  for (const d of all) {
    assertTrue(d.content.startsWith('Reminder:'), 'prefix');
    assertTrue(d.content.includes('The game will not take place.'), 'current status');
  }
  const wes = remindersTo(s, n.id, W);
  assertEqual(wes.length, 4);
  assertTrue(wes.every((d) => d.content.includes('Emma E.') && !d.content.includes('Eli')), 'Wes: Emma only');
  assertEqual(remindersTo(s, n.id, X).length, 0, 'Xavier none');
  assertEqual(remindersTo(s, n.id, Y).length, 4, 'Yolanda reminded about Bea');
  assertTrue(remindersTo(s, n.id, Y).every((d) => d.content.includes('Bea B.')));
});
