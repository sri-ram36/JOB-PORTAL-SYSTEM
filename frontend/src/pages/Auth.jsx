
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Auth({ register = false }) {
  const { login, register: signup } = useAuth();

  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [role, setRole] = useState(
    params.get("role") === "recruiter" ? "recruiter" : "candidate"
  );

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    company_name: "",
  });

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const getErrorMessage = (err) => {
    const detail = err?.response?.data?.detail;

    if (Array.isArray(detail)) {
      return detail
        .map((item) => {
          const field = item.loc?.slice(1).join(".") || "Field";
          return `${field}: ${item.msg}`;
        })
        .join(" | ");
    }

    if (typeof detail === "string") return detail;

    if (typeof detail === "object" && detail !== null) {
      return JSON.stringify(detail);
    }

    if (err?.response?.status === 422) {
      return "Invalid registration details. Please check all required fields.";
    }

    if (err?.response?.status === 409) {
      return "This email address is already registered. Please sign in.";
    }

    if (!err?.response) {
      return "Unable to connect to the server. Please check whether the backend is running.";
    }

    return "Something went wrong. Please try again.";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setBusy(true);

    try {
      let user;

      if (register) {
        const payload = {
          full_name: formData.full_name.trim(),
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
          role: role,
        };

        if (role === "recruiter") {
          payload.company_name = formData.company_name.trim();
        }

        user = await signup(payload);
      } else {
        user = await login({
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
        });
      }

      if (user.role === "recruiter") {
        navigate("/recruiter", { replace: true });
      } else {
        navigate("/candidate", { replace: true });
      }
    } catch (err) {
      console.error(
        "Authentication error:",
        err?.response?.data || err
      );

      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth">
      <aside>
        <div className="eyebrow">YOUR NEXT CHAPTER</div>

        <h2>
          Good work starts
          <br />
          with <em>good people.</em>
        </h2>

        <p>Bring your ambition. Find the opportunity.</p>
      </aside>

      <section>
        <Link
          className="logo"
          to="/"
          aria-label="TalentBridge home"
        >
          Talent<span>Bridge</span>
        </Link>

        <h1>{register ? "Create your account" : "Welcome back"}</h1>

        <p className="muted">
          {register
            ? "A few details and you are ready to go."
            : "Sign in to continue your career journey."}
        </p>

        {register && (
          <div className="rolepick">
            <button
              type="button"
              className={role === "candidate" ? "selected" : ""}
              onClick={() => {
                setRole("candidate");
                setError("");
              }}
            >
              I'm a candidate
            </button>

            <button
              type="button"
              className={role === "recruiter" ? "selected" : ""}
              onClick={() => {
                setRole("recruiter");
                setError("");
              }}
            >
              I'm hiring
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form">
          {register && (
            <label>
              Full name

              <input
                type="text"
                name="full_name"
                required
                minLength={2}
                maxLength={120}
                value={formData.full_name}
                onChange={handleChange}
                placeholder="Enter your full name"
                autoComplete="name"
              />
            </label>
          )}

          <label>
            Email address

            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </label>

          {register && role === "recruiter" && (
            <label>
              Company name

              <input
                type="text"
                name="company_name"
                required
                minLength={2}
                maxLength={180}
                value={formData.company_name}
                onChange={handleChange}
                placeholder="Enter your company name"
                autoComplete="organization"
              />
            </label>
          )}

          <label>
            Password

            <div style={{ position: "relative", width: "100%" }}>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                minLength={register ? 8 : 1}
                maxLength={128}
                value={formData.password}
                onChange={handleChange}
                placeholder={
                  register
                    ? "Minimum 8 characters"
                    : "Enter your password"
                }
                autoComplete={register ? "new-password" : "current-password"}
                style={{ width: "100%", paddingRight: "48px" }}
              />

              <button
                type="button"
                onClick={() => setShowPassword((previous) => !previous)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                title={showPassword ? "Hide password" : "Show password"}
                style={{
                  position: "absolute",
                  right: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  border: "none",
                  background: "transparent",
                  padding: "6px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#64748b",
                }}
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>
          </label>

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          <button className="btn" type="submit" disabled={busy}>
            {busy
              ? "Please wait..."
              : register
                ? "Create account"
                : "Sign in"}{" "}
            →
          </button>
        </form>

        <p className="authswitch">
          {register
            ? "Already have an account?"
            : "New to TalentBridge?"}{" "}

          <Link to={register ? "/login" : "/register"}>
            {register ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </section>
    </main>
  );
}
