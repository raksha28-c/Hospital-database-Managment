import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { createRecord, getDoctors, getPatients, getRecords } from "../api";

export default function RecordsPage() {
  const [records, setRecords] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState({ patient_id: "", doctor_id: "", visit_date: "", diagnosis: "", prescribed_medication: "", notes: "" });
  const [error, setError] = useState(null);

  const load = () => {
    setError(null);
    Promise.all([getRecords(), getDoctors(), getPatients()])
      .then(([recordsData, doctorsData, patientsData]) => {
        setRecords(recordsData);
        setDoctors(doctorsData);
        setPatients(patientsData);
      })
      .catch((err) => setError(err.error || "Unable to load records."));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    try {
      await createRecord(form);
      setForm({ patient_id: "", doctor_id: "", visit_date: "", diagnosis: "", prescribed_medication: "", notes: "" });
      load();
    } catch (err) {
      setError(err.error || "Unable to save medical record.");
    }
  };

  return (
    <main>
      <Sidebar />
      <div className="page-shell">
        <div className="header-grid">
          <div>
            <h2>Medical Records</h2>
            <p>Capture clinical diagnoses, generic medication, and notes for structured patient histories.</p>
          </div>
        </div>

        {error && <div className="alert">{error}</div>}

        <div className="form-card card">
          <h3>New medical record</h3>
          <form onSubmit={handleSubmit} className="form-grid">
            <select value={form.patient_id} onChange={(e) => setForm({ ...form, patient_id: e.target.value })} required>
              <option value="">Select patient</option>
              {patients.map((patient) => (
                <option key={patient.patient_id} value={patient.patient_id}>{patient.first_name} {patient.last_name}</option>
              ))}
            </select>
            <select value={form.doctor_id} onChange={(e) => setForm({ ...form, doctor_id: e.target.value })} required>
              <option value="">Select doctor</option>
              {doctors.map((doc) => (
                <option key={doc.doctor_id} value={doc.doctor_id}>{doc.first_name} {doc.last_name}</option>
              ))}
            </select>
            <input type="date" value={form.visit_date} onChange={(e) => setForm({ ...form, visit_date: e.target.value })} required />
            <input placeholder="Diagnosis" value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} />
            <input placeholder="Prescribed medication" value={form.prescribed_medication} onChange={(e) => setForm({ ...form, prescribed_medication: e.target.value })} />
            <textarea placeholder="Clinical notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} />
            <button type="submit" className="primary">Save record</button>
          </form>
        </div>

        <div className="table-card card">
          <h3>Record history</h3>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Date</th>
                <th>Diagnosis</th>
                <th>Medication</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.record_id}>
                  <td>{record.record_id}</td>
                  <td>{record.patient_name}</td>
                  <td>{record.doctor_name}</td>
                  <td>{record.visit_date}</td>
                  <td>{record.diagnosis}</td>
                  <td>{record.prescribed_medication}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
