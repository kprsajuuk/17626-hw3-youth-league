// REQ-21 (A4-CR-2): post-kickoff reminders for unconfirmed parents.
// Scenarios S1–S5 and SC-101…SC-105 from specs/002-post-kickoff-reminders/spec.md.

import { test, assertEqual, assertTrue, assertDeepEqual } from './harness.js';
import { advanceClock, tick } from '../src/domain/clock.js';
import { publishChange } from '../src/domain/notices.js';
import { confirmReceipt, noticeStatus } from '../src/domain/confirmations.js';
import { alertsFor, parentGames } from '../src/domain/queries.js';
import * as parentView from '../src/ui/parentView.js';
import {
  freshStore, verifiedInput, canceledInput, at, ADMIN, RAY, MIKE, DANA, ERIN, W, X, Y, GUS,
} from './fixtures.js';

const MIN = 60 * 1000;
const T_SAT = at('2026-11-21T10:00');
const T_SUN = at('2026-11-22T10:00');

function publish(s, input) {
  const res = publishChange(s, ADMIN, input);
  if (!res.ok) throw new Error(`publish failed: ${res.error}`);
  return s.state.notices[res.noticeId];
}

// S1 urgent cancellation of the U10 game (Sat 10:00, Field 3).
const s1 = (s) => publish(s, canceledInput());
// S2 non-urgent move of the U12 game (Sun 10:00, Field 5) to Field 7.
const s2 = (s) => publish(s, verifiedInput({ gameId: 'g-u12', instruction: 'Go to Field 7 at the original time.' }));
// S3 time move of the U10 game from Sat 10:00 to Sat 13:00 (field unchanged).
const s3 = (s) => publish(s, verifiedInput({ newField: undefined, newKickoff: at('2026-11-21T13:00'), instruction: 'Arrive for 13:00.' }));

const jumpTo = (s, iso) => tick(s, at(iso));
function stepTo(s, ts) {
  while (s.state.now + 5 * MIN <= ts) advanceClock(s, 5);
  if (s.state.now < ts) tick(s, ts);
}

const isParent = (s, id) => s.state.people[id].role === 'parent';
const parentsOf = (s, n) => n.recipients.filter((r) => isParent(s, r.personId)).map((r) => r.personId);
const reminders = (s, n, personId) => s.state.deliveries.filter((d) => d.messageId === n.id
  && d.trigger === 'reminder-after-kickoff' && (!personId || d.personId === personId));
const dispatched = (s, n, personId) => s.state.deliveries.filter((d) => d.messageId === n.id
  && d.personId === personId && d.trigger !== 'delivery-report');

function renderParent(s, id) {
  const root = document.createElement('div');
  parentView.render(s, id, root);
  return root;
}

// ---- US1 / SC-101 (AC-1) first reminder at the risk time ----

for (const [name, make, T, count] of [['S1', s1, T_SAT, 15], ['S2', s2, T_SUN, 8], ['S3', s3, T_SAT, 15]]) {
  test(`REQ-21 (A4-CR-2, SC-101) ${name}: every unconfirmed parent (${count}) has a reminder stamped exactly at T`, () => {
    const s = freshStore();
    const n = make(s);
    const parents = parentsOf(s, n);
    assertEqual(parents.length, count, 'parents notified');
    stepTo(s, T + 5 * MIN);
    for (const p of parents) {
      const r = reminders(s, n, p).filter((d) => d.status !== 'delivered');
      assertEqual(r.length, 1, `one reminder for ${p} by T + 5`);
      assertEqual(r[0].at, T, `stamped T for ${p}`);
      assertEqual(r[0].channel, 'text');
    }
    assertTrue(!reminders(s, n).some((d) => !isParent(s, d.personId)), 'no coach reminder');
    if (name !== 'S2') {
      const gus = reminders(s, n, GUS)[0];
      assertEqual(gus.status, 'failed', 'Gus has no phone');
      assertEqual(gus.reason, 'No phone on file');
    }
  });
}

test('REQ-21 (A4-CR-2, SC-101) no reminder to a parent confirmed before T, nor to an unaffected team', () => {
  const s = freshStore();
  const n = s1(s);
  confirmReceipt(s, MIKE, n.id);
  stepTo(s, T_SAT + 90 * MIN);
  assertEqual(reminders(s, n, MIKE).length, 0, 'Mike confirmed at 08:30');
  const u12 = ['pat-park', 'sam-soto', 'omar-ortiz'];
  assertTrue(!s.state.deliveries.some((d) => u12.includes(d.personId)), 'U12 families untouched');
});

