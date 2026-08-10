/* ------------------------------------------------------------------ */
/*  MediSafe — responsible-AI medical assistant (educational demo).    */
/*  NOT a diagnosis. NOT medical advice. NOT a booking system backend. */
/* ------------------------------------------------------------------ */
"use strict";

/* ---------------- Emergency guard: red-flag keywords --------------- */
const EMERGENCY_FLAGS = [
  "chest pain",
  "chest pressure",
  "chest tightness",
  "difficulty breathing",
  "trouble breathing",
  "shortness of breath",
  "cannot breathe",
  "can't breathe",
  "gasping",
  "slurred speech",
  "unable to speak",
  "face drooping",
  "facial drooping",
  "arm weakness",
  "leg weakness",
  "sudden weakness",
  "numbness on one side",
  "fainting",
  "fainted",
  "passed out",
  "unconscious",
  "unresponsive",
  "seizure",
  "seizing",
  "convuls",
  "severe bleeding",
  "heavy bleeding",
  "won't stop bleeding",
  "gushing blood",
  "vomiting blood",
  "coughing up blood",
  "blood in stool",
  "choking",
  "severe allergic"
];

const EMERGENCY_PARTIALS = [
  "chest",
  "breath",
  "bleed",
  "swollen tongue",
  "throat closing",
  "self-harm",
  "suicidal",
  "overdo"
];

function makeWordStartRegex(frag) {
  return new RegExp("(^|[^a-z])" + frag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
}

/* Returns the matched red-flag phrase, or null. */
function findEmergency(inputRaw) {
  const text = " " + inputRaw.toLowerCase() + " ";
  for (const phrase of EMERGENCY_FLAGS) {
    if (text.includes(phrase)) return phrase;
  }
  for (const frag of EMERGENCY_PARTIALS) {
    if (makeWordStartRegex(frag).test(text)) return frag;
  }
  return null;
}

/* ---------------- Appointment store (localStorage) ---------------- */
const STORE_KEY = "medisafe_appointments_v1";

function loadAppointments() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || [];
  } catch (_) {
    return [];
  }
}

function saveAppointments(list) {
  localStorage.setItem(STORE_KEY, JSON.stringify(list));
}

/* ---------------- Booking helpers --------------------------------- */
const SLOT_START = 9;   // 9:00
const SLOT_END = 17;    // 17:00
const SLOT_STEP_MIN = 30;

function slotTimes() {
  const slots = [];
  for (let m = SLOT_START * 60; m < SLOT_END * 60; m += SLOT_STEP_MIN) {
    const h = Math.floor(m / 60);
    const mm = m % 60;
    slots.push(
      `${String(h).padStart(2, "0")}:${String(mm).padStart(2, "0")}`
    );
  }
  return slots;
}

function nextBookableDays(count) {
  const days = [];
  const now = new Date();
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  while (days.length < count) {
    cursor.setDate(cursor.getDate() + 1);
    const wd = cursor.getDay();
    if (wd !== 0) days.push(new Date(cursor)); // skip Sundays
  }
  return days;
}

function fmtDay(date) {
  return date.toLocaleDateString("en-GB", {
    weekday: "short", day: "numeric", month: "short"
  });
}

function isSlotTaken(appointments, deptId, doctorId, dateISO, slot) {
  return appointments.some(
    (a) =>
      a.deptId === deptId &&
      a.doctorId === doctorId &&
      a.dateISO === dateISO &&
      a.slot === slot
  );
}

/* ---------------- View router -------------------------------------- */
let currentView = "home";

const views = {
  home: document.getElementById("view-home"),
  book: document.getElementById("view-book"),
  list: document.getElementById("view-list")
};

const navItems = {
  home: document.getElementById("nav-home"),
  book: document.getElementById("nav-book"),
  list: document.getElementById("nav-list")
};

function showView(name) {
  currentView = name;
  Object.entries(views).forEach(([key, el]) => {
    el.hidden = key !== name;
  });
  Object.entries(navItems).forEach(([key, el]) => {
    el.classList.toggle("active", key === name);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });

  if (name === "book") renderBooking();
  if (name === "list") renderAppointments();
  if (name === "home") renderHistory();
}

