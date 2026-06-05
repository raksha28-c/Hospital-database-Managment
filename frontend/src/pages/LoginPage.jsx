import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login, setToken } from "../api";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    try {
      const response = await login(username, password);
      setToken(response.access_token);
      navigate("/");
    } catch (err) {
      setError(err.error || "Unable to sign in. Please check your credentials.");
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <h2>🏥 Arogya Sethu</h2>
        <p>Secure hospital management system with role-based access, digital records, and automated billing for government healthcare institutions.</p>
        <form onSubmit={handleSubmit} className="form-grid">
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            required
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            required
          />
          <button type="submit" className="primary" style={{gridColumn: '1 / -1'}}>
            Sign In Securely
          </button>
        </form>
        {error && <div className="alert">{error}</div>}
        <p className="auth-footer">
          New here? <Link to="/register">Create admin account</Link>
        </p>
      </div>
    </div>
  );
}