// ---- US1 / SC-102 (AC-2) repeat, then stop; NC-2 noise before T ----

for (const [name, make, T] of [['S1', s1, T_SAT], ['S2', s2, T_SUN]]) {
  for (const mode of ['stepwise', 'one jump']) {
    test(`REQ-21 (A4-CR-2, SC-102) ${name} ${mode}: exactly 4 reminders per parent at T, +15, +30, +45; none at or after T + 60`, () => {
      const s = freshStore();
      const n = make(s);
      if (mode === 'stepwise') stepTo(s, T + 90 * MIN);
      else { tick(s, T - MIN); tick(s, T + 90 * MIN); }
      const expected = [0, 15, 30, 45].map((m) => T + m * MIN);
      for (const p of parentsOf(s, n)) {
        const times = reminders(s, n, p).filter((d) => d.status !== 'delivered').map((d) => d.at);
        assertDeepEqual(times, expected, `reminder times for ${p}`);
      }
      assertTrue(!reminders(s, n).some((d) => d.status !== 'delivered' && d.at >= T + 60 * MIN), 'none ≥ T + 60');
    });
  }
}

test('REQ-21 / REQ-10 / REQ-11 (A4-CR-2, NC-2) S1 before T each parent gets only the urgent text and one call', () => {
  const s = freshStore();
  const n = s1(s);
  stepTo(s, T_SAT - MIN);
  for (const p of parentsOf(s, n)) {
    const recs = dispatched(s, n, p);
    assertEqual(recs.filter((d) => d.channel === 'text').length, 1, `one text for ${p}`);
    assertEqual(recs.filter((d) => d.channel === 'call').length, 1, `one call for ${p}`);
    assertEqual(recs.filter((d) => d.trigger === 'reminder-after-kickoff').length, 0, `no reminder before T for ${p}`);
  }
});

// ---- US2 / SC-103 (AC-3) reminders stop as soon as the children are confirmed (S4) ----

test('REQ-21 / REQ-10 (A4-CR-2, SC-103) S4: Erin (09:00) covers Wes; Dana (10:20) gets exactly 10:00 and 10:15', () => {
  const s = freshStore();
  const n = s1(s);
  jumpTo(s, '2026-11-21T09:00');
  assertTrue(confirmReceipt(s, ERIN, n.id).ok);
  stepTo(s, at('2026-11-21T10:20'));
  assertTrue(confirmReceipt(s, DANA, n.id).ok, 'confirmation after kickoff accepted');
  assertTrue(!noticeStatus(s, n.id, RAY).notConfirmed.some((f) => f.label === 'Family D'), 'coach list updated');
  assertTrue(!noticeStatus(s, n.id, ADMIN).notConfirmed.some((f) => f.label === 'Family D'), 'admin list updated');
  stepTo(s, at('2026-11-21T11:30'));
  assertEqual(reminders(s, n, ERIN).length, 0, 'Erin');
  assertEqual(reminders(s, n, W).length, 0, 'Wes');
  const dana = reminders(s, n, DANA).filter((d) => d.status !== 'delivered').map((d) => d.at);
  assertDeepEqual(dana, [T_SAT, T_SAT + 15 * MIN], 'Dana');
  assertTrue(!s.state.deliveries.some((d) => d.personId === DANA && d.trigger !== 'delivery-report' && d.at > at('2026-11-21T10:20')), 'nothing after her confirmation');
});

// ---- US3 / SC-104 (AC-4) the alert stays actionable after kickoff ----

