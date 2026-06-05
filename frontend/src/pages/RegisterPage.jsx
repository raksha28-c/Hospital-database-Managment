import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { register } from "../api";

export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("staff");
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await register({ username, email, password, role });
      setMessage("Registration successful. Please log in.");
      setTimeout(() => navigate("/login"), 1400);
    } catch (err) {
      setError(err.error || "Registration failed.");
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <h2>Create Admin Account</h2>
        <p>Register as a staff member or admin to access Arogya Sethu hospital management system with secure JWT authentication.</p>
        <form onSubmit={handleSubmit} className="form-grid">
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            required
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            required
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (min. 8 chars)"
            required
          />
          <select value={role} onChange={(e) => setRole(e.target.value)} style={{gridColumn: '1 / -1'}}>
            <option value="staff">👤 Staff Member</option>
            <option value="admin">👨‍💼 Admin</option>
          </select>
          <button type="submit" className="primary" style={{gridColumn: '1 / -1'}}>Create Account</button>
        </form>
        {message && <div className="alert" style={{background: '#d1fae5', color: '#065f46', border: '1px solid #a7f3d0'}}>{message}</div>}
        {error && <div className="alert" style={{background: '#fee2e2', color: '#991b1b', border: '1px solid #fecaca'}}>{error}</div>}
        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
