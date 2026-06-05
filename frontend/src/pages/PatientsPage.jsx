import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { createPatient, deletePatient, getPatients } from "../api";

export default function PatientsPage() {
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState({ first_name: "", last_name: "", dob: "", gender: "", contact_info: "", income_group_card: "General", insurance_scheme: "" });
  const [error, setError] = useState(null);

  const load = () => {
    setError(null);
    getPatients().then(setPatients).catch((err) => setError(err.error || "Unable to load patients."));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    try {
      await createPatient(form);
      setForm({ first_name: "", last_name: "", dob: "", gender: "", contact_info: "", income_group_card: "General", insurance_scheme: "" });
      load();
    } catch (err) {
      setError(err.error || "Unable to create patient.");
    }
  };

  return (
    <main>
      <Sidebar />
      <div className="page-shell">
        <div className="header-grid">
          <div>
            <h2>Patients</h2>
            <p>Register patients with subsidy eligibility and insurance details for faster billing and compliance.</p>
          </div>
        </div>

        {error && <div className="alert">{error}</div>}

        <div className="form-card card">
          <h3>Add patient</h3>
          <form onSubmit={handleSubmit} className="form-grid">
            <input placeholder="First name" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} required />
            <input placeholder="Last name" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} required />
            <input type="date" placeholder="Date of birth" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
            <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
              <option value="">Gender</option>
              <option value="M">M</option>
              <option value="F">F</option>
            </select>
            <input placeholder="Contact info" value={form.contact_info} onChange={(e) => setForm({ ...form, contact_info: e.target.value })} />
            <select value={form.income_group_card} onChange={(e) => setForm({ ...form, income_group_card: e.target.value })}>
              <option value="General">General</option>
              <option value="BPL">BPL</option>
              <option value="Ayushman Bharat">Ayushman Bharat</option>
            </select>
            <input placeholder="Insurance scheme" value={form.insurance_scheme} onChange={(e) => setForm({ ...form, insurance_scheme: e.target.value })} />
            <button type="submit" className="primary">Add patient</button>
          </form>
        </div>

        <div className="table-card card">
          <h3>Patient registry</h3>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>DOB</th>
                <th>Income card</th>
                <th>Insurance</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((patient) => (
                <tr key={patient.patient_id}>
                  <td>{patient.patient_id}</td>
                  <td>{patient.first_name} {patient.last_name}</td>
                  <td>{patient.dob}</td>
                  <td>{patient.income_group_card}</td>
                  <td>{patient.insurance_scheme}</td>
                  <td>
                    <button className="ghost" onClick={() => deletePatient(patient.patient_id).then(load).catch((err) => setError(err.error || "Delete failed."))}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
