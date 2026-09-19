import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { sampleReading } from "./sampleReading.mjs";
import { calculateCoreNumbers } from "../vectors/adapters/coreNumbers.ts";
import { buildGrid } from "../vectors/adapters/grid.ts";
import { calculateCycles } from "../vectors/adapters/cycles.ts";
import { validateInput } from "../vectors/adapters/validation.ts";

const assets = new Map([
  ["/", ["./index.html", "text/html; charset=utf-8"]],
  ["/app.js", ["./app.js", "text/javascript; charset=utf-8"]],
  ["/styles.css", ["./styles.css", "text/css; charset=utf-8"]],
]);
const port = Number(process.env.PREVIEW_PORT ?? 4173);
if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error("Invalid PREVIEW_PORT");

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.writeHead(405, { "Content-Type": "application/json" }).end(JSON.stringify({ error: "Method not allowed" }));
    return;
  }
  if (url.pathname === "/api/reading") {
    const dob = url.searchParams.get("dob") ?? "";
    const date = url.searchParams.get("date") ?? "";
    const timezone = url.searchParams.get("timezone") ?? "";
    const validated = validateInput({ dob, reference_date: date, timezone, live_cycle: true });
    if (!("valid" in validated) || !validated.valid) {
      res.writeHead(400, { "Content-Type": "application/json" }).end(JSON.stringify({
        error: "Check the date of birth and reading date.", code: "violation" in validated ? validated.violation : "INVALID_DATE",
      }));
      return;
    }
    try {
      const payload = {
        status: "PRIVATE_PREVIEW", methodology: "loshu-v1", dob: validated.normalized,
        core: calculateCoreNumbers(validated.normalized),
        grid: buildGrid(validated.normalized),
        cycles: calculateCycles(validated.normalized, date, timezone),
      };
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" }).end(JSON.stringify({
        ...payload, sample: sampleReading(payload),
      }));
    } catch {
      res.writeHead(400, { "Content-Type": "application/json" }).end(JSON.stringify({ error: "Invalid reading date or timezone" }));
    }
    return;
  }
  if (url.pathname === "/api/compare") {
    const dob = url.searchParams.get("dob") ?? "";
    const otherDob = url.searchParams.get("other_dob") ?? "";
    const date = url.searchParams.get("date") ?? "";
    const timezone = url.searchParams.get("timezone") ?? "";
    const context = url.searchParams.get("context") ?? "";
    const first = validateInput({ dob, reference_date: date, timezone, live_cycle: true });
    const second = validateInput({ dob: otherDob, reference_date: date, timezone, live_cycle: true });
    if (!("valid" in first) || !first.valid || !("valid" in second) || !second.valid ||
      !["Partner", "Family", "Friend", "Work"].includes(context)) {
      res.writeHead(400, { "Content-Type": "application/json" }).end(JSON.stringify({
        error: "Enter two valid birthdates and choose a relationship context.",
      }));
      return;
    }
    const left = buildGrid(first.normalized), right = buildGrid(second.normalized);
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" }).end(JSON.stringify({
      status: "EVIDENCE_ONLY", context, methodology: "loshu-v1", reading_date: date, timezone,
      profiles: [
        { dob: first.normalized, core: calculateCoreNumbers(first.normalized), grid: left },
        { dob: second.normalized, core: calculateCoreNumbers(second.normalized), grid: right },
      ],
      shared_grid_digits: Array.from({ length: 9 }, (_, index) => index + 1)
        .filter(digit => left.frequencies[digit] > 0 && right.frequencies[digit] > 0),
    }));
    return;
  }
  const asset = assets.get(url.pathname);
  if (!asset) { res.writeHead(404).end("Not found"); return; }
  try {
    const body = await readFile(new URL(asset[0], import.meta.url));
    res.writeHead(200, { "Content-Type": asset[1], "X-Content-Type-Options": "nosniff" }).end(body);
  } catch {
    res.writeHead(500).end("Preview asset unavailable");
  }
});
server.listen(port, "127.0.0.1", () => {
  process.stdout.write(`Private preview: http://127.0.0.1:${server.address().port}\n`);
});
