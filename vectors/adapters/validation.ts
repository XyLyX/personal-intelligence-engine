import type { VectorInput } from "../types.ts";

export type InputValidationViolation =
  | "AMBIGUOUS_DATE" | "INVALID_CALENDAR_DATE" | "UNSUPPORTED_DATE_FORMAT"
  | "INCOMPLETE_DATE" | "DATE_OUTSIDE_TECHNICAL_RANGE";
export type TemporalValidationViolation = "INVALID_TIMEZONE" | "MISSING_TIMEZONE";
export type ConsumerEligibilityViolation = "FUTURE_DOB" | "CONSUMER_AGE_EXCEEDED";
export type ValidationValue =
  | { valid: true; normalized: string }
  | { valid: false; violation: InputValidationViolation }
  | { failure_kind: "EXPECTED_REJECTION"; violation: ConsumerEligibilityViolation | TemporalValidationViolation; downstream_absent?: readonly string[] };

const pad = (n: number) => String(n).padStart(2, "0");
function parseDate(raw: string, locale?: unknown): ValidationValue {
  const text = raw.trim();
  const iso = /^(\d+)-(\d{2})-(\d{2})$/.exec(text);
  const slash = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  if (!iso && !slash) {
    if (/^\d{4}-\d{2}$/.test(text) || text === "") {
      return { valid: false, violation: "INCOMPLETE_DATE" };
    }
    if (/^\d{4,}-\d{2}-\d{2}$/.test(text)) {
      return { valid: false, violation: "DATE_OUTSIDE_TECHNICAL_RANGE" };
    }
    return { valid: false, violation: "UNSUPPORTED_DATE_FORMAT" };
  }
  if (slash && locale !== "DD/MM/YYYY" && locale !== "MM/DD/YYYY") {
    return { valid: false, violation: "AMBIGUOUS_DATE" };
  }
  const year = Number(iso ? iso[1] : slash![3]);
  const month = Number(iso ? iso[2] : locale === "DD/MM/YYYY" ? slash![2] : slash![1]);
  const day = Number(iso ? iso[3] : locale === "DD/MM/YYYY" ? slash![1] : slash![2]);
  if (year < 1 || year > 9999) return { valid: false, violation: "DATE_OUTSIDE_TECHNICAL_RANGE" };
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (month < 1 || month > 12 || day < 1 || day > days[month - 1]) {
    return { valid: false, violation: "INVALID_CALENDAR_DATE" };
  }
  return { valid: true, normalized: `${String(year).padStart(4, "0")}-${pad(month)}-${pad(day)}` };
}

export function validateDate(raw: unknown, locale?: unknown): ValidationValue {
  if (typeof raw !== "string") return { valid: false, violation: "INCOMPLETE_DATE" };
  return parseDate(raw, locale);
}

export function validateTimezone(value: unknown, required: boolean): TemporalValidationViolation | null {
  if (value == null || value === "") return required ? "MISSING_TIMEZONE" : null;
  if (typeof value !== "string") return "INVALID_TIMEZONE";
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value });
    return null;
  } catch (error) {
    if (error instanceof RangeError) return "INVALID_TIMEZONE";
    throw error;
  }
}

export function validateInput(input: VectorInput): ValidationValue {
  const timezoneError = validateTimezone(input.timezone, input.live_cycle === true);
  if (timezoneError) {
    return timezoneError === "MISSING_TIMEZONE"
      ? { failure_kind: "EXPECTED_REJECTION", violation: timezoneError,
        downstream_absent: ["personal_year", "personal_month", "personal_day",
          "cycle_signals", "relationships", "claims"] }
      : { failure_kind: "EXPECTED_REJECTION", violation: timezoneError };
  }
  if (!("raw_dob" in input) && !("dob" in input)) {
    return { valid: false, violation: "INCOMPLETE_DATE" };
  }
  const parsed = validateDate(input.raw_dob ?? input.dob, input.locale);
  if (!("valid" in parsed) || !parsed.valid) return parsed;
  if (input.reference_date !== undefined) {
    const ref = validateDate(input.reference_date);
    if (!("valid" in ref) || !ref.valid) return { valid: false, violation: "INVALID_CALENDAR_DATE" };
    if (parsed.normalized > ref.normalized) {
      return { failure_kind: "EXPECTED_REJECTION", violation: "FUTURE_DOB" };
    }
    const dobYear = Number(parsed.normalized.slice(0, 4));
    const refYear = Number(ref.normalized.slice(0, 4));
    const age = refYear - dobYear -
      Number(ref.normalized.slice(5) < parsed.normalized.slice(5));
    if (age > 120) {
      return { failure_kind: "EXPECTED_REJECTION", violation: "CONSUMER_AGE_EXCEEDED" };
    }
  }
  return parsed;
}
