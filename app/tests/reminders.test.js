// A4-CR-2 / REQ-21 post-kickoff reminders: AC-1 … AC-5 on scenarios S1–S5 of the change request.
// A parent still unconfirmed at the risk time T (the sooner kickoff) gets a text at T, T+15, T+30
// and T+45, until confirmed; the alert stays under "Needs your confirmation" after kickoff.

import { test, assertEqual, assertTrue, assertDeepEqual } from './harness.js';
import {
  freshStore, at, stepTo, publishS1, publishS2, publishS3, publishS5, reminders,
  T_SAT, T_SUN, MIN, ADMIN, RAY, U10_RED_COACH, U12_RED_COACH, U12_GOLD_COACH, X, Y, W, ERIN, MIKE, DANA, GUS,
} from './fixtures.js';
import { tick } from '../src/domain/clock.js';
import { confirmReceipt, noticeStatus } from '../src/domain/confirmations.js';
import { gameStatus } from '../src/domain/notices.js';
import { alertsFor, parentGames } from '../src/domain/queries.js';
import * as parentView from '../src/ui/parentView.js';

const parentIds = (n) => n.recipients.filter((r) => r.familyId).map((r) => r.personId);
const coachIds = (n) => n.recipients.filter((r) => !r.familyId).map((r) => r.personId);
const times = (recs) => recs.map((d) => d.at);
const fourDue = (T) => [T, T + 15 * MIN, T + 30 * MIN, T + 45 * MIN];
// Texts and calls that are neither post-kickoff reminders nor delivery reports (REQ-10 / REQ-11).
const escalationRecs = (s, n, personId) => s.state.deliveries.filter((d) => d.messageId === n.id && d.personId === personId
  && (d.channel === 'text' || d.channel === 'call') && d.trigger !== 'reminder-after-kickoff' && d.trigger !== 'delivery-report');

// S2's risk time is the next day: step past the 5-minute text, then jump close to T (as the
// quickstart's console shortcut does), then continue in 5-minute steps.
function toSunday(s, ts) {
  stepTo(s, at('2026-11-21T08:40'));
  tick(s, T_SUN - 5 * MIN);
  stepTo(s, ts);
}

// ---- AC-1 first reminder at the risk time (US1) ----

test('AC-1 S1 every parent unconfirmed at T gets a reminder stamped exactly Sat 10:00 (15 of 15); Gus Gray’s is failed', () => {
  const s = freshStore();
  const n = publishS1(s);
  stepTo(s, T_SAT + 5 * MIN);
  const parents = parentIds(n);
  assertEqual(parents.length, 15, 'parents notified');
  for (const p of parents) {
    const recs = reminders(s, n.id, p);
    assertEqual(recs.length, 1, `one reminder for ${p} by T+5`);
    assertEqual(recs[0].at, T_SAT, `stamped at T for ${p}`);
    assertEqual(recs[0].channel, 'text');
    if (p === GUS) {
      assertEqual(recs[0].status, 'failed');
      assertEqual(recs[0].reason, 'No phone on file');
    } else {
      assertEqual(recs[0].status, 'sent', `status for ${p}`);
    }
  }
});

test('AC-1 S2 every parent unconfirmed at T gets a reminder stamped exactly Sun 10:00 (8 of 8)', () => {
  const s = freshStore();
  const n = publishS2(s);
  toSunday(s, T_SUN + 5 * MIN);
  const parents = parentIds(n);
  assertEqual(parents.length, 8, 'parents notified');
  for (const p of parents) assertDeepEqual(times(reminders(s, n.id, p)), [T_SUN], `reminder for ${p}`);
});

test('AC-1 S3 time move to later: reminders at the sooner kickoff Sat 10:00 (15 of 15), before the game starts', () => {
  const s = freshStore();
  const n = publishS3(s);
  stepTo(s, T_SAT + 5 * MIN);
  assertEqual(gameStatus(s, 'g-u10').started, false, 'current kickoff is 13:00');
  const parents = parentIds(n);
  assertEqual(parents.length, 15, 'parents notified');
  for (const p of parents) assertDeepEqual(times(reminders(s, n.id, p)), [T_SAT], `reminder for ${p}`);
});

test('AC-1 S1 boundary: no reminder to coaches, Xavier, or a parent confirmed before T; none outside the notice’s parents', () => {
  const s = freshStore();
  const n = publishS1(s);
  confirmReceipt(s, 'ana-adams', n.id);
  stepTo(s, T_SAT + 90 * MIN);
  for (const p of [RAY, U10_RED_COACH, X, 'ana-adams']) assertEqual(reminders(s, n.id, p).length, 0, `no reminder for ${p}`);
  const all = s.state.deliveries.filter((d) => d.trigger === 'reminder-after-kickoff');
  const parents = parentIds(n);
  assertTrue(all.every((d) => d.messageId === n.id && parents.includes(d.personId)), 'only parents of this notice');
});

