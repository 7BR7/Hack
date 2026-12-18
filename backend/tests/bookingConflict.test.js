const test = require('node:test');
const assert = require('node:assert/strict');
const { parseTimeToMinutes, minutesToTime, hasTimeOverlap } = require('../src/utils/timeUtils');

test('parseTimeToMinutes parses valid HH:mm strings', () => {
  assert.equal(parseTimeToMinutes('09:00'), 540);
  assert.equal(parseTimeToMinutes('17:30'), 1050);
  assert.equal(parseTimeToMinutes('25:00'), null);
  assert.equal(parseTimeToMinutes('invalid'), null);
});

test('minutesToTime formats minutes back to HH:mm', () => {
  assert.equal(minutesToTime(540), '09:00');
  assert.equal(minutesToTime(1050), '17:30');
});

test('hasTimeOverlap detects overlapping bookings and allows adjacent bookings', () => {
  // Existing: 09:00 (540) - 10:00 (600)
  assert.equal(hasTimeOverlap(570, 630, 540, 600), true); // 09:30 - 10:30 overlaps
  assert.equal(hasTimeOverlap(510, 570, 540, 600), true); // 08:30 - 09:30 overlaps
  assert.equal(hasTimeOverlap(600, 660, 540, 600), false); // 10:00 - 11:00 adjacent (allowed)
  assert.equal(hasTimeOverlap(480, 540, 540, 600), false); // 08:00 - 09:00 adjacent (allowed)
});
