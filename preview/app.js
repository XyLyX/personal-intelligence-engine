const $ = (id) => document.getElementById(id);
const form = $("reading-form");
const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
const dateParts = new Intl.DateTimeFormat("en-US", {
  timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit",
}).formatToParts(new Date());
const part = (type) => dateParts.find((p) => p.type === type).value;
$("date").value = `${part("year")}-${part("month")}-${part("day")}`;
let currentReading = null;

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
  currentReading = data;
  renderSample(data.sample);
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
  $("method-note").textContent = `Methodology: ${data.methodology} · Time zone: ${data.cycles.timezone} · Date: ${data.cycles.reading_date}`;
  $("compare-results").hidden = true;
  $("compare-error").hidden = true;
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

function renderSample(sample) {
  $("sample-reading").hidden = !sample;
  $("ask-sample").hidden = !sample;
  $("ask-nav").hidden = !sample;
  $("other-dob").hidden = Boolean(sample);
  const container = $("sample-cards");
  container.replaceChildren();
  $("ask-options").replaceChildren();
  $("ask-answer").replaceChildren();
  if (!sample) return;
  for (const card of sample.cards) {
    const article = document.createElement("article");
    article.className = `sample-card sample-${card.id}`;
    const label = document.createElement("span");
    label.className = "eyebrow";
    label.textContent = card.label;
    const title = document.createElement("h3");
    title.textContent = card.title;
    const paragraph = document.createElement("p");
    paragraph.textContent = card.text;
    article.append(label, title, paragraph, evidenceDetails(card));
    container.append(article);
  }
  for (const [index, question] of sample.questions.entries()) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = question.question;
    button.className = "ask-option";
    button.setAttribute("aria-pressed", String(index === 0));
    button.addEventListener("click", () => selectQuestion(question, button));
    $("ask-options").append(button);
  }
  selectQuestion(sample.questions[0], $("ask-options").firstChild);
}

function evidenceDetails(item) {
  const details = document.createElement("details");
  details.className = "sample-evidence";
  const summary = document.createElement("summary");
  summary.textContent = "Why am I seeing this?";
  const explanation = document.createElement("div");
  explanation.className = "evidence-content";
  const intro = document.createElement("p");
  intro.textContent = item.claim_refs.length
    ? `Proposed claims: ${item.claim_refs.join(", ")}${item.relationship_ref ? ` · ${item.relationship_ref}` : ""}`
    : "This is a direct observation of the birth grid, with no interpretive claim.";
  explanation.append(intro);
  const list = document.createElement("ul");
  for (const evidence of item.evidence) {
    const row = document.createElement("li");
    row.textContent = `${evidence.source}: ${evidence.digit}${evidence.frequency === null ? "" : ` (${evidence.frequency} in birthdate)`} · ${evidence.layer}${evidence.frequency === 0 ? " · absent, not a negative judgment" : ` · proposed themes: ${evidence.themes.join(", ").toLowerCase()}`} · ${evidence.trace_ref}`;
    list.append(row);
  }
  explanation.append(list);
  if (item.line_states) {
    const lineStates = document.createElement("p");
    lineStates.textContent = `Grid lines: ${Object.entries(item.line_states).map(([line, state]) => `${line.replace("row_", "").replace("col_", "").replace("diag_", "")} ${state.toLowerCase().replace("_", " ")}`).join(" · ")}`;
    explanation.append(lineStates);
  }
  details.append(summary, explanation);
  return details;
}

function selectQuestion(question, selected) {
  for (const button of $("ask-options").children) button.setAttribute("aria-pressed", String(button === selected));
  const title = document.createElement("h3");
  title.textContent = question.question;
  const answer = document.createElement("p");
  answer.textContent = question.answer;
  const label = document.createElement("span");
  label.className = "eyebrow";
  label.textContent = "EVIDENCE-BOUND SAMPLE ANSWER";
  const disclaimer = document.createElement("p");
  disclaimer.className = "ask-disclaimer";
  disclaimer.textContent = "Numerological interpretations are for personal reflection and entertainment and aren't scientifically validated predictions.";
  $("ask-answer").replaceChildren(label, title, answer, disclaimer, evidenceDetails(question));
}