test('AC-1 S1 boundary: texts and calls before T are unchanged (urgent: text at once, call at +2 min to parents)', () => {
  const s = freshStore();
  const n = publishS1(s);
  stepTo(s, T_SAT + 90 * MIN);
  for (const p of parentIds(n)) {
    const recs = escalationRecs(s, n, p);
    assertDeepEqual(recs.map((d) => [d.channel, d.trigger, d.at]),
      [['text', 'urgent', at('2026-11-21T08:30')], ['call', 'no-confirmation-2min', at('2026-11-21T08:32')]], `before T for ${p}`);
  }
  for (const c of coachIds(n)) {
    assertDeepEqual(escalationRecs(s, n, c).map((d) => [d.channel, d.trigger]), [['text', 'urgent']], `coach ${c}`);
  }
});

test('AC-1 S2 boundary: texts before T are unchanged (not urgent: one 5-minute text, no call); coaches get no reminder', () => {
  const s = freshStore();
  const n = publishS2(s);
  toSunday(s, T_SUN + 90 * MIN);
  for (const r of n.recipients) {
    assertDeepEqual(escalationRecs(s, n, r.personId).map((d) => [d.channel, d.trigger, d.at]),
      [['text', 'no-confirmation-5min', at('2026-11-21T08:35')]], `before T for ${r.personId}`);
  }
  for (const c of [U12_RED_COACH, U12_GOLD_COACH]) assertEqual(reminders(s, n.id, c).length, 0, `no reminder for ${c}`);
});

// ---- AC-2 repeat, then stop at the end of the window (US1) ----

test('AC-2 S1 nobody confirms: exactly 4 reminders per parent at T, T+15, T+30, T+45; none at or after T+60', () => {
  const s = freshStore();
  const n = publishS1(s);
  stepTo(s, T_SAT + 90 * MIN);
  for (const p of parentIds(n)) assertDeepEqual(times(reminders(s, n.id, p)), fourDue(T_SAT), `reminders for ${p}`);
  assertTrue(!s.state.escalations.some((e) => e.trigger === 'reminder-after-kickoff' && e.state === 'pending'), 'nothing left pending');
});

test('AC-2 S2 nobody confirms: exactly 4 reminders per parent at Sun 10:00, 10:15, 10:30, 10:45', () => {
  const s = freshStore();
  const n = publishS2(s);
  toSunday(s, T_SUN + 90 * MIN);
  for (const p of parentIds(n)) assertDeepEqual(times(reminders(s, n.id, p)), fourDue(T_SUN), `reminders for ${p}`);
});

test('AC-2 S1 one large clock jump T-1 → T+90 still stamps the due times', () => {
  const s = freshStore();
  const n = publishS1(s);
  tick(s, T_SAT - MIN);
  tick(s, T_SAT + 90 * MIN);
  for (const p of parentIds(n)) assertDeepEqual(times(reminders(s, n.id, p)), fourDue(T_SAT), `reminders for ${p}`);
});

// ---- AC-5 only the current notice, only what the parent may see (US2) ----

test('AC-5 S5 changed twice: every reminder belongs to the second notice and names Field 9; 0 for the first', () => {
  const s = freshStore();
  const { first, second } = publishS5(s);
  stepTo(s, T_SAT + 90 * MIN);
  assertEqual(reminders(s, first.id).length, 0, 'no reminder for the superseded notice');
  assertTrue(!s.state.escalations.some((e) => e.noticeId === first.id && e.state === 'pending'), 'nothing pending for the first notice');
  const recs = reminders(s, second.id);
  assertTrue(recs.length > 0 && recs.every((d) => d.content.includes('Field 9')), 'every reminder names Field 9');
  for (const p of parentIds(second)) assertDeepEqual(times(reminders(s, second.id, p)), fourDue(T_SAT), `reminders for ${p}`);
});

test('AC-5 S1 restrictions and content: Wes only Emma E.; Yolanda Bea B.; Xavier none; each starts "Reminder:" and says "The game will not take place."', () => {
  const s = freshStore();
  const n = publishS1(s);
  stepTo(s, T_SAT + 90 * MIN);
  const wes = reminders(s, n.id, W);
  assertEqual(wes.length, 4, 'Wes is reminded about Emma');
  assertTrue(wes.every((d) => d.content.includes('For: Emma E.') && !d.content.includes('Eli')), 'Wes: only Emma E.');
  const yolanda = reminders(s, n.id, Y);
  assertTrue(yolanda.length === 4 && yolanda.every((d) => d.content.includes('Bea B.')), 'Yolanda: Bea B.');
  assertEqual(reminders(s, n.id, X).length, 0, 'Xavier: none');
  for (const d of reminders(s, n.id)) {
    assertTrue(d.content.startsWith('Reminder: FINAL – Cancelled.'), `prefix for ${d.personId}`);
    assertTrue(d.content.includes('The game will not take place.'), `status for ${d.personId}`);
    const sent = s.state.deliveries.find((x) => x.messageId === n.id && x.personId === d.personId && x.channel === 'in-app');
    assertEqual(d.content, `Reminder: ${sent.content}`, `same notice text for ${d.personId}`);
  }
});