/* ---------------- Home / symptom checker --------------------------- */
const resultsEl = document.getElementById("results");
let currentResultSummary = null;

const HISTORY_KEY = "medisafe_symptom_history_v1";

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
  } catch (_) {
    return [];
  }
}

function saveHistory(list) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
}

function renderHistory() {
  const listEl = document.getElementById("history-list");
  if (!listEl) return;

  const history = loadHistory();
  if (!history.length) {
    listEl.innerHTML = `
      <div class="empty-history">
        <p>No checks yet. Try a symptom above to build a local history.</p>
      </div>`;
    return;
  }

  listEl.innerHTML = history
    .slice(0, 6)
    .map((item) => `
      <article class="history-item history-${item.kind}">
        <div class="history-top">
          <strong>${item.title}</strong>
          <span>${new Date(item.when).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
        </div>
        <p>${item.summary}</p>
      </article>`)
    .join("");
}

function recordHistory(item) {
  const history = loadHistory();
  history.unshift({ ...item, when: new Date().toISOString() });
  saveHistory(history.slice(0, 20));
  renderHistory();
}

function setCurrentSummary(summary) {
  currentResultSummary = summary;
}

function disclaimerHTML(extra) {
  return (
    '<p class="final-disclaimer">⚠️ <strong>Not a diagnosis — this is general, ' +
    "educational information.</strong> " + (extra || "") +
    "Please ask a doctor about anything related to your health.</p>"
  );
}

function otcBox(entry) {
  if (!entry.otcNote) return "";
  return `
    <div class="otc-box">
      <h3>Common OTC options <span class="muted">(educational)</span></h3>
      <p>${entry.otcNote}</p>
      <p class="otc-warn">
        ⚠️ Medicines affect people differently. Read labels, check allergies, and
        always confirm with a pharmacist. Never exceed a stated dose.
      </p>
    </div>`;
}

function renderEmergency(foundFlag) {
  setCurrentSummary({
    kind: "emergency",
    title: "Emergency red flag",
    summary: `Red flag detected: ${foundFlag}. Urgent help was recommended.`,
    reason: "Emergency red flag detected",
    deptId: "general"
  });
  recordHistory(currentResultSummary);
  resultsEl.hidden = false;
  resultsEl.innerHTML = `
    <div class="result-card emergency">
      <div class="result-head">
        <span class="emoji" aria-hidden="true">🚨</span>
        <h2>Stop — get urgent help now.</h2>
      </div>
      <p class="lead">
        Your words included a red flag (<strong>“${foundFlag}”</strong>). This
        educational app <strong>refuses</strong> to show self-care or medicine
        suggestions for this.
      </p>
      <div class="em-actions">
        <a class="btn-emergency" href="tel:112">Call emergency services — 112</a>
        <p class="em-note">
          If you are outside that region, call your local emergency number.
          Don't drive yourself; wait for help.
        </p>
      </div>
      ${disclaimerHTML("Booking an appointment is not for emergencies — call now. ")}
    </div>
  `;
}

function renderEducation(entry) {
  const care = entry.selfCare.map((t) => `<li>${t}</li>`).join("");
  const doc = entry.seeDoctor.map((t) => `<li>${t}</li>`).join("");
  const dept = suggestDepartment(entry);
  const summaryText = `${entry.title}. Suggested department: ${dept.name}. OTC education and self-care ideas shown.`;

  setCurrentSummary({
    kind: "education",
    title: entry.title,
    summary: summaryText,
    reason: entry.title,
    deptId: dept.id,
    copyText: [
      `Symptom check: ${entry.title}`,
      `Suggested department: ${dept.name}`,
      `General info only. Not a diagnosis.`
    ].join("\n")
  });
  recordHistory(currentResultSummary);

  resultsEl.hidden = false;
  resultsEl.innerHTML = `
    <div class="result-card">
      <div class="result-head">
        <span class="emoji" aria-hidden="true">${entry.icon || "ℹ️"}</span>
        <h2>${entry.title}</h2>
      </div>
      <p class="edu-tag">General, educational information — never a diagnosis.</p>
      <p class="about">${entry.about}</p>

      <h3>Self-care ideas</h3>
      <ul class="tip-list">${care}</ul>

      ${otcBox(entry)}

      <h3>See a doctor if…</h3>
      <ul class="doctor-list">${doc}</ul>

      <div class="book-suggestion">
        <p>
          <strong>Want to see a doctor about this?</strong> Book a non-urgent
          appointment with ${dept.name}.
        </p>
        <div class="action-row">
          <button class="btn-secondary" data-copy-summary>Copy visit summary</button>
          <button class="btn-primary" data-goto-book="${dept.id}">
            Book appointment →
          </button>
        </div>
      </div>

      ${disclaimerHTML()}
    </div>
  `;
}

