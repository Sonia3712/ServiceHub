import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { register } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await register(email, password, name);
      navigate("/dashboard");
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="max-w-sm mx-auto px-6 py-24">
      <h1 className="font-display text-3xl mb-8">Create account</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          pattern="^[A-Za-z\s'.-]{2,60}$"
          title="2-60 letters, spaces, or - ' ."
          className="w-full bg-surface2 border border-line rounded-md px-3 py-2.5"
          required
        />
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
          pattern="^(?=.*[A-Za-z])(?=.*\d).{8,72}$"
          title="At least 8 characters, including a letter and a number"
          className="w-full bg-surface2 border border-line rounded-md px-3 py-2.5"
          required
          minLength={8}
        />
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <p className="text-xs text-muted">Password: at least 8 characters, with a letter and a number.</p>
        <button type="submit" className="w-full py-2.5 rounded-full bg-work text-base font-medium hover:opacity-90 transition">
          Create account
        </button>
      </form>
      <p className="text-sm text-muted mt-6">
        Already have one?{" "}
        <Link to="/login" className="text-ink underline underline-offset-4">
          Log in
        </Link>
      </p>
    </div>
  );
}