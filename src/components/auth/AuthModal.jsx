import { Chrome, LockKeyhole, Mail, UserRound } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { Button } from "../common/Button";
import { Modal } from "../common/Modal";

const initialForm = { name: "", email: "", password: "" };

export function AuthModal({ open, onClose }) {
  const { signInGoogle, signInEmail, registerEmail, firebaseReady } = useAuth();
  const { notify } = useToast();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const close = () => {
    setError("");
    setLoading(false);
    setForm(initialForm);
    onClose();
  };

  const handleGoogle = async () => {
    setLoading(true);
    setError("");
    try {
      await signInGoogle();
      notify("Signed in successfully.");
      close();
    } catch (authError) {
      setError(authError.message);
      setLoading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (mode === "register") {
        if (!form.name.trim()) throw new Error("Enter your full name.");
        await registerEmail(form);
        notify("Account created successfully.");
      } else {
        await signInEmail(form.email, form.password);
        notify("Welcome back.");
      }
      close();
    } catch (authError) {
      setError(authError.message);
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={close} title={mode === "login" ? "Sign in to continue" : "Create your traveler account"} size="md">
      <div className="p-5 sm:p-7">
        {!firebaseReady ? (
          <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
            Authentication is ready in the code, but Firebase environment variables have not been added yet. Copy
            <code className="mx-1 rounded bg-amber-100 px-1.5 py-0.5">.env.example</code> to
            <code className="mx-1 rounded bg-amber-100 px-1.5 py-0.5">.env</code> and add your Firebase web configuration.
          </div>
        ) : null}

        <div className="mb-5 grid grid-cols-2 rounded-2xl bg-teal-soft/60 p-1">
          {[
            ["login", "Sign in"],
            ["register", "Register"]
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setMode(value);
                setError("");
              }}
              className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                mode === value ? "bg-white text-teal shadow-sm" : "text-sage"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <Button
          variant="outline"
          icon={Chrome}
          className="w-full"
          onClick={handleGoogle}
          loading={loading}
          disabled={!firebaseReady}
        >
          Continue with Google
        </Button>

        <div className="my-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-sage">
          <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" ? (
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-ink">Full name</span>
              <span className="relative block">
                <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sage" />
                <input
                  required
                  value={form.name}
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  className="form-input pl-10"
                  placeholder="Your full name"
                />
              </span>
            </label>
          ) : null}

          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-ink">Email address</span>
            <span className="relative block">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sage" />
              <input
                required
                type="email"
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                className="form-input pl-10"
                placeholder="name@example.com"
              />
            </span>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-ink">Password</span>
            <span className="relative block">
              <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sage" />
              <input
                required
                minLength={6}
                type="password"
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                className="form-input pl-10"
                placeholder="Minimum 6 characters"
              />
            </span>
          </label>

          {error ? <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

          <Button type="submit" variant="coral" loading={loading} disabled={!firebaseReady} className="w-full">
            {mode === "login" ? "Sign in" : "Create account"}
          </Button>
        </form>
      </div>
    </Modal>
  );
}
