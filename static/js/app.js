const api = {
  doctors: "/api/doctors",
  patients: "/api/patients",
  appointments: "/api/appointments",
  records: "/api/medical-records",
  billing: "/api/billing",
};

async function fetchJson(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  return response.json();
}

function textCell(value) {
  return value === null || value === undefined ? "" : value;
}

function buildActions(id, url) {
  return `<button class="delete-button" data-url="${url}/${id}">Delete</button>`;
}

function setOptions(select, items, label) {
  select.innerHTML = `<option value="">${label}</option>`;
  items.forEach((item) => {
    const option = document.createElement("option");
    option.value = item[`${label.toLowerCase().includes("doctor") ? "doctor_id" : "patient_id"}`];
    option.textContent = item.name || `${item.first_name} ${item.last_name}`;
    select.appendChild(option);
  });
}

async function loadDoctors() {
  const doctors = await fetchJson(api.doctors);
  const tbody = document.querySelector("#doctors-table tbody");
  tbody.innerHTML = "";
  const doctorSelects = document.querySelectorAll("select[name=doctor_id]");
  doctorSelects.forEach((select) => {
    select.innerHTML = "<option value=\"\">Select doctor</option>";
  });
  doctors.forEach((doctor) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${doctor.doctor_id}</td>
      <td>${doctor.first_name} ${doctor.last_name}</td>
      <td>${textCell(doctor.specialty)}</td>
      <td>${textCell(doctor.contact_info)}</td>
      <td>${textCell(doctor.availability)}</td>
      <td>${buildActions(doctor.doctor_id, api.doctors)}</td>
    `;
    tbody.appendChild(row);
    doctorSelects.forEach((select) => {
      const option = document.createElement("option");
      option.value = doctor.doctor_id;
      option.textContent = `${doctor.first_name} ${doctor.last_name}`;
      select.appendChild(option);
    });
  });
}

async function loadPatients() {
  const patients = await fetchJson(api.patients);
  const tbody = document.querySelector("#patients-table tbody");
  tbody.innerHTML = "";
  const patientSelects = document.querySelectorAll("select[name=patient_id]");
  patientSelects.forEach((select) => {
    if (select.name === "patient_id") {
      select.innerHTML = "<option value=\"\">Select patient</option>";
    }
  });
  patients.forEach((patient) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${patient.patient_id}</td>
      <td>${patient.first_name} ${patient.last_name}</td>
      <td>${textCell(patient.dob)}</td>
      <td>${textCell(patient.gender)}</td>
      <td>${textCell(patient.contact_info)}</td>
      <td>${buildActions(patient.patient_id, api.patients)}</td>
    `;
    tbody.appendChild(row);
    patientSelects.forEach((select) => {
      const option = document.createElement("option");
      option.value = patient.patient_id;
      option.textContent = `${patient.first_name} ${patient.last_name}`;
      select.appendChild(option);
    });
  });
}

async function loadAppointments() {
  const appointments = await fetchJson(api.appointments);
  const tbody = document.querySelector("#appointments-table tbody");
  tbody.innerHTML = "";
  appointments.forEach((appointment) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${appointment.appointment_id}</td>
      <td>${textCell(appointment.doctor_name)}</td>
      <td>${textCell(appointment.patient_name)}</td>
      <td>${textCell(appointment.appointment_date)}</td>
      <td>${textCell(appointment.appointment_time)}</td>
      <td>${textCell(appointment.description)}</td>
      <td>${buildActions(appointment.appointment_id, api.appointments)}</td>
    `;
    tbody.appendChild(row);
  });
}

async function loadMedicalRecords() {
  const records = await fetchJson(api.records);
  const tbody = document.querySelector("#records-table tbody");
  tbody.innerHTML = "";
  records.forEach((record) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${record.record_id}</td>
      <td>${textCell(record.patient_name)}</td>
      <td>${textCell(record.doctor_name)}</td>
      <td>${textCell(record.visit_date)}</td>
      <td>${textCell(record.diagnosis)}</td>
      <td>${textCell(record.prescribed_medication)}</td>
      <td>${textCell(record.notes)}</td>
      <td>${buildActions(record.record_id, api.records)}</td>
    `;
    tbody.appendChild(row);
  });
}

async function loadBilling() {
  const billing = await fetchJson(api.billing);
  const tbody = document.querySelector("#billing-table tbody");
  tbody.innerHTML = "";
  billing.forEach((bill) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${bill.bill_id}</td>
      <td>${textCell(bill.patient_name)}</td>
      <td>${textCell(bill.bill_date)}</td>
      <td>${textCell(bill.amount_due)}</td>
      <td>${textCell(bill.due_date)}</td>
      <td>${textCell(bill.payment_status)}</td>
      <td>${buildActions(bill.bill_id, api.billing)}</td>
    `;
    tbody.appendChild(row);
  });
}

async function handleAdd(event, url, mapValues = null) {
  event.preventDefault();
  const form = event.target;
  const values = Array.from(form.elements)
    .filter((element) => element.name)
    .reduce((obj, element) => {
      obj[element.name] = element.value;
      return obj;
    }, {});
  const body = mapValues ? mapValues(values) : values;
  await fetchJson(url, { method: "POST", body: JSON.stringify(body) });
  form.reset();
  await refreshAll();
}

async function handleDelete(event) {
  if (!event.target.matches(".delete-button")) return;
  const url = event.target.dataset.url;
  await fetchJson(url, { method: "DELETE" });
  await refreshAll();
}

async function refreshAll() {
  await Promise.all([loadDoctors(), loadPatients(), loadAppointments(), loadMedicalRecords(), loadBilling()]);
}

function initEventListeners() {
  document.getElementById("doctor-form").addEventListener("submit", (event) => handleAdd(event, api.doctors));
  document.getElementById("patient-form").addEventListener("submit", (event) => handleAdd(event, api.patients));
  document.getElementById("appointment-form").addEventListener("submit", (event) =>
    handleAdd(event, api.appointments, (values) => ({
      ...values,
      doctor_id: Number(values.doctor_id),
      patient_id: Number(values.patient_id),
    }))
  );
  document.getElementById("record-form").addEventListener("submit", (event) =>
    handleAdd(event, api.records, (values) => ({
      ...values,
      patient_id: Number(values.patient_id),
      doctor_id: Number(values.doctor_id),
    }))
  );
  document.getElementById("billing-form").addEventListener("submit", (event) =>
    handleAdd(event, api.billing, (values) => ({
      ...values,
      patient_id: Number(values.patient_id),
      amount_due: Number(values.amount_due),
    }))
  );

  document.querySelectorAll("table").forEach((table) => {
    table.addEventListener("click", handleDelete);
  });
}

window.addEventListener("DOMContentLoaded", async () => {
  initEventListeners();
  await refreshAll();
});