async function loadReading() {
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  $("error").hidden = true;
  try {
    const params = new URLSearchParams({ dob: $("dob").value, date: $("date").value, timezone });
    const response = await fetch(`/api/reading?${params}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "The reading could not be calculated.");
    render(data);
  } catch (error) {
    currentReading = null;
    $("results").hidden = true;
    $("error").textContent = error.message;
    $("error").hidden = false;
  } finally {
    button.disabled = false;
  }
}

$("compare-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  $("compare-error").hidden = true;
  $("compare-results").hidden = true;
  const button = event.currentTarget.querySelector("button");
  button.disabled = true;
  try {
    const params = new URLSearchParams({ dob: currentReading.dob, other_dob: $("other-dob").value,
      date: currentReading.cycles.reading_date, timezone: currentReading.cycles.timezone,
      context: $("context").value });
    const response = await fetch(`/api/compare?${params}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not compare the two dates.");
    const profiles = document.createElement("div");
    profiles.className = "people-profiles";
    for (const [index, profile] of data.profiles.entries()) {
      const panel = document.createElement("div");
      const heading = document.createElement("h3");
      heading.textContent = `${index === 0 ? "Your" : "Other"} date · ${profile.dob}`;
      const description = document.createElement("p");
      description.textContent = `Driver ${profile.core.driver.operational} · Conductor ${profile.core.conductor.operational} · Grid digits ${profile.grid.grid_digits.join(", ")}`;
      panel.append(heading, description);
      profiles.append(panel);
    }
    const shared = document.createElement("p");
    shared.className = "people-shared";
    shared.textContent = `Shared birth-grid digits: ${data.shared_grid_digits.length ? data.shared_grid_digits.join(" · ") : "none"}. ${data.context} is a viewing context only; no compatibility verdict is calculated.`;
    $("compare-results").replaceChildren(profiles, shared);
    $("compare-results").hidden = false;
  } catch (error) {
    $("compare-error").textContent = error.message;
    $("compare-error").hidden = false;
  } finally {
    button.disabled = false;
  }
});

const decisionKey = "personal-intelligence-preview-decisions-v1";
function readDecisions() {
  try {
    const notes = JSON.parse(localStorage.getItem(decisionKey) || "[]");
    return Array.isArray(notes) ? notes.filter(note => note && typeof note.text === "string"
      && typeof note.id === "string").slice(0, 30) : [];
  } catch { return []; }
}
function renderDecisions() {
  const container = $("saved-decisions");
  container.replaceChildren();
  for (const note of readDecisions()) {
    const card = document.createElement("article");
    const text = document.createElement("p");
    text.textContent = note.text;
    const metadata = document.createElement("small");
    metadata.textContent = `Saved ${note.saved_at} · Birthdate ${note.dob} · Reading date ${note.date} (${note.timezone}) · Driver ${note.driver} / Conductor ${note.conductor}`;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Delete note";
    remove.addEventListener("click", () => {
      try {
        localStorage.setItem(decisionKey, JSON.stringify(readDecisions().filter(item => item.id !== note.id)));
        renderDecisions();
      } catch { $("decision-message").textContent = "Could not delete the note from this browser."; }
    });
    card.append(text, metadata, remove);
    container.append(card);
  }
}
$("decision-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!currentReading) return;
  const note = $("decision-text").value.trim();
  if (!note) return;
  const saved = {
    id: crypto.randomUUID(), text: note, saved_at: new Date().toLocaleString(),
    dob: currentReading.dob, date: currentReading.cycles.reading_date,
    timezone: currentReading.cycles.timezone, driver: currentReading.core.driver.operational,
    conductor: currentReading.core.conductor.operational,
  };
  try {
    localStorage.setItem(decisionKey, JSON.stringify([saved, ...readDecisions()].slice(0, 30)));
    $("decision-text").value = "";
    $("decision-message").textContent = "Saved in this browser. You can delete it below.";
    renderDecisions();
  } catch { $("decision-message").textContent = "This browser did not allow the note to be saved."; }
});

form.addEventListener("submit", (event) => { event.preventDefault(); loadReading(); });
form.addEventListener("input", () => {
  currentReading = null;
  $("results").hidden = true;
  $("error").hidden = true;
});
$("compare-form").addEventListener("input", () => { $("compare-results").hidden = true; });
renderDecisions();
loadReading();
