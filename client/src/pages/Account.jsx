import { useState } from "react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";

const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d).{8,72}$/;

export default function Account() {
  const { user } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!PASSWORD_PATTERN.test(newPassword)) {
      return setError("New password must be at least 8 characters and include a letter and a number.");
    }
    if (newPassword !== confirmPassword) {
      return setError("New passwords don't match.");
    }

    try {
      await api.put("/auth/password", { currentPassword, newPassword });
      setSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="max-w-sm mx-auto px-6 py-16">
      <h1 className="font-display text-3xl mb-2">Account</h1>
      <p className="text-muted text-sm mb-8">{user?.email}</p>

      <h2 className="font-display text-lg mb-4">Change password</h2>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="password"
          placeholder="Current password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="w-full bg-surface2 border border-line rounded-md px-3 py-2.5 text-sm"
          required
        />
        <input
          type="password"
          placeholder="New password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          pattern="^(?=.*[A-Za-z])(?=.*\d).{8,72}$"
          title="At least 8 characters, including a letter and a number"
          className="w-full bg-surface2 border border-line rounded-md px-3 py-2.5 text-sm"
          required
        />
        <input
          type="password"
          placeholder="Confirm new password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full bg-surface2 border border-line rounded-md px-3 py-2.5 text-sm"
          required
        />
        <p className="text-xs text-muted">At least 8 characters, with a letter and a number.</p>
        {error && <p className="text-red-400 text-sm">{error}</p>}
        {success && <p className="text-learn text-sm">Password updated.</p>}
        <button type="submit" className="w-full py-2.5 rounded-full bg-work text-base font-medium hover:opacity-90 transition">
          Update password
        </button>
      </form>
    </div>
  );
}