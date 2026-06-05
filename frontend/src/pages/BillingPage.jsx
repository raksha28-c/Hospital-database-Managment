import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { createBilling, getBilling, getPatients } from "../api";

export default function BillingPage() {
  const [billing, setBilling] = useState([]);
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState({ patient_id: "", bill_date: "", amount_due: "", due_date: "", payment_status: "Pending" });
  const [error, setError] = useState(null);

  const load = () => {
    setError(null);
    Promise.all([getBilling(), getPatients()])
      .then(([billingData, patientsData]) => {
        setBilling(billingData);
        setPatients(patientsData);
      })
      .catch((err) => setError(err.error || "Unable to load billing."));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    try {
      await createBilling(form);
      setForm({ patient_id: "", bill_date: "", amount_due: "", due_date: "", payment_status: "Pending" });
      load();
    } catch (err) {
      setError(err.error || "Unable to create bill.");
    }
  };

  return (
    <main>
      <Sidebar />
      <div className="page-shell">
        <div className="header-grid">
          <div>
            <h2>Billing</h2>
            <p>Audit bills, create invoices, and validate scheme-funded payment status automatically.</p>
          </div>
        </div>

        {error && <div className="alert">{error}</div>}

        <div className="form-card card">
          <h3>Raise bill</h3>
          <form onSubmit={handleSubmit} className="form-grid">
            <select value={form.patient_id} onChange={(e) => setForm({ ...form, patient_id: e.target.value })} required>
              <option value="">Select patient</option>
              {patients.map((patient) => (
                <option key={patient.patient_id} value={patient.patient_id}>{patient.first_name} {patient.last_name}</option>
              ))}
            </select>
            <input type="date" value={form.bill_date} onChange={(e) => setForm({ ...form, bill_date: e.target.value })} required />
            <input type="number" step="0.01" placeholder="Amount due" value={form.amount_due} onChange={(e) => setForm({ ...form, amount_due: e.target.value })} required />
            <input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} required />
            <select value={form.payment_status} onChange={(e) => setForm({ ...form, payment_status: e.target.value })}>
              <option value="Pending">Pending</option>
              <option value="Paid">Paid</option>
              <option value="Government_Funded">Government Funded</option>
            </select>
            <button type="submit" className="primary">Create bill</button>
          </form>
        </div>

        <div className="table-card card">
          <h3>Billing ledger</h3>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Patient</th>
                <th>Bill Date</th>
                <th>Amount</th>
                <th>Net due</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {billing.map((bill) => (
                <tr key={bill.bill_id}>
                  <td>{bill.bill_id}</td>
                  <td>{bill.patient_name}</td>
                  <td>{bill.bill_date}</td>
                  <td>{bill.amount_due}</td>
                  <td>{bill.net_amount_payable}</td>
                  <td>{bill.payment_status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