// ---- AC-3 reminders stop as soon as the children are confirmed (US3) ----

test('AC-3 S4 Erin confirms at 09:00 (Wes covered: 0 each); Dana confirms at 10:20: exactly 10:00 and 10:15; Family D leaves "Not yet confirmed"', () => {
  const s = freshStore();
  const n = publishS1(s);
  stepTo(s, at('2026-11-21T09:00'));
  assertTrue(confirmReceipt(s, ERIN, n.id).ok, 'Erin confirms');
  stepTo(s, at('2026-11-21T10:20'));
  assertTrue(confirmReceipt(s, DANA, n.id).ok, 'Dana’s confirmation after kickoff is accepted');
  for (const viewer of [ADMIN, RAY]) {
    assertTrue(!noticeStatus(s, n.id, viewer).notConfirmed.some((f) => f.label === 'Family D'), `Family D confirmed for ${viewer}`);
  }
  stepTo(s, T_SAT + 90 * MIN);
  assertEqual(reminders(s, n.id, ERIN).length, 0, 'Erin');
  assertEqual(reminders(s, n.id, W).length, 0, 'Wes (Emma confirmed by Erin)');
  assertDeepEqual(times(reminders(s, n.id, DANA)), [T_SAT, T_SAT + 15 * MIN], 'Dana');
  assertDeepEqual(times(reminders(s, n.id, MIKE)), fourDue(T_SAT), 'Mike, still unconfirmed');
});

test('AC-3 S1 a reminder never follows a confirmation (confirmed exactly at a due time)', () => {
  const s = freshStore();
  const n = publishS1(s);
  stepTo(s, T_SAT + 15 * MIN);
  confirmReceipt(s, MIKE, n.id);
  const confirmedAt = s.state.now;
  stepTo(s, T_SAT + 90 * MIN);
  const mike = reminders(s, n.id, MIKE);
  assertDeepEqual(times(mike), [T_SAT, T_SAT + 15 * MIN], 'Mike');
  assertTrue(mike.every((d) => d.at <= confirmedAt), 'none after the confirmation');
});

// ---- AC-4 the alert stays actionable after kickoff (US4) ----

test('AC-4 S1 and S2 Mike’s alert stays under "Needs your confirmation" at T+20 and T+70; a coach’s alert does not', () => {
  for (const [label, publish, T, gameId, coach] of [['S1', publishS1, T_SAT, 'g-u10', RAY], ['S2', publishS2, T_SUN, 'g-u12', U12_RED_COACH]]) {
    const s = freshStore();
    const n = publish(s);
    for (const offset of [20, 70]) {
      if (T === T_SUN) toSunday(s, T + offset * MIN); else stepTo(s, T + offset * MIN);
      const alert = alertsFor(s, MIKE).find((a) => a.id === n.id);
      const where = `${label} T+${offset}`;
      assertEqual(alert.unconfirmed, true, `${where} needs confirmation`);
      assertEqual(alert.confirmed, false, `${where} not claimed as confirmed`);
      assertEqual(alert.started, true, `${where} started`);
      assertEqual(alert.superseded, false, `${where} current`);
      const g = parentGames(s, MIKE).find((x) => x.gameId === gameId);
      assertTrue(!!g && g.started, `${where} game listed and tagged started`);
      assertEqual(g.unconfirmedAlerts.length, 1, `${where} game shows the unconfirmed alert`);
      assertEqual(alertsFor(s, coach).find((a) => a.id === n.id).unconfirmed, false, `${where} coach unchanged (FR-019)`);
    }
  }
});

// Standard DOM only (childNodes, tagName, click), as in wording.test.js.
const findNode = (node, pred) => (pred(node) ? node : [...(node.childNodes || [])].map((c) => findNode(c, pred)).find(Boolean));

test('AC-4 S1 parent view at T+20: "Needs your confirmation (1)", "Confirm receipt", no "no confirmation needed"; one tap confirms', () => {
  const s = freshStore();
  publishS1(s);
  stepTo(s, T_SAT + 20 * MIN);
  const root = document.createElement('div');
  parentView.render(s, MIKE, root);
  const text = root.textContent;
  assertTrue(text.includes('Needs your confirmation (1)'), 'listed under Needs your confirmation');
  assertTrue(text.includes('Confirm receipt'), 'button shown');
  assertTrue(text.includes('Started'), 'Started tag');
  assertTrue(!text.includes('no confirmation needed'), 'no "no confirmation needed"');
  findNode(root, (x) => x.tagName === 'BUTTON' && x.textContent === 'Confirm receipt').click();
  const after = document.createElement('div');
  parentView.render(s, MIKE, after);
  assertTrue(after.textContent.includes('Needs your confirmation (0)'), 'moved out after one tap');
  assertTrue(after.textContent.includes('Receipt confirmed'), 'receipt confirmed');
  assertTrue(!after.textContent.includes('Confirm receipt'), 'no button on a confirmed alert');
});
