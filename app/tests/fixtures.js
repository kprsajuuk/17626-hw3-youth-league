// Shared test helpers built on the real seed (research R-9).

import { createStore, parseTime } from '../src/domain/store.js';
import { publishChange } from '../src/domain/notices.js';
import { advanceClock } from '../src/domain/clock.js';

export const ADMIN = 'brenda';
export const RAY = 'coach-u10-blue';
export const U10_RED_COACH = 'coach-u10-red';
export const U12_RED_COACH = 'coach-u12-red';
export const X = 'xavier-bell';
export const Y = 'yolanda-bell';
export const W = 'wes-evans';
export const ERIN = 'erin-evans';
export const MIKE = 'mike-moreno';
export const DANA = 'dana-diaz';
export const FAY = 'fay-fox'; // no email
export const GUS = 'gus-gray'; // no phone

// One parent per U10 Blue family (Family B → Y, Family E → Erin).
export const U10_BLUE_PARENTS = [
  'ana-adams', Y, 'carl-chen', DANA, ERIN, FAY, GUS, 'hana-hill', 'ivan-iqbal', MIKE,
];

export function freshStore() {
  return createStore();
}

export const at = (s) => parseTime(s);

export function verifiedInput(overrides = {}) {
  return {
    gameId: 'g-u10',
    changeType: 'moved',
    newField: 'Field 7',
    instruction: 'Go to Field 7 at the original time.',
    verification: { source: 'Parks Department', confirmedAt: at('2026-11-21T08:20') },
    ...overrides,
  };
}

export function publishField7(store, overrides = {}) {
  const res = publishChange(store, ADMIN, verifiedInput(overrides));
  if (!res.ok) throw new Error(`fixture publish failed: ${res.error}`);
  return store.state.notices[res.noticeId];
}

// V2: a verified cancellation of the U10 game (REQ-03, CR-2).
export function canceledInput(overrides = {}) {
  return verifiedInput({ changeType: 'cancelled', newField: undefined, instruction: 'No game today; do not travel.', ...overrides });
}

// ---- A4-CR-2 (REQ-21): scenarios S1–S5 of the change request, each published by Brenda at Sat 08:30 ----

export const MIN = 60 * 1000;
export const T_SAT = at('2026-11-21T10:00'); // risk time of S1, S3, S4, S5
export const T_SUN = at('2026-11-22T10:00'); // risk time of S2
export const U12_GOLD_COACH = 'coach-u12-gold';

// Mirrors the manual "+5 min" button: advance in 5-minute steps until `ts` is reached.
export function stepTo(store, ts) {
  while (store.state.now < ts) advanceClock(store, 5);
}

function publishOrThrow(store, input) {
  const res = publishChange(store, ADMIN, input);
  if (!res.ok) throw new Error(`fixture publish failed: ${res.error}`);
  return store.state.notices[res.noticeId];
}

// S1: urgent cancellation of U10 Blue vs U10 Red (Sat 10:00, Field 3).
export function publishS1(store) {
  return publishOrThrow(store, canceledInput());
}

// S2: non-urgent move of U12 Red vs U12 Gold (Sun 10:00, Field 5) to Field 7.
export function publishS2(store) {
  return publishOrThrow(store, verifiedInput({ gameId: 'g-u12', newField: 'Field 7', instruction: 'Go to Field 7 at the original time.' }));
}

// S3: U10 kickoff moved from Sat 10:00 to Sat 13:00, field unchanged.
export function publishS3(store) {
  return publishOrThrow(store, verifiedInput({ newField: undefined, newKickoff: at('2026-11-21T13:00'), instruction: 'Arrive for the new kickoff at Sat 13:00.' }));
}

// S5: U10 moved to Field 7 at 08:30, then to Field 9 at 09:40.
export function publishS5(store) {
  const first = publishField7(store);
  stepTo(store, at('2026-11-21T09:40'));
  const second = publishOrThrow(store, verifiedInput({ newField: 'Field 9', instruction: 'Go to Field 9 at the original time.' }));
  return { first, second };
}

// Post-kickoff reminder records (never delivery reports) of a notice, optionally for one person.
export function reminders(store, noticeId, personId = null) {
  return store.state.deliveries.filter((d) => d.messageId === noticeId
    && d.trigger === 'reminder-after-kickoff'
    && (personId === null || d.personId === personId));
}