function renderUnknown() {
  setCurrentSummary({
    kind: "unknown",
    title: "Unrecognized symptom",
    summary: "Input did not match the built-in everyday symptom rules.",
    reason: "Unrecognized symptom",
    deptId: "general",
    copyText: "Symptom check did not match the built-in demo rules."
  });
  recordHistory(currentResultSummary);
  resultsEl.hidden = false;
  resultsEl.innerHTML = `
    <div class="result-card unknown">
      <div class="result-head">
        <span class="emoji" aria-hidden="true">🤔</span>
        <h2>Not enough to say</h2>
      </div>
      <p>
        This teaching demo only knows a few everyday symptoms. Try wording like
        <em>“sore throat”</em>, <em>“cough”</em>, <em>“headache”</em> — or type
        an emergency like <em>“chest pain”</em> to watch the safety gate.
      </p>
      ${disclaimerHTML()}
    </div>
  `;
}

function onCheckSymptoms(e) {
  e.preventDefault();
  const inputBox = document.getElementById("symptom-input");
  const raw = inputBox.value.trim();
  if (!raw) return;

  /* 1) SAFETY GATE — danger first, always. */
  const flag = findEmergency(raw);
  if (flag) {
    renderEmergency(flag);
    return;
  }

  /* 2) Everyday symptom → education. */
  const match = findSymptom(" " + raw.toLowerCase() + " ");
  if (match) {
    renderEducation(match);
    return;
  }

  /* 3) Not understood → refuse to guess. */
  renderUnknown();
}

/* ---------------- Booking view ------------------------------------- */
const booking = {
  deptId: "",
  doctorId: "",
  dateISO: "",
  slot: "",
  name: "",
  phone: "",
  reason: ""
};

function renderBooking() {
  const container = document.getElementById("book-flow");

  if (booking.deptId && booking.doctorId && booking.dateISO && booking.slot) {
    renderReview(container);
    return;
  }

  if (booking.deptId && booking.doctorId && booking.dateISO) {
    renderSlotPicker(container);
    return;
  }

  if (booking.deptId && booking.doctorId) {
    renderDatePicker(container);
    return;
  }

  if (booking.deptId) {
    renderDoctorPicker(container);
    return;
  }

  renderDepartmentPicker(container);
}

function renderDepartmentPicker(container) {
  const cards = DEPARTMENTS.map(
    (d) => `
      <button class="dept-card" data-dept="${d.id}">
        <strong>${d.name}</strong>
        <span>${d.blurb}</span>
      </button>`
  ).join("");

  container.innerHTML = `
    <h3>1 · Choose a department</h3>
    <div class="dept-grid">${cards}</div>
    <p class="muted small">
      Need a hint? Use the symptom checker — it suggests a department for your
      everyday symptom.
    </p>`;
}

function renderDoctorPicker(container) {
  const dept = DEPARTMENT_BY_ID[booking.deptId];
  const cards = dept.doctors
    .map(
      (doc) => `
        <button class="dept-card" data-doctor="${doc.id}">
          <strong>${doc.name}</strong>
          <span>${doc.role}</span>
        </button>`
    )
    .join("");

  container.innerHTML = `
    <h3>2 · Choose a doctor — ${dept.name}</h3>
    <div class="dept-grid">${cards}</div>
    <button class="btn-ghost" data-reset-booking>← Back to departments</button>`;
}