for (const [name, make, T, child] of [['S1', s1, T_SAT, 'Max M.'], ['S2', s2, T_SUN, 'Mia M.']]) {
  test(`REQ-21 / REQ-12 (A4-CR-2, SC-104) ${name}: Mike's alert (${child}) stays under "Needs your confirmation" at T + 20 and T + 70; one tap confirms`, () => {
    const s = freshStore();
    const n = make(s);
    for (const offset of [20, 70]) {
      stepTo(s, T + offset * MIN);
      const alert = alertsFor(s, MIKE).find((a) => a.id === n.id);
      assertEqual(alert.unconfirmed, true, `unconfirmed at T + ${offset}`);
      assertEqual(alert.started, true, 'game started');
      assertDeepEqual(alert.children, [child]);
      const root = renderParent(s, MIKE);
      const text = root.textContent;
      assertTrue(text.includes('Needs your confirmation (1)'), `prominent at T + ${offset}`);
      assertTrue(text.includes('Confirm receipt'), 'button offered');
      assertTrue(!text.includes('no confirmation needed'), 'no "no confirmation needed"');
      assertTrue(text.includes('Started'), 'Started tag');
    }
    const g = parentGames(s, MIKE).find((x) => x.gameId === n.gameId);
    assertTrue(!!g && g.started, 'game still listed, tagged Started');
    // One tap on the rendered "Confirm receipt" button.
    const root = renderParent(s, MIKE);
    const find = (node) => (node.tagName === 'BUTTON' && node.textContent === 'Confirm receipt'
      ? node : [...node.childNodes].map(find).find(Boolean));
    find(root).click();
    const alert = alertsFor(s, MIKE).find((a) => a.id === n.id);
    assertEqual(alert.unconfirmed, false, 'confirmed by one tap');
    const after = renderParent(s, MIKE).textContent;
    assertTrue(after.includes('Needs your confirmation (0)'), 'moved out');
    assertTrue(after.includes('Receipt confirmed'));
  });
}

test('REQ-21 / REQ-12 (A4-CR-2, NC-4) a superseded notice never offers "Confirm receipt" after kickoff', () => {
  const s = freshStore();
  const first = publish(s, verifiedInput());
  jumpTo(s, '2026-11-21T09:40');
  publish(s, verifiedInput({ newField: 'Field 9', instruction: 'Go to Field 9 at the original time.' }));
  stepTo(s, T_SAT + 20 * MIN);
  const alerts = alertsFor(s, MIKE);
  assertEqual(alerts.find((a) => a.id === first.id).unconfirmed, false, 'superseded alert');
  assertEqual(alerts.filter((a) => a.unconfirmed).length, 1, 'only the current notice');
});

// ---- US4 / SC-105 (AC-5) only the current notice, only what the parent may see ----

test('REQ-21 / REQ-04 (A4-CR-2, SC-105) S5 changed twice: every reminder is for the second notice and names Field 9', () => {
  const s = freshStore();
  const first = publish(s, verifiedInput());
  jumpTo(s, '2026-11-21T09:40');
  const second = publish(s, verifiedInput({ newField: 'Field 9', instruction: 'Go to Field 9 at the original time.' }));
  stepTo(s, at('2026-11-21T11:30'));
  assertEqual(reminders(s, first).length, 0, 'none for the superseded notice');
  const recs = reminders(s, second).filter((d) => d.status !== 'delivered');
  assertEqual(recs.length, 15 * 4, '15 parents × 4');
  assertTrue(recs.every((d) => d.content.includes('Field 9')), 'names Field 9');
  const all = s.state.deliveries.filter((d) => d.trigger === 'reminder-after-kickoff');
  assertTrue(all.every((d) => d.messageId === second.id), 'every reminder in the log belongs to the second notice');
});

test('REQ-21 / REQ-08 / REQ-18 (A4-CR-2, SC-105) S1 restricted families: Wes names only Emma E.; Xavier gets none; wording', () => {
  const s = freshStore();
  const n = s1(s);
  stepTo(s, at('2026-11-21T11:30'));
  const wes = reminders(s, n, W);
  assertTrue(wes.length > 0, 'Wes is reminded about Emma');
  assertTrue(wes.every((d) => d.content.includes('Emma E.') && !d.content.includes('Eli')), 'only Emma');
  assertEqual(s.state.deliveries.filter((d) => d.personId === X).length, 0, 'nothing ever to Xavier');
  assertTrue(reminders(s, n, Y).every((d) => d.content.includes('Bea B.')), 'Yolanda: Bea B.');
  for (const d of reminders(s, n)) {
    assertTrue(d.content.startsWith('Reminder:'), 'prefix');
    assertTrue(d.content.includes('The game will not take place.'), 'current status');
    assertTrue(!/\bread\b|\bseen\b/i.test(d.content), 'no read/seen wording');
  }
});
