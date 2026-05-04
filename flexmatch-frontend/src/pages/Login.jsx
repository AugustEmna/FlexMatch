import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, Mail, AlertCircle, Loader, Sun, Moon } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback.jsx";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { authAPI } from "../services/api.js";

const logoImg = "/logo.png";
const AUTH_BG = "https://images.unsplash.com/photo-1700784795176-7ff886439d79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhdGhsZXRlJTIwc2lsaG91ZXR0ZSUyMGd5bSUyMGRhcmslMjBkcmFtYXRpYyUyMGxpZ2h0aW5nfGVufDF8fHx8MTc3MTUzNzY1Mnww&ixlib=rb-4.1.0&q=80&w=1080";

const getStyles = (isDark) => `
  .login-root {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    position: relative;
    overflow: hidden;
    background: ${isDark ? "#0A0A0A" : "#F4F6FA"};
  }

  .login-bg {
    position: absolute;
    inset: 0;
  }

  .login-bg img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: ${isDark ? "blur(10px) brightness(0.25)" : "blur(10px) brightness(0.6) saturate(0.85)"};
    transform: scale(1.05);
  }

  .login-bg-overlay {
    position: absolute;
    inset: 0;
    background: ${isDark ? "rgba(10,10,10,0.7)" : "rgba(244,246,250,0.78)"};
  }

  .login-glow {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 384px;
    height: 384px;
    border-radius: 50%;
    pointer-events: none;
    z-index: 0;
    background: radial-gradient(circle, rgba(227,0,15,${isDark ? "0.08" : "0.1"}) 0%, transparent 70%);
  }

  .login-container {
    width: 100%;
    max-width: 440px;
    position: relative;
    z-index: 10;
  }

  .login-header {
    text-align: center;
    margin-bottom: 28px;
  }

  .login-logo {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    cursor: pointer;
  }

  .login-logo img {
    width: 44px;
    height: 44px;
    object-fit: contain;
    filter: drop-shadow(0 0 12px rgba(227,0,15,0.4));
  }

  .login-logo span {
    color: ${isDark ? "white" : "#121826"};
    font-size: 22px;
    font-weight: 700;
  }

  .login-subtitle {
    color: ${isDark ? "#A0A0A0" : "#64748B"};
    font-size: 13px;
    margin-top: 10px;
  }

  .login-card {
    border-radius: 20px;
    padding: 28px;
    background: ${isDark ? "rgba(26,26,26,0.95)" : "rgba(255,255,255,0.95)"};
    border: 1px solid ${isDark ? "#2E2E2E" : "#DCE3EE"};
    backdrop-filter: blur(12px);
  }

  .login-error {
    margin-bottom: 18px;
    padding: 12px;
    border-radius: 10px;
    display: flex;
    gap: 8px;
    align-items: flex-start;
    background: rgba(227,0,15,0.1);
    border: 1px solid #E3000F;
  }

  .login-error p {
    color: #E3000F;
    font-size: 13px;
  }

  .login-form {
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  .login-label {
    display: block;
    font-size: 13px;
    font-weight: 500;
    margin-bottom: 8px;
    color: ${isDark ? "white" : "#0F172A"};
  }

  .login-input-wrap {
    position: relative;
  }

  .login-input-icon {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: ${isDark ? "#A0A0A0" : "#64748B"};
  }

  .login-input {
    width: 100%;
    border-radius: 12px;
    padding: 12px 16px 12px 38px;
    font-size: 14px;
    outline: none;
    transition: border-color 0.2s;
    background: ${isDark ? "#111111" : "#F8FAFC"};
    border: 1px solid ${isDark ? "#2E2E2E" : "#D5DEE9"};
    color: ${isDark ? "#FFFFFF" : "#0F172A"};
    -webkit-appearance: none;
  }

  .login-input:focus {
    border-color: #E3000F;
  }

  .login-input-no-icon {
    padding-left: 16px;
    padding-right: 40px;
  }

  .login-eye-btn {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: ${isDark ? "#A0A0A0" : "#64748B"};
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px;
    display: flex;
    align-items: center;
  }

  .login-forgot {
    text-align: right;
    margin-top: 6px;
  }

  .login-forgot button {
    font-size: 12px;
    color: #A0A0A0;
    background: none;
    border: none;
    cursor: pointer;
    transition: color 0.2s;
  }

  .login-forgot button:hover {
    color: #E3000F;
  }

  .login-submit {
    width: 100%;
    padding: 13px;
    border-radius: 12px;
    color: white;
    font-size: 15px;
    font-weight: 600;
    border: none;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    background: #E3000F;
    box-shadow: 0 0 20px rgba(227,0,15,0.3);
  }

  .login-submit:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 0 30px rgba(227,0,15,0.5);
  }

  .login-submit:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }

  .login-register-link {
    text-align: center;
    font-size: 13px;
    margin-top: 20px;
    color: #A0A0A0;
  }

  .login-register-link button {
    color: #E3000F;
    font-weight: 600;
    background: none;
    border: none;
    cursor: pointer;
    transition: opacity 0.2s;
  }

  .login-register-link button:hover {
    opacity: 0.8;
  }

  .login-demo {
    margin-top: 24px;
    border-radius: 20px;
    padding: 20px;
    background: ${isDark ? "rgba(227,0,15,0.05)" : "rgba(227,0,15,0.02)"};
    border: 1px solid ${isDark ? "rgba(227,0,15,0.15)" : "rgba(227,0,15,0.1)"};
    backdrop-filter: blur(10px);
  }

  .login-demo p {
    font-size: 11px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 1px;
    text-align: center;
    margin-bottom: 14px;
    color: #E3000F;
  }

  .login-demo-grid {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .login-demo-btn {
    width: 100%;
    padding: 12px;
    border-radius: 12px;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s;
    border: 1px solid ${isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"};
    color: ${isDark ? "white" : "#1e293b"};
    background: ${isDark ? "#111" : "white"};
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .login-demo-btn span.role-tag {
    font-size: 9px;
    padding: 2px 8px;
    border-radius: 6px;
    background: rgba(227,0,15,0.1);
    color: #E3000F;
    text-transform: uppercase;
  }

  .login-demo-btn:hover:not(:disabled) {
    transform: translateX(4px);
    border-color: #E3000F;
    box-shadow: 0 4px 12px rgba(227,0,15,0.15);
  }

  /* MOBILE */
  @media (max-width: 480px) {
    .login-root {
      padding: 12px;
      align-items: flex-start;
      padding-top: 40px;
    }

    .login-container {
      max-width: 100%;
    }

    .login-header {
      margin-bottom: 20px;
    }

    .login-logo img {
      width: 38px;
      height: 38px;
    }

    .login-logo span {
      font-size: 20px;
    }

    .login-card {
      padding: 20px 16px;
      border-radius: 16px;
    }

    .login-submit {
      padding: 14px;
      font-size: 15px;
    }

    .login-demo-grid {
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
    }

    .login-demo-btn {
      font-size: 11px;
      padding: 8px 2px;
    }

    .login-glow {
      width: 250px;
      height: 250px;
    }
  }
`;

