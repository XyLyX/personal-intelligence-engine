import { validateDate, validateTimezone } from "./validation.ts";
import { reduceToDigit } from "./reduction.ts";

export interface CycleResult {
  readonly reading_date: string;
  readonly timezone: string;
  readonly personal_year: number;
  readonly personal_month: number;
  readonly personal_day: number;
}
export interface SavedReadingContext {
  readonly reading_date: string;
  readonly timezone: string;
  readonly methodology_version: "loshu-v1";
}

function checkedDate(value: string): string {
  const date = validateDate(value);
  if (!("valid" in date) || !date.valid) throw new RangeError("Invalid reading date");
  return date.normalized;
}

export function localReadingDate(instant: string, timezone: string): string {
  if (validateTimezone(timezone, true)) throw new RangeError("Invalid IANA timezone");
  const date = new Date(instant);
  if (!Number.isFinite(date.valueOf())) throw new RangeError("Invalid instant");
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(date);
  const get = (part: string) => parts.find(p => p.type === part)?.value;
  return checkedDate(`${get("year")}-${get("month")}-${get("day")}`);
}

/** Use the target calendar year, then chain year → month → day reductions. */
export function calculateCycles(dob: string, readingDate: string, timezone: string): CycleResult {
  const birth = checkedDate(dob);
  const reading_date = checkedDate(readingDate);
  if (validateTimezone(timezone, true)) throw new RangeError("Invalid IANA timezone");
  const birthDay = Number(birth.slice(8));
  const birthMonth = Number(birth.slice(5, 7));
  const yearDigits = [...reading_date.slice(0, 4)].map(Number);
  const calendarYearSum = yearDigits.reduce((sum, digit) => sum + digit, 0);
  const personal_year = reduceToDigit(birthDay + birthMonth + calendarYearSum).operational;
  const personal_month = reduceToDigit(personal_year + Number(reading_date.slice(5, 7))).operational;
  const personal_day = reduceToDigit(personal_month + Number(reading_date.slice(8))).operational;
  return { reading_date, timezone, personal_year, personal_month, personal_day };
}

export function saveReadingContext(reading_date: string, timezone: string): SavedReadingContext {
  const date = checkedDate(reading_date);
  if (validateTimezone(timezone, true)) throw new RangeError("Invalid IANA timezone");
  return Object.freeze({ reading_date: date, timezone, methodology_version: "loshu-v1" });
}

export function readSavedContext(snapshot: SavedReadingContext): SavedReadingContext {
  return snapshot;
}
