import { NavLink, useNavigate } from "react-router-dom";
import { logout } from "../api";

export default function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="sidebar card">
      <h2>Arogya Sethu</h2>
      <p>Secure government hospital dashboard with tokens, subsidy checks, pharmacy stock, and digital records.</p>
      <ul className="nav-list">
        <li>
          <NavLink to="/" end>
            Dashboard
          </NavLink>
        </li>
        <li>
          <NavLink to="/doctors">Doctors</NavLink>
        </li>
        <li>
          <NavLink to="/patients">Patients</NavLink>
        </li>
        <li>
          <NavLink to="/appointments">Appointments</NavLink>
        </li>
        <li>
          <NavLink to="/records">Medical Records</NavLink>
        </li>
        <li>
          <NavLink to="/billing">Billing</NavLink>
        </li>
        <li>
          <NavLink to="/pharmacy">Pharmacy</NavLink>
        </li>
      </ul>
      <button className="primary" style={{ width: "100%" }} onClick={handleLogout}>
        Log out
      </button>
    </aside>
  );
}
