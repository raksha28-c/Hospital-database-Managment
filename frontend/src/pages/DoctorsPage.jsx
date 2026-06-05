import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { createDoctor, deleteDoctor, getDoctors } from "../api";

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({ first_name: "", last_name: "", specialty: "", department: "", contact_info: "", consultation_fee: "100", token_limit: "100" });
  const [error, setError] = useState(null);

  const load = () => {
    setError(null);
    getDoctors().then(setDoctors).catch((err) => setError(err.error || "Could not load doctors."));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    try {
      await createDoctor(form);
      setForm({ first_name: "", last_name: "", specialty: "", department: "", contact_info: "", consultation_fee: "100", token_limit: "100" });
      load();
    } catch (err) {
      setError(err.error || "Unable to create doctor.");
    }
  };

  return (
    <main>
      <Sidebar />
      <div className="page-shell">
        <div className="header-grid">
          <div>
            <h2>Doctors</h2>
            <p>Register doctors, set department and consultation fees, and monitor assignment capacity.</p>
          </div>
        </div>

        {error && <div className="alert">{error}</div>}

        <div className="form-card card">
          <h3>Add doctor</h3>
          <form onSubmit={handleSubmit} className="form-grid">
            <input placeholder="First name" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} required />
            <input placeholder="Last name" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} required />
            <input placeholder="Specialty" value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })} />
            <input placeholder="Department" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
            <input placeholder="Contact info" value={form.contact_info} onChange={(e) => setForm({ ...form, contact_info: e.target.value })} />
            <input type="number" placeholder="Consultation fee" value={form.consultation_fee} onChange={(e) => setForm({ ...form, consultation_fee: e.target.value })} />
            <input type="number" placeholder="Token limit" value={form.token_limit} onChange={(e) => setForm({ ...form, token_limit: e.target.value })} />
            <button type="submit" className="primary">Add doctor</button>
          </form>
        </div>

        <div className="table-card card">
          <h3>Active doctors</h3>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Specialty / Department</th>
                <th>Consultation Fee</th>
                <th>Token Limit</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {doctors.map((doctor) => (
                <tr key={doctor.doctor_id}>
                  <td>{doctor.doctor_id}</td>
                  <td>{doctor.first_name} {doctor.last_name}</td>
                  <td>{doctor.specialty} / {doctor.department}</td>
                  <td>{doctor.consultation_fee}</td>
                  <td>{doctor.token_limit}</td>
                  <td>
                    <button className="ghost" onClick={() => deleteDoctor(doctor.doctor_id).then(load).catch((err) => setError(err.error || "Delete failed."))}>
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
