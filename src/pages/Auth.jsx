import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, User, Mail, Lock, ArrowRight, Loader2 } from "lucide-react";
import { ripple } from "../lib/ripple";
import { login, register } from "../api";
import { useAuth } from "../context/AuthContext";

export default function Auth() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorTick, setErrorTick] = useState(0);
  const { loginWithToken } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "register") {
        await register(form.name, form.email, form.password);
      }
      const { access_token } = await login(form.email, form.password);
      loginWithToken(access_token);
      navigate("/");
    } catch (err) {
      setError(err.message);
      setErrorTick((t) => t + 1);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-canvas to-brand-soft/40 px-4">
      <div className="w-full max-w-sm">
        <div className="group flex flex-col items-center mb-8 animate-fade-up">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-brand to-brand-hover flex items-center justify-center mb-3 shadow-lg shadow-brand/25 animate-float">
            <Sparkles className="w-5 h-5 text-white group-hover:animate-twinkle" />
          </div>
          <h1 className="font-display font-semibold text-2xl tracking-tight">Octra</h1>
          <p className="text-muted text-sm font-mono">/ support</p>
        </div>

        <div
          key={errorTick}
          className={`bg-surface border border-gray-100 rounded-2xl p-6 shadow-xl shadow-ink/5 ${
            errorTick ? "animate-shake" : "animate-fade-up stagger"
          }`}
          style={{ "--i": 2 }}
        >
          <div className="relative flex gap-1 mb-6 bg-canvas rounded-lg p-1">
            <span
              aria-hidden="true"
              className={`absolute top-1 bottom-1 left-1 w-[calc(50%-6px)] rounded-md bg-surface shadow-sm transition-transform duration-300 ease-spring ${
                mode === "register" ? "translate-x-[calc(100%+4px)]" : "translate-x-0"
              }`}
            />
            {["login", "register"].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`press relative z-10 flex-1 text-sm py-1.5 rounded-md capitalize ${
                  mode === m ? "font-medium text-ink" : "text-muted hover:text-ink"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            {mode === "register" && (
              <div className="relative group/field animate-fade-up">
                <User className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors group-focus-within/field:text-brand" />
                <input
                  required
                  placeholder="Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-surface text-ink border border-gray-200 text-sm focus:outline-none hover:border-gray-300 focus:ring-4 focus:ring-brand/15 focus:border-brand transition-all duration-200"
                />
              </div>
            )}
            <div className="relative group/field">
              <Mail className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors group-focus-within/field:text-brand" />
              <input
                required
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-surface text-ink border border-gray-200 text-sm focus:outline-none hover:border-gray-300 focus:ring-4 focus:ring-brand/15 focus:border-brand transition-all duration-200"
              />
            </div>
            <div className="relative group/field">
              <Lock className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors group-focus-within/field:text-brand" />
              <input
                required
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-surface text-ink border border-gray-200 text-sm focus:outline-none hover:border-gray-300 focus:ring-4 focus:ring-brand/15 focus:border-brand transition-all duration-200"
              />
            </div>

            {error && (
              <p role="alert" className="animate-fade-up text-domain-complaint text-sm bg-domain-complaint/5 border border-domain-complaint/20 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              onPointerDown={ripple}
              className="press ripple-host group mt-2 px-4 py-2.5 rounded-lg bg-brand text-white text-sm font-medium hover:bg-brand-hover hover:shadow-lg hover:shadow-brand/30 disabled:opacity-70 flex items-center justify-center gap-1.5 shadow-md shadow-brand/20"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {mode === "login" ? "Logging in..." : "Creating account..."}
                </>
              ) : (
                <>
                  {mode === "login" ? "Log in" : "Create account"}
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 ease-spring group-hover:translate-x-1" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
