import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const user = await login(email, password);
      navigate(params.get("next") || (user.role === "ADMIN" ? "/admin" : "/dashboard"));
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="max-w-sm mx-auto px-6 py-24">
      <h1 className="font-display text-3xl mb-8">Log in</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full bg-surface2 border border-line rounded-md px-3 py-2.5"
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full bg-surface2 border border-line rounded-md px-3 py-2.5"
          required
        />
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <button type="submit" className="w-full py-2.5 rounded-full bg-work text-base font-medium hover:opacity-90 transition">
          Log in
        </button>
      </form>
      <p className="text-sm text-muted mt-6">
        No account?{" "}
        <Link to="/register" className="text-ink underline underline-offset-4">
          Register
        </Link>
      </p>
      <p className="text-xs text-muted mt-8 font-mono">
        Demo admin: admin@servicehub.dev / admin1234
        <br />
        Demo customer: customer@servicehub.dev / customer1234
      </p>
    </div>
  );
}
