const $ = (id) => document.getElementById(id);
const form = $("reading-form");
const dateParts = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Dubai", year: "numeric", month: "2-digit", day: "2-digit",
}).formatToParts(new Date());
const part = (type) => dateParts.find((p) => p.type === type).value;
$("date").value = `${part("year")}-${part("month")}-${part("day")}`;

for (const button of document.querySelectorAll(".detail-link")) {
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-controls", button.dataset.target);
  button.addEventListener("click", () => {
    const panel = $(button.dataset.target);
    panel.hidden = !panel.hidden;
    button.setAttribute("aria-expanded", String(!panel.hidden));
    button.firstChild.textContent = panel.hidden ? "Show calculation " : "Hide calculation ";
  });
}

function render(data) {
  $("driver").textContent = data.core.driver.operational;
  $("conductor").textContent = data.core.conductor.operational;
  $("driver-detail").textContent = `Day ${Number(data.dob.slice(-2))} → ${data.core.driver.steps.join(" → ")}`;
  $("conductor-detail").textContent = `DOB digits ${data.core.conductor_digits.join(" + ")} = ${data.core.conductor_sum} → ${data.core.conductor.steps.join(" → ")}`;
  $("reading-label").textContent = `READING DATE / ${data.cycles.reading_date}`;
  $("missing").textContent = data.grid.missing.length ? data.grid.missing.join(" · ") : "None";
  $("zeroes").textContent = data.grid.zero_count;
  $("year").textContent = data.cycles.personal_year;
  $("month").textContent = data.cycles.personal_month;
  $("day").textContent = data.cycles.personal_day;
  const grid = $("lo-shu-grid");
  grid.replaceChildren();
  for (const digit of [4, 9, 2, 3, 5, 7, 8, 1, 6]) {
    const count = data.grid.frequencies[digit];
    const cell = document.createElement("div");
    cell.className = count ? "grid-cell" : "grid-cell absent";
    cell.setAttribute("aria-label", `Digit ${digit}: ${count} occurrence${count === 1 ? "" : "s"}`);
    const number = document.createElement("strong");
    number.textContent = digit;
    const frequency = document.createElement("small");
    frequency.textContent = count ? `${count} ×` : "—";
    cell.append(number, frequency);
    grid.append(cell);
  }
  $("results").hidden = false;
}

async function loadReading() {
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  $("error").hidden = true;
  try {
    const params = new URLSearchParams({ dob: $("dob").value, date: $("date").value });
    const response = await fetch(`/api/reading?${params}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "The reading could not be calculated.");
    render(data);
  } catch (error) {
    $("results").hidden = true;
    $("error").textContent = error.message;
    $("error").hidden = false;
  } finally {
    button.disabled = false;
  }
}

form.addEventListener("submit", (event) => { event.preventDefault(); loadReading(); });
loadReading();
