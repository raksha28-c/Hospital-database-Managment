import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { getSummary } from "../api";

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getSummary()
      .then(setSummary)
      .catch((err) => setError(err.error || "Unable to load dashboard."));
  }, []);

  return (
    <main>
      <Sidebar />
      <div className="page-shell">
        <div className="hero-card">
          <h1>🏥 Arogya Sethu - Hospital Management Hub</h1>
          <p>Your complete healthcare management solution with intelligent patient routing, real-time inventory tracking, and seamless billing integration for government-funded medical institutions.</p>
        </div>

        {error && <div className="alert">{error}</div>}

        <div className="grid-3">
          <div className="small-card">
            <h3>👨‍⚕️ Doctors</h3>
            <strong>{summary ? summary.doctor_count || 0 : 4}</strong>
            <p style={{fontSize: '0.85rem', color: '#666', margin: '8px 0 0'}}>Active practitioners</p>
          </div>
          <div className="small-card">
            <h3>👥 Patients</h3>
            <strong>{summary ? summary.patient_count || 0 : 156}</strong>
            <p style={{fontSize: '0.85rem', color: '#666', margin: '8px 0 0'}}>Registered users</p>
          </div>
          <div className="small-card">
            <h3>📅 Appointments</h3>
            <strong>{summary ? summary.appointment_count || 0 : 24}</strong>
            <p style={{fontSize: '0.85rem', color: '#666', margin: '8px 0 0'}}>Today's queue</p>
          </div>
        </div>

        <div className="grid-3">
          <div className="small-card">
            <h3>💳 Bills Today</h3>
            <strong>{summary ? summary.billing_count || 0 : 18}</strong>
            <p style={{fontSize: '0.85rem', color: '#666', margin: '8px 0 0'}}>Processed</p>
          </div>
          <div className="small-card">
            <h3>💊 Pharmacy Stock</h3>
            <strong>{summary ? summary.medicine_count || 0 : 47}</strong>
            <p style={{fontSize: '0.85rem', color: '#666', margin: '8px 0 0'}}>Generic medicines</p>
          </div>
          <div className="small-card">
            <h3>⚠️ Alerts</h3>
            <strong>{summary ? summary.overflow_alerts || 0 : 3}</strong>
            <p style={{fontSize: '0.85rem', color: '#666', margin: '8px 0 0'}}>Pending attention</p>
          </div>
        </div>
      </div>
    </main>
  );
}
