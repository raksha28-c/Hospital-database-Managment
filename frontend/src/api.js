const BASE_URL = import.meta.env.VITE_API_BASE || "http://127.0.0.1:5000/api";

const defaultHeaders = (token) => ({
  "Content-Type": "application/json",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

export const getToken = () => localStorage.getItem("hms_token");
export const setToken = (token) => localStorage.setItem("hms_token", token);
export const removeToken = () => localStorage.removeItem("hms_token");

async function request(path, options = {}) {
  const token = getToken();
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: defaultHeaders(token),
    ...options,
  });
  const payload = await response.json();
  if (!response.ok) throw payload;
  return payload;
}

export const login = (username, password) =>
  request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });

export const register = (data) =>
  request("/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const getSummary = () => request("/summary");
export const getDoctors = () => request("/doctors");
export const createDoctor = (data) =>
  request("/doctors", { method: "POST", body: JSON.stringify(data) });
export const deleteDoctor = (id) => request(`/doctors/${id}`, { method: "DELETE" });

export const getPatients = () => request("/patients");
export const createPatient = (data) =>
  request("/patients", { method: "POST", body: JSON.stringify(data) });
export const deletePatient = (id) => request(`/patients/${id}`, { method: "DELETE" });

export const getAppointments = () => request("/appointments");
export const createAppointment = (data) =>
  request("/appointments", { method: "POST", body: JSON.stringify(data) });
export const updateAppointment = (id, data) =>
  request(`/appointments/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteAppointment = (id) => request(`/appointments/${id}`, { method: "DELETE" });

export const getRecords = () => request("/medical-records");
export const createRecord = (data) =>
  request("/medical-records", { method: "POST", body: JSON.stringify(data) });

export const getBilling = () => request("/billing");
export const createBilling = (data) =>
  request("/billing", { method: "POST", body: JSON.stringify(data) });

export const getPharmacy = () => request("/pharmacy");
export const createMedicine = (data) =>
  request("/pharmacy", { method: "POST", body: JSON.stringify(data) });
export const updateMedicine = (id, data) =>
  request(`/pharmacy/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteMedicine = (id) => request(`/pharmacy/${id}`, { method: "DELETE" });

export const logout = () => removeToken();
