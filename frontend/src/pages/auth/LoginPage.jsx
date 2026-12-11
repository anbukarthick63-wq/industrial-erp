import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axiosClient";

export default function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      const { data } = await api.post("/auth/login/", form);
      localStorage.setItem("access", data.access);
      localStorage.setItem("refresh", data.refresh);
      localStorage.setItem("token_number", data.token_number);
      const me = await api.get("/auth/me/");
      localStorage.setItem("auth", JSON.stringify(me.data));
      navigate("/", { replace: true });
    } catch (err) {
      localStorage.removeItem("access");
      localStorage.removeItem("refresh");
      localStorage.removeItem("token_number");
      localStorage.removeItem("auth");
      setError(
        err.response?.data?.detail ||
        "Login failed. Check username and password."
      );
    }
  };

  return (
    <div style={{ maxWidth: 360, margin: "80px auto", display: "grid", gap: 12 }}>
      <h1>Industrial ERP Login</h1>
      <form onSubmit={submit} style={{ display: "grid", gap: 10 }}>
        <label>
          Username
          <input
            value={form.username}
            onChange={(event) => setForm({ ...form, username: event.target.value })}
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            required
          />
        </label>
        <button type="submit">Login</button>
        {error && <small style={{ color: "red" }}>{error}</small>}
      </form>
    </div>
  );
}
