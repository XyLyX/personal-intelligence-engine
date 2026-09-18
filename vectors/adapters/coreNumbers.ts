import { validateDate } from "./validation.ts";
import { reduceToDigit, type ReductionResult } from "./reduction.ts";

export interface CoreNumbers {
  readonly driver: ReductionResult;
  readonly conductor: ReductionResult;
  readonly conductor_digits: readonly number[];
  readonly conductor_sum: number;
}

/** Driver uses the calendar day; Conductor uses every DOB digit including zero. */
export function calculateCoreNumbers(dob: string): CoreNumbers {
  const checked = validateDate(dob);
  if (!("valid" in checked) || !checked.valid) {
    throw new RangeError("Core numbers require a valid canonical DOB");
  }
  const day = Number(checked.normalized.slice(8));
  const conductor_digits = [...checked.normalized.replaceAll("-", "")].map(Number);
  const conductor_sum = conductor_digits.reduce((sum, digit) => sum + digit, 0);
  return {
    driver: reduceToDigit(day),
    conductor: reduceToDigit(conductor_sum),
    conductor_digits,
    conductor_sum,
  };
}
