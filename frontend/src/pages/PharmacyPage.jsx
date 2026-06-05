import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { createMedicine, deleteMedicine, getPharmacy, updateMedicine } from "../api";

export default function PharmacyPage() {
  const [stock, setStock] = useState([]);
  const [form, setForm] = useState({ generic_name: "", brand_name: "", available_quantity: "", unit_price: "", stock_status: "Available" });
  const [error, setError] = useState(null);

  const load = () => {
    setError(null);
    getPharmacy().then(setStock).catch((err) => setError(err.error || "Unable to load pharmacy."));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    try {
      await createMedicine(form);
      setForm({ generic_name: "", brand_name: "", available_quantity: "", unit_price: "", stock_status: "Available" });
      load();
    } catch (err) {
      setError(err.error || "Unable to add medicine.");
    }
  };

  return (
    <main>
      <Sidebar />
      <div className="page-shell">
        <div className="header-grid">
          <div>
            <h2>Pharmacy Supply</h2>
            <p>Track generic stock, maintain free pharmacy inventory, and reduce prescription friction for low-income patients.</p>
          </div>
        </div>

        {error && <div className="alert">{error}</div>}

        <div className="form-card card">
          <h3>Add stock</h3>
          <form onSubmit={handleSubmit} className="form-grid">
            <input placeholder="Generic name" value={form.generic_name} onChange={(e) => setForm({ ...form, generic_name: e.target.value })} required />
            <input placeholder="Brand name" value={form.brand_name} onChange={(e) => setForm({ ...form, brand_name: e.target.value })} />
            <input type="number" placeholder="Quantity" value={form.available_quantity} onChange={(e) => setForm({ ...form, available_quantity: e.target.value })} required />
            <input type="number" step="0.01" placeholder="Unit price" value={form.unit_price} onChange={(e) => setForm({ ...form, unit_price: e.target.value })} required />
            <select value={form.stock_status} onChange={(e) => setForm({ ...form, stock_status: e.target.value })}>
              <option value="Available">Available</option>
              <option value="Low stock">Low stock</option>
              <option value="Out of stock">Out of stock</option>
            </select>
            <button type="submit" className="primary">Add stock</button>
          </form>
        </div>

        <div className="table-card card">
          <h3>Medicine stock</h3>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Generic</th>
                <th>Brand</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {stock.map((item) => (
                <tr key={item.medicine_id}>
                  <td>{item.medicine_id}</td>
                  <td>{item.generic_name}</td>
                  <td>{item.brand_name}</td>
                  <td>{item.available_quantity}</td>
                  <td>{item.unit_price}</td>
                  <td>{item.stock_status}</td>
                  <td>
                    <button className="ghost" onClick={() => updateMedicine(item.medicine_id, { available_quantity: item.available_quantity - 1 }).then(load).catch((err) => setError(err.error || "Update failed."))}>
                      Dispense
                    </button>
                    <button className="ghost" onClick={() => deleteMedicine(item.medicine_id).then(load).catch((err) => setError(err.error || "Delete failed."))}>
                      Remove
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
