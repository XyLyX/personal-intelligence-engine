import { spawn } from "node:child_process";
import { once } from "node:events";
import { test } from "node:test";
import { strict as assert } from "node:assert";

const child = spawn(process.execPath, ["--experimental-strip-types", "preview/server.mjs"], {
  env: { ...process.env, PREVIEW_PORT: "0" }, stdio: ["ignore", "pipe", "pipe"],
});
let output = "";
child.stderr.on("data", (chunk) => { output += chunk.toString(); });
const url = await new Promise((resolve, reject) => {
  const timeout = setTimeout(() => { child.kill(); reject(new Error(`Preview startup timed out: ${output}`)); }, 10000);
  child.stdout.on("data", (chunk) => {
    const match = chunk.toString().match(/http:\/\/127\.0\.0\.1:\d+/);
    if (match) { clearTimeout(timeout); resolve(match[0]); }
  });
  child.once("exit", (code) => { clearTimeout(timeout); reject(new Error(`Preview exited ${code}: ${output}`)); });
});

test.after(async () => {
  child.kill();
  if (child.exitCode === null) await once(child, "exit");
});

test("sample birthdate exposes traceable test-only reading and local cycle context", async () => {
  const response = await fetch(`${url}/api/reading?dob=1974-08-24&date=2026-09-19&timezone=Asia%2FDubai`);
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.core.driver.operational, 6);
  assert.equal(data.core.conductor.operational, 8);
  assert.equal(data.cycles.timezone, "Asia/Dubai");
  assert.deepEqual(data.grid.missing, [3, 5, 6]);
  assert.equal(data.sample.status, "EDITORIAL_SAMPLE_TEST_ONLY");
  assert.equal(data.sample.questions.length, 3);
  assert.ok(data.sample.cards.every(card => card.evidence.length));
});

test("another DOB remains calculations-only and an invalid timezone is rejected", async () => {
  const other = await fetch(`${url}/api/reading?dob=1976-09-05&date=2026-09-19&timezone=Europe%2FLondon`);
  assert.equal(other.status, 200);
  const data = await other.json();
  assert.equal(data.sample, null);
  assert.equal(data.cycles.timezone, "Europe/London");
  const invalid = await fetch(`${url}/api/reading?dob=1974-08-24&date=2026-09-19&timezone=Invalid%2FPlace`);
  assert.equal(invalid.status, 400);
});

test("People compares two validated DOB grids without an interpretation verdict", async () => {
  const response = await fetch(`${url}/api/compare?dob=1974-08-24&other_dob=1976-09-05&timezone=Asia%2FDubai&context=Partner`);
  assert.equal(response.status, 200);
  const comparison = await response.json();
  assert.equal(comparison.status, "EVIDENCE_ONLY");
  assert.deepEqual(comparison.shared_grid_digits, [1, 7, 9]);
  assert.equal(comparison.profiles.length, 2);
  assert.ok(!("compatibility_score" in comparison));
  assert.ok(!("verdict" in comparison));
  // A historical cycle date has no bearing on a birth-grid comparison.
  const historical = await fetch(`${url}/api/compare?dob=1974-08-24&other_dob=1976-09-05&date=1975-01-01&timezone=Asia%2FDubai&context=Partner`);
  assert.equal(historical.status, 200);
  const invalid = await fetch(`${url}/api/compare?dob=1974-08-24&other_dob=1976-02-30&timezone=Asia%2FDubai&context=Partner`);
  assert.equal(invalid.status, 400);
  const problem = await invalid.json();
  assert.equal(problem.field, "other_dob");
  assert.equal(problem.code, "INVALID_CALENDAR_DATE");
  assert.match(problem.error, /other person's birthdate/i);
});