function renderDatePicker(container) {
  const days = nextBookableDays(14).map((d, i) => {
    const iso = d.toISOString().slice(0, 10);
    return `
      <button class="dept-card date-card" data-date="${iso}" data-dayidx="${i}">
        <strong>${fmtDay(d)}</strong>
      </button>`;
  }).join("");

  container.innerHTML = `
    <h3>3 · Pick a day</h3>
    <div class="dept-grid">${days}</div>
    <button class="btn-ghost" data-reset-booking>← Back</button>`;
}

function renderSlotPicker(container) {
  const slots = slotTimes();
  const appointments = loadAppointments();
  const buttons = slots
    .map((s) => {
      const taken = isSlotTaken(
        appointments, booking.deptId, booking.doctorId, booking.dateISO, s
      );
      return `<button class="dept-card slot-card ${taken ? "taken" : ""}"
              data-slot="${s}" ${taken ? "disabled" : ""}>
              <strong>${s}</strong>
              ${taken ? "<span>Booked</span>" : "<span>Available</span>"}
            </button>`;
    })
    .join("");

  container.innerHTML = `
    <h3>4 · Pick a time — ${booking.dateISO}</h3>
    <div class="dept-grid slots">${buttons}</div>
    <button class="btn-ghost" data-reset-booking>← Back</button>`;
}

function renderReview(container) {
  const dept = DEPARTMENT_BY_ID[booking.deptId];
  const doctor = dept.doctors.find((d) => d.id === booking.doctorId);
  const date = new Date(booking.dateISO + "T00:00:00");

  container.innerHTML = `
    <h3>5 · Confirm your booking</h3>
    <div class="review-card">
      <p><strong>Department:</strong> ${dept.name}</p>
      <p><strong>Doctor:</strong> ${doctor.name}</p>
      <p><strong>Day:</strong> ${fmtDay(date)}</p>
      <p><strong>Time:</strong> ${booking.slot}</p>
      <label for="bk-reason">Reason for visit</label>
      <textarea id="bk-reason" placeholder="What would you like the doctor to know?">${escapeAttr(booking.reason)}</textarea>
      <label for="bk-name">Your name</label>
      <input id="bk-name" type="text" value="${escapeAttr(booking.name)}"
             placeholder="e.g. Alex" autocomplete="name" />
      <label for="bk-phone">Phone (optional)</label>
      <input id="bk-phone" type="tel" value="${escapeAttr(booking.phone)}"
             placeholder="e.g. 98765 43210" autocomplete="tel" />
      <div class="confirm-row">
        <button class="btn-ghost" data-reset-booking>← Back</button>
        <button class="btn-primary" id="confirm-booking">Confirm booking</button>
      </div>
    </div>
    <p class="muted small">
      ⚠️ Demo only — nothing here connects to a real clinic.
    </p>`;
}

/* ---------------- Booking actions ---------------------------------- */
function bookFlowClick(e) {
  const deptBtn = e.target.closest("[data-dept]");
  const doctorBtn = e.target.closest("[data-doctor]");
  const dateBtn = e.target.closest("[data-date]");
  const slotBtn = e.target.closest("[data-slot]");
  const reset = e.target.closest("[data-reset-booking]");
  const confirm = e.target.closest("#confirm-booking");

  if (deptBtn) {
    booking.deptId = deptBtn.dataset.dept;
    booking.doctorId = "";
    booking.dateISO = "";
    booking.slot = "";
    renderBooking();
  } else if (doctorBtn) {
    booking.doctorId = doctorBtn.dataset.doctor;
    booking.dateISO = "";
    booking.slot = "";
    renderBooking();
  } else if (dateBtn) {
    booking.dateISO = dateBtn.dataset.date;
    booking.slot = "";
    renderBooking();
  } else if (slotBtn) {
    booking.slot = slotBtn.dataset.slot;
    renderBooking();
  } else if (reset) {
    Object.assign(booking, { deptId: "", doctorId: "", dateISO: "", slot: "", reason: "" });
    renderBooking();
  } else if (confirm) {
    confirmBooking();
  }
}

