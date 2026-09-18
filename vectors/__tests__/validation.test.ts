import test from "node:test";
import assert from "node:assert/strict";
import { validateDate, validateInput, validateTimezone } from "../adapters/validation.ts";

test("Gregorian leap years include 2000 but not 1900", () => {
  assert.deepEqual(validateDate("2000-02-29"), {
    valid: true, normalized: "2000-02-29",
  });
  assert.deepEqual(validateDate("1900-02-29"), {
    valid: false, violation: "INVALID_CALENDAR_DATE",
  });
});

test("locale explicitly disambiguates slash dates", () => {
  assert.deepEqual(validateDate("03/04/2000", "DD/MM/YYYY"), {
    valid: true, normalized: "2000-04-03",
  });
  assert.deepEqual(validateDate("03/04/2000", "MM/DD/YYYY"), {
    valid: true, normalized: "2000-03-04",
  });
  assert.deepEqual(validateDate("03/04/2000"), {
    valid: false, violation: "AMBIGUOUS_DATE",
  });
});

test("IANA timezone validation distinguishes optional from required", () => {
  assert.equal(validateTimezone("Asia/Dubai", true), null);
  assert.equal(validateTimezone("Dubai/UAE", true), "INVALID_TIMEZONE");
  assert.equal(validateTimezone(null, true), "MISSING_TIMEZONE");
  assert.equal(validateTimezone(null, false), null);
});

test("consumer age boundary uses completed birthdays, not just birth years", () => {
  assert.deepEqual(validateInput({ dob: "1906-09-18", reference_date: "2026-09-18" }), {
    valid: true, normalized: "1906-09-18",
  });
  assert.deepEqual(validateInput({ dob: "1905-09-17", reference_date: "2026-09-18" }), {
    failure_kind: "EXPECTED_REJECTION", violation: "CONSUMER_AGE_EXCEEDED",
  });
  assert.deepEqual(validateInput({ dob: "2026-09-19", reference_date: "2026-09-18" }), {
    failure_kind: "EXPECTED_REJECTION", violation: "FUTURE_DOB",
  });
});
