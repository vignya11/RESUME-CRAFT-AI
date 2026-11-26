import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth, errorMessage } from "../services/api";

const inputCls =
  "w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-navy-600 focus:outline-none focus:ring-2 focus:ring-navy-600/20";

export default function Auth({ mode }: { mode: "login" | "register" }) {
  const navigate = useNavigate();
  const isLogin = mode === "login";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = isLogin
        ? await auth.login({ email, password })
        : await auth.register({ name, email, password });
      localStorage.setItem("rc_token", res.token);
      navigate("/dashboard");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy-900 to-navy-600 p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-8 shadow-xl">
        <div>
          <p className="text-sm font-semibold text-navy-600">ResumeCraft AI</p>
          <h1 className="text-2xl font-bold text-navy-900">{isLogin ? "Log in" : "Create your account"}</h1>
        </div>
        {!isLogin && <input required placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />}
        <input required type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
        <input
          required
          type="password"
          placeholder={isLogin ? "Password" : "Password (min 8 characters)"}
          minLength={isLogin ? undefined : 8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputCls}
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button disabled={busy} className="w-full rounded-lg bg-navy-600 py-2.5 font-semibold text-white hover:bg-navy-700 disabled:opacity-60">
          {busy ? "Please wait…" : isLogin ? "Log in" : "Register"}
        </button>
        <p className="text-center text-sm text-slate-600">
          {isLogin ? (
            <>No account? <Link to="/register" className="font-medium text-navy-600">Register</Link></>
          ) : (
            <>Already registered? <Link to="/login" className="font-medium text-navy-600">Log in</Link></>
          )}
        </p>
        {isLogin && <p className="text-center text-xs text-slate-500">Demo: demo@resumecraft.local / Demo@12345</p>}
      </form>
    </div>
  );
}
