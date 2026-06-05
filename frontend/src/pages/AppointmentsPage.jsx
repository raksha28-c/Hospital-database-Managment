import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { createAppointment, deleteAppointment, getAppointments, getDoctors, getPatients, updateAppointment } from "../api";

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState({ doctor_id: "", patient_id: "", appointment_date: "", appointment_time: "", description: "" });
  const [error, setError] = useState(null);

  const load = () => {
    setError(null);
    Promise.all([getAppointments(), getDoctors(), getPatients()])
      .then(([appointmentsData, doctorsData, patientsData]) => {
        setAppointments(Array.isArray(appointmentsData) ? appointmentsData : []);
        setDoctors(Array.isArray(doctorsData) ? doctorsData : []);
        setPatients(Array.isArray(patientsData) ? patientsData : []);
      })
      .catch((err) => setError(err.error || "Unable to load appointments."));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    try {
      await createAppointment(form);
      setForm({ doctor_id: "", patient_id: "", appointment_date: "", appointment_time: "", description: "" });
      load();
    } catch (err) {
      setError(err.error || "Unable to create appointment.");
    }
  };

  const handleStatus = async (appointmentId, status) => {
    setError(null);
    try {
      await updateAppointment(appointmentId, { status });
      load();
    } catch (err) {
      setError(err.error || "Unable to update status.");
    }
  };

  return (
    <main>
      <Sidebar />
      <div className="page-shell">
        <div className="header-grid">
          <div>
            <h2>Appointments</h2>
            <p>Assign tokens, verify subsidy eligibility, and complete check-ins for OPD visits.</p>
          </div>
        </div>

        {error && <div className="alert">{error}</div>}

        <div className="form-card card">
          <h3>Book appointment</h3>
          <form onSubmit={handleSubmit} className="form-grid">
            <select value={form.doctor_id} onChange={(e) => setForm({ ...form, doctor_id: e.target.value })} required>
              <option value="">Select doctor</option>
              {doctors.map((doc) => (
                <option key={doc.doctor_id} value={doc.doctor_id}>
                  {doc.first_name} {doc.last_name} ({doc.department || doc.specialty})
                </option>
              ))}
            </select>
            <select value={form.patient_id} onChange={(e) => setForm({ ...form, patient_id: e.target.value })} required>
              <option value="">Select patient</option>
              {patients.map((patient) => (
                <option key={patient.patient_id} value={patient.patient_id}>
                  {patient.first_name} {patient.last_name}
                </option>
              ))}
            </select>
            <input type="date" value={form.appointment_date} onChange={(e) => setForm({ ...form, appointment_date: e.target.value })} required />
            <input type="time" value={form.appointment_time} onChange={(e) => setForm({ ...form, appointment_time: e.target.value })} required />
            <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <button type="submit" className="primary">Save appointment</button>
          </form>
        </div>

        <div className="table-card card">
          <h3>Appointment queue</h3>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Doctor</th>
                <th>Patient</th>
                <th>Date</th>
                <th>Time</th>
                <th>Token</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((appointment) => (
                <tr key={appointment.appointment_id}>
                  <td>{appointment.appointment_id}</td>
                  <td>{appointment.doctor_name}</td>
                  <td>{appointment.patient_name}</td>
                  <td>{appointment.appointment_date}</td>
                  <td>{appointment.appointment_time}</td>
                  <td>{appointment.token_number}</td>
                  <td>
                    <span className="status-pill">{appointment.status}</span>
                  </td>
                  <td>
                    <button className="ghost" onClick={() => handleStatus(appointment.appointment_id, "Completed")}>Complete</button>
                    <button className="ghost" onClick={() => handleStatus(appointment.appointment_id, "Cancelled")}>Cancel</button>
                    <button className="ghost" onClick={() => deleteAppointment(appointment.appointment_id).then(load).catch((err) => setError(err.error || "Delete failed."))}>Delete</button>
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
