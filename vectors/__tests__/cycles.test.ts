import test from "node:test";
import assert from "node:assert/strict";
import { calculateCycles, localReadingDate, readSavedContext, saveReadingContext } from "../adapters/cycles.ts";

test("calendar year rolls at January 1 while DOB stays fixed", () => {
  const last = calculateCycles("1974-08-24", "2026-12-31", "Asia/Dubai");
  const first = calculateCycles("1974-08-24", "2027-01-01", "Asia/Dubai");
  assert.equal(last.personal_year, 6);
  assert.equal(first.personal_year, 7);
});

test("month rollover and C01 cycle chain", () => {
  assert.equal(calculateCycles("1974-08-24", "2026-09-30", "Asia/Dubai").personal_month, 6);
  assert.equal(calculateCycles("1974-08-24", "2026-10-01", "Asia/Dubai").personal_month, 7);
  const c01 = calculateCycles("1974-08-24", "2026-09-18", "Asia/Dubai");
  assert.deepEqual([c01.personal_year, c01.personal_month, c01.personal_day], [6, 6, 6]);
});

test("UTC instant maps to each IANA local date across midnight", () => {
  assert.equal(localReadingDate("2026-09-17T19:59:59Z", "Asia/Dubai"), "2026-09-17");
  assert.equal(localReadingDate("2026-09-17T20:00:00Z", "Asia/Dubai"), "2026-09-18");
  assert.equal(localReadingDate("2026-09-18T00:30:00Z", "Asia/Dubai"), "2026-09-18");
  assert.equal(localReadingDate("2026-09-18T00:30:00Z", "America/New_York"), "2026-09-17");
});

test("saved reading retains its original immutable temporal context", () => {
  const snapshot = saveReadingContext("2026-09-18", "Asia/Dubai");
  assert.deepEqual(snapshot, {
    reading_date: "2026-09-18", timezone: "Asia/Dubai", methodology_version: "loshu-v1",
  });
  assert.equal(Object.isFrozen(snapshot), true);
  assert.equal(readSavedContext(snapshot), snapshot);
});
