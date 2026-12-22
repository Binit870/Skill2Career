import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, Trash2, ShieldCheck, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
import API from "../utils/api";
import { AuthContext } from "../context/AuthContext";

function PasswordInput({ label, value, onChange, placeholder, required, minLength, focusClass = "focus:border-navy", className = "" }) {
  const [visible, setVisible] = useState(false);

  const input = (
    <div className={`relative ${className}`}>
      <input
        type={visible ? "text" : "password"}
        required={required}
        minLength={minLength}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className={`w-full px-3 py-2 pr-10 rounded-md border border-mist bg-paper/40 text-sm text-ink focus:outline-none ${focusClass}`}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-muted hover:text-ink transition-colors"
      >
        {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );

  if (!label) return input;

  return (
    <label className="block space-y-1">
      <span className="text-xs font-semibold text-ink/75">{label}</span>
      {input}
    </label>
  );
}

export default function AccountSettings() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [savingPw, setSavingPw] = useState(false);

  const [deletePassword, setDeletePassword] = useState("");
  const [deleting, setDeleting] = useState(false);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword.length < 8) {
      toast.error("New password must be at least 8 characters");
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }
    setSavingPw(true);
    try {
      const { data } = await API.patch("/api/auth/change-password", {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      toast.success(data.message || "Password updated");
      setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update password");
    } finally {
      setSavingPw(false);
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (!deletePassword) {
      toast.error("Enter your password to confirm deletion");
      return;
    }
    if (!window.confirm("This will permanently delete your Skill2Career account and data. Continue?")) {
      return;
    }
    setDeleting(true);
    try {
      await API.delete("/api/auth/account", { data: { password: deletePassword } });
      toast.success("Account deleted");
      logout();
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not delete account");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white border border-mist rounded-lg p-6 shadow-card">
        <p className="text-xs font-semibold uppercase tracking-widest text-navy mb-1">
          Account Settings
        </p>
        <h1 className="font-display text-2xl font-bold text-ink">Manage your account</h1>
        <p className="text-sm text-muted mt-1">
          Signed in as <span className="font-medium text-ink">{user?.email}</span> ({user?.role})
        </p>
      </div>

      {/* Security / Change Password */}
      <form
        onSubmit={handleChangePassword}
        className="bg-white border border-mist rounded-lg p-6 shadow-card space-y-4"
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-mist">
          <Lock className="w-4 h-4 text-navy" />
          <h2 className="text-base font-semibold text-ink">Change password</h2>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <PasswordInput
            label="Current password"
            required
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <PasswordInput
              label="New password"
              required
              minLength={8}
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
            />
            <PasswordInput
              label="Confirm new password"
              required
              minLength={8}
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-muted">
            <ShieldCheck className="w-3.5 h-3.5 text-navy" /> Minimum 8 characters
          </span>
          <button
            type="submit"
            disabled={savingPw}
            className="px-4 py-2 rounded-md bg-navy text-white text-sm font-medium hover:bg-midnight transition-colors disabled:opacity-50"
          >
            {savingPw ? "Updating…" : "Update password"}
          </button>
        </div>
      </form>

      {/* Danger Zone */}
      <form
        onSubmit={handleDeleteAccount}
        className="bg-white border border-red-200 rounded-lg p-6 shadow-card space-y-4"
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-red-100">
          <Trash2 className="w-4 h-4 text-red-700" />
          <h2 className="text-base font-semibold text-red-800">Delete account</h2>
        </div>
        <p className="text-sm text-muted leading-relaxed">
          Permanently remove your account, saved jobs, applications, resumes, and assessment history.
          This action cannot be undone.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <PasswordInput
            placeholder="Confirm with your password"
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            focusClass="focus:border-red-600"
            className="flex-1"
          />
          <button
            type="submit"
            disabled={deleting}
            className="px-4 py-2 rounded-md bg-red-700 text-white text-sm font-medium hover:bg-red-800 transition-colors disabled:opacity-50 shrink-0"
          >
            {deleting ? "Deleting…" : "Delete my account"}
          </button>
        </div>
      </form>
    </div>
  );
}
