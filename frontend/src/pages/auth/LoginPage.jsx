import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axiosClient";
import {
  DropletLogoIcon,
  UserIcon,
  LockIcon,
  EyeIcon,
  EyeOffIcon,
  AlertIcon,
  ShieldIcon,
  FactoryIcon,
  BoxIcon,
} from "../../components/Icons";

export default function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      const { data } = await api.post("/auth/login/", form);
      if (!data?.access) {
        setError("Login failed. Authentication token was not received.");
        return;
      }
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
      if (err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else if (!err.response && err.request) {
        setError("Could not reach the login service. Check the backend and CORS settings.");
      } else {
        setError("Login failed. Check username and password.");
      }
    }
  };

  return (
    <div className="erp-login-page">
      <section className="erp-login-hero">
        <div className="erp-login-hero-content">
          <div className="erp-login-badge">
            <DropletLogoIcon size={16} />
            <span>Industrial ERP Platform</span>
          </div>
          <h1 className="erp-login-hero-title">
            Precision Operations for Oil Preparation
          </h1>
          <p className="erp-login-hero-desc">
            Centralized enterprise control for plant units, raw materials, supplier networks, and role-based access governance.
          </p>

          <div className="erp-login-features">
            <div className="erp-login-feature">
              <div className="erp-login-feature-icon">
                <FactoryIcon size={16} />
              </div>
              <div>
                <div className="erp-login-feature-title">Multi-Plant Master Control</div>
                <div className="erp-login-feature-sub">Manage companies, processing units, suppliers, and customers in one place.</div>
              </div>
            </div>
            <div className="erp-login-feature">
              <div className="erp-login-feature-icon">
                <BoxIcon size={16} />
              </div>
              <div>
                <div className="erp-login-feature-title">Material & UOM Traceability</div>
                <div className="erp-login-feature-sub">Standardize raw materials, finished oil grades, by-products, and stock thresholds.</div>
              </div>
            </div>
            <div className="erp-login-feature">
              <div className="erp-login-feature-icon">
                <ShieldIcon size={16} />
              </div>
              <div>
                <div className="erp-login-feature-title">Granular Access Governance</div>
                <div className="erp-login-feature-sub">Enforce clean role and permission assignments across every department.</div>
              </div>
            </div>
          </div>
        </div>

        <div className="erp-login-hero-footer">
          Industrial ERP &middot; Oil Preparation &amp; Manufacturing Operations
        </div>
      </section>

      <section className="erp-login-panel">
        <div className="erp-login-card">
          <div className="erp-login-card-header">
            <h2 className="erp-login-card-title">Industrial ERP Login</h2>
            <p className="erp-login-card-subtitle">
              Enter your credentials to access the operations workspace.
            </p>
          </div>

          <form onSubmit={submit} className="erp-login-form">
            <label className="erp-field">
              <span className="erp-field-label">Username</span>
              <div className="erp-input-icon-wrap">
                <span className="erp-input-icon-left">
                  <UserIcon size={16} />
                </span>
                <input
                  className="erp-input erp-input--with-icon"
                  placeholder="Enter your username"
                  value={form.username}
                  onChange={(event) => setForm({ ...form, username: event.target.value })}
                  required
                />
              </div>
            </label>

            <label className="erp-field">
              <span className="erp-field-label">Password</span>
              <div className="erp-input-icon-wrap">
                <span className="erp-input-icon-left">
                  <LockIcon size={16} />
                </span>
                <input
                  className="erp-input erp-input--with-icon erp-input--with-right-btn"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                  required
                />
                <button
                  type="button"
                  className="erp-password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
                </button>
              </div>
            </label>

            <button type="submit" className="erp-btn erp-btn-primary erp-login-submit">
              Login
            </button>

            {error && (
              <div className="erp-alert-error" role="alert">
                <AlertIcon size={16} />
                <span>{error}</span>
              </div>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}