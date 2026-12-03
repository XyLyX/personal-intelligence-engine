import { buildGrid } from "./grid.ts";
import { calculateCoreNumbers } from "./coreNumbers.ts";
import { calculateCycles } from "./cycles.ts";
import { countFrequencyTrace, valueCalculationTrace, type SignalEvidence, type CountFrequencyTrace, type ValueCalculationTrace } from "./signals.ts";
import { isDeepStrictEqual } from "node:util";

type Parent = CountFrequencyTrace | ValueCalculationTrace;
export function calculateTraceRegistry(dob: string, referenceDate: string, timezone: string, scope: string): readonly Parent[] {
  if (!scope.trim()) throw new RangeError("Missing reading scope");
  const grid = buildGrid(dob);
  const core = calculateCoreNumbers(dob);
  const cycles = calculateCycles(dob, referenceDate, timezone);
  return Object.freeze([
    countFrequencyTrace(grid.frequencies, `trace:COUNT_FREQUENCY:${scope}`),
    valueCalculationTrace("DRIVER", core.driver.operational, `trace:CALCULATE_DRIVER:${scope}`),
    valueCalculationTrace("CONDUCTOR", core.conductor.operational, `trace:CALCULATE_CONDUCTOR:${scope}`),
    valueCalculationTrace("PERSONAL_YEAR", cycles.personal_year, `trace:CALCULATE_PERSONAL_YEAR:${scope}`),
    valueCalculationTrace("PERSONAL_MONTH", cycles.personal_month, `trace:CALCULATE_PERSONAL_MONTH:${scope}`),
    valueCalculationTrace("PERSONAL_DAY", cycles.personal_day, `trace:CALCULATE_PERSONAL_DAY:${scope}`),
  ]);
}

export function assertTraceClosure(signals: readonly SignalEvidence[], registry: readonly Parent[]): void {
  const byId = new Map(registry.map(trace => [trace.trace_id, trace]));
  if (byId.size !== registry.length) throw new RangeError("Duplicate calculation trace ID");
  for (const signal of signals) {
    const parent = byId.get(signal.trace_ref);
    if (!parent || !isDeepStrictEqual(parent, signal.parent_trace) ||
      signal.derive_trace.parent_trace_ids.length !== 1 ||
      signal.derive_trace.parent_trace_ids[0] !== parent.trace_id ||
      parent.rule_version !== "loshu-v1" || signal.derive_trace.rule_version !== "loshu-v1")
      throw new RangeError("Unresolved or inconsistent calculation trace");
  }
}