export function Login() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [googleReady, setGoogleReady] = useState(false);

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) return;

    const initializeGoogle = () => {
      if (window.google?.accounts?.id) {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: handleGoogleCredentialResponse,
          ux_mode: "popup",
        });

        const container = document.getElementById("google-signin-button");
        if (container) {
          container.innerHTML = "";
          window.google.accounts.id.renderButton(container, {
            theme: "outline",
            size: "large",
            width: "100%",
            shape: "rectangular",
            text: "signin_with",
            logo_alignment: "left",
          });
        }

        setGoogleReady(true);
      }
    };

    const existingScript = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existingScript) {
      initializeGoogle();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = initializeGoogle;
    document.body.appendChild(script);
  }, []);

  const handleGoogleCredentialResponse = async (credentialResponse) => {
    if (!credentialResponse?.credential) {
      setError("Google authentication failed. Please try again.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const response = await authAPI.google(credentialResponse.credential);
      localStorage.setItem("flexmatch_token", response.token);
      localStorage.setItem("flexmatch_user", JSON.stringify(response.user));

      if (response.isNewUser) {
        navigate("/register", { state: { prefill: response.userData } });
        return;
      }

      if (response.requiresRoleSelection) {
        navigate("/select-role", { state: { email: response.user.email } });
        return;
      }

      const role = response.user?.role;
      if (role === "GYM_OWNER") {
        navigate("/owner/dashboard");
      } else if (role === "ADMIN") {
        navigate("/admin/dashboard");
      } else {
        navigate("/client/dashboard");
      }
    } catch (err) {
      console.error("Google Login error:", err);
      setError(err?.message || err?.error || "Google login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (!email || !password) {
        setError("Please fill in all fields");
        setLoading(false);
        return;
      }

      const response = await authAPI.login({ email, password });

      localStorage.setItem("flexmatch_token", response.token);
      localStorage.setItem("flexmatch_user", JSON.stringify(response.user));

      const role = response.user?.role;
      if (role === "GYM_OWNER") {
        navigate("/owner/dashboard");
      } else if (role === "ADMIN") {
        navigate("/admin/dashboard");
      } else {
        navigate("/client/dashboard");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError(err?.message || err?.error || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-root">
      <style>{getStyles(isDark)}</style>

      <div className="login-bg">
        <ImageWithFallback src={AUTH_BG} alt="" />
        <div className="login-bg-overlay" />
      </div>

      <div className="login-glow" />
      <button
        onClick={toggleTheme}
        className="absolute top-5 right-5 z-20 w-9 h-9 rounded-lg flex items-center justify-center transition-all"
        style={{ background: isDark ? "rgba(26,26,26,0.9)" : "rgba(255,255,255,0.95)", border: `1px solid ${isDark ? "#2E2E2E" : "#D5DEE9"}`, color: isDark ? "#A0A0A0" : "#64748B", backdropFilter: "blur(8px)" }}
      >
        {isDark ? <Sun size={16} /> : <Moon size={16} />}
      </button>

      <div className="login-container">
        {/* Header */}
        <div className="login-header">
          <div className="login-logo" onClick={() => navigate("/")}>
            <img src={logoImg} alt="FlexMatch" />
            <span>FlexMatch</span>
          </div>
          <p className="login-subtitle">Login to your FlexMatch account</p>
        </div>

        {/* Card */}
        <div className="login-card">
          {error && (
            <div className="login-error">
              <AlertCircle size={16} style={{ color: "#E3000F", marginTop: "2px", flexShrink: 0 }} />
              <p>{error}</p>
            </div>
          )}

          <div className="mb-4">
            <div id="google-signin-button" />
            {!googleReady && (
              <button
                type="button"
                onClick={() => setError("Google sign-in is loading. Please wait.")}
                disabled={loading}
                className="login-submit"
                style={{ background: "#4285F4" }}
              >
                <ArrowRight size={16} /> Sign in with Google
              </button>
            )}
          </div>

          <form className="login-form" onSubmit={handleLogin}>
            {/* Email */}
            <div>
              <label className="login-label">E-mail</label>
              <div className="login-input-wrap">
                <Mail size={16} className="login-input-icon" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  disabled={loading}
                  className="login-input"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="login-label">Password</label>
              <div className="login-input-wrap">
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  disabled={loading}
                  className="login-input login-input-no-icon"
                />
                <button type="button" onClick={() => setShowPass(!showPass)} disabled={loading} className="login-eye-btn">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <div className="login-forgot">
                <button type="button" onClick={() => navigate("/forgot-password")}>Forgot password?</button>
              </div>
            </div>

            {/* Submit */}
            <button type="submit" disabled={loading} className="login-submit">
              {loading ? <><Loader size={16} className="animate-spin" /> Logging in...</> : "Login"}
            </button>
          </form>

          <p className="login-register-link">
            Don't have an account?{" "}
            <button onClick={() => navigate("/register")} disabled={loading}>Register now</button>
          </p>
        </div>

        {/* VIP Demo Accounts - Always visible for showcase */}
        <div className="login-demo">
          <p>Quick Access — VIP Demo Roles</p>
          <div className="login-demo-grid">
            {[
              { label: "Active Client", role: "Heni", email: "heni@demo.com", password: "Heni@2026" },
              { label: "Gym Owner", role: "Iron Dome", email: "owner@irondome.tn", password: "IronDome@2026" },
              { label: "System Admin", role: "Moetaz", email: "moetaz@flexmatchapp.com", password: "FlexMatch@Admin2026" },
            ].map(p => (
              <button
                key={p.label}
                type="button"
                onClick={() => { setEmail(p.email); setPassword(p.password); }}
                disabled={loading}
                className="login-demo-btn"
              >
                <div className="flex flex-col items-start">
                  <span className="block">{p.label}</span>
                  <span className="text-[10px] opacity-60 font-medium">{p.email}</span>
                </div>
                <span className="role-tag">{p.role}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}