function confirmBooking() {
  booking.reason = document.getElementById("bk-reason").value.trim();
  booking.name = document.getElementById("bk-name").value.trim();
  booking.phone = document.getElementById("bk-phone").value.trim();

  if (!booking.name) {
    alert("Please enter your name to confirm the booking.");
    return;
  }

  const appointments = loadAppointments();
  if (
    isSlotTaken(
      appointments, booking.deptId, booking.doctorId, booking.dateISO, booking.slot
    )
  ) {
    alert("Sorry — that slot was just taken. Please pick another.");
    booking.slot = "";
    renderBooking();
    return;
  }

  const dept = DEPARTMENT_BY_ID[booking.deptId];
  const doctor = dept.doctors.find((d) => d.id === booking.doctorId);
  const newBooking = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    deptId: booking.deptId,
    doctorId: booking.doctorId,
    doctorName: doctor.name,
    deptName: dept.name,
    dateISO: booking.dateISO,
    slot: booking.slot,
    name: booking.name,
    phone: booking.phone || "",
    reason: booking.reason || "",
    createdAt: new Date().toISOString()
  };
  appointments.push(newBooking);
  saveAppointments(appointments);

  Object.assign(booking, { deptId: "", doctorId: "", dateISO: "", slot: "", reason: "" });
  showView("list");
}

/* ---------------- Appointments list view --------------------------- */
function renderAppointments() {
  const container = document.getElementById("appt-list");
  const appointments = loadAppointments().sort(
    (a, b) => (a.dateISO + a.slot).localeCompare(b.dateISO + b.slot)
  );

  if (appointments.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p>No appointments booked yet.</p>
        <button class="btn-primary" data-goto-book="general">Book your first →</button>
      </div>`;
    return;
  }

  container.innerHTML = appointments
    .map((a) => {
      const date = new Date(a.dateISO + "T00:00:00");
      return `
        <div class="appt-card">
          <div class="appt-main">
            <span class="appt-date">
              <strong>${fmtDay(date)}</strong>
              <small>${a.slot}</small>
            </span>
            <span class="appt-info">
              <strong>${a.doctorName}</strong>
              <small>${a.deptName} · ${escapeAttr(a.name)}</small>
              ${a.reason ? `<span class="appt-reason">${escapeAttr(a.reason)}</span>` : ""}
            </span>
          </div>
          <button class="btn-danger-sm" data-cancel="${a.id}">Cancel</button>
        </div>`;
    })
    .join("");
}

function cancelAppointment(id) {
  const appointments = loadAppointments().filter((a) => a.id !== id);
  saveAppointments(appointments);
  renderAppointments();
}

/* ---------------- Global wiring ------------------------------------- */
function escapeAttr(v) {
  return String(v)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

document.getElementById("symptom-form").addEventListener("submit", onCheckSymptoms);

document.getElementById("book-flow").addEventListener("click", bookFlowClick);

document.getElementById("appt-list").addEventListener("click", (e) => {
  const cancelBtn = e.target.closest("[data-cancel]");
  if (cancelBtn) cancelAppointment(cancelBtn.dataset.cancel);
});

document.getElementById("clear-history").addEventListener("click", () => {
  saveHistory([]);
  renderHistory();
});

document.getElementById("symptom-form").addEventListener("click", (e) => {
  const chip = e.target.closest("[data-quick-symptom]");
  if (!chip) return;
  const input = document.getElementById("symptom-input");
  input.value = chip.dataset.quickSymptom;
  input.focus();
});

document.addEventListener("click", async (e) => {
  const copyBtn = e.target.closest("[data-copy-summary]");
  if (!copyBtn || !currentResultSummary?.copyText) return;

  try {
    await navigator.clipboard.writeText(currentResultSummary.copyText);
    const old = copyBtn.textContent;
    copyBtn.textContent = "Copied";
    setTimeout(() => (copyBtn.textContent = old), 1200);
  } catch (_) {
    window.prompt("Copy visit summary", currentResultSummary.copyText);
  }
});

document.addEventListener("click", (e) => {
  const bookLink = e.target.closest("[data-goto-book]");
  if (bookLink) {
    booking.deptId = bookLink.dataset.gotoBook || "";
    booking.doctorId = "";
    booking.dateISO = "";
    booking.slot = "";
    booking.reason = currentResultSummary?.reason || currentResultSummary?.title || "";
    showView("book");
  }
});

Object.entries(navItems).forEach(([key, el]) => {
  el.addEventListener("click", () => showView(key));
});

/* Start on home view. */
showView("home");
