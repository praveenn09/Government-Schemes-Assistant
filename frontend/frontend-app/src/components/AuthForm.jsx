import { useState } from "react";
import {
  ArrowRight,
  BookOpenCheck,
  Eye,
  EyeOff,
  GraduationCap,
  HeartPulse,
  Languages,
  Lock,
  Mail,
  MessageSquareText,
  User,
  Wheat,
} from "lucide-react";

const FEATURED_SCHEMES = [
  {
    name: "PM-Kisan Samman Nidhi",
    detail: "Eligibility, exclusions, and installments for farmer families.",
    icon: Wheat,
    badge: "bg-amber-400/15 text-amber-300 ring-amber-400/30",
  },
  {
    name: "Ayushman Bharat (PM-JAY)",
    detail: "Health cover rules, beneficiary checks, and hospital process.",
    icon: HeartPulse,
    badge: "bg-emerald-400/15 text-emerald-300 ring-emerald-400/30",
  },
  {
    name: "National Scholarship Portal",
    detail: "NSPG & Ishan Uday criteria, age limits, and required papers.",
    icon: GraduationCap,
    badge: "bg-sky-400/15 text-sky-300 ring-sky-400/30",
  },
];

export default function AuthForm({ onLogin, onSignup, initialError = "" }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(initialError);

  const isSignup = mode === "signup";
  const displayError = error || initialError;

  function switchMode(nextMode) {
    setMode(nextMode);
    setError("");
    setConfirmPassword("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (isSignup) {
      if (trimmedName.length < 2) {
        setError("Please enter your full name (at least 2 characters).");
        return;
      }
      if (password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setSubmitting(true);
    try {
      if (isSignup) {
        await onSignup({ name: trimmedName, email: trimmedEmail, password });
      } else {
        await onLogin({ email: trimmedEmail, password });
      }
    } catch (err) {
      setError(err.message || "Authentication failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-1 overflow-y-auto">
      <div className="grid w-full lg:grid-cols-12">
        {/* Left showcase panel */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 p-8 text-white lg:col-span-7 lg:flex xl:p-10">
          <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-amber-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-emerald-500/15 blur-3xl" />

          <div className="relative z-10 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-medium text-indigo-100">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              Official Scheme PDFs · English &amp; हिन्दी
            </div>

            <div className="max-w-xl space-y-3">
              <h2 className="text-3xl font-bold tracking-tight text-white xl:text-4xl">
                Understand Indian Government Schemes without the guesswork.
              </h2>
              <p className="text-sm leading-relaxed text-indigo-100/80 xl:text-base">
                Check eligibility criteria, required documents, and step-by-step
                application guidance sourced directly from official scheme guidelines.
              </p>
            </div>

            <div className="grid gap-3 pt-2">
              {FEATURED_SCHEMES.map(({ name: title, detail, icon: Icon, badge }) => (
                <div
                  key={title}
                  className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${badge}`}
                  >
                    <Icon size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">{title}</h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-indigo-100/75">
                      {detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 mt-6 grid grid-cols-3 gap-3 border-t border-white/10 pt-5 text-xs text-indigo-100/80">
            <div className="flex items-center gap-2">
              <BookOpenCheck size={15} className="shrink-0 text-amber-300" />
              <span>Page-level citations</span>
            </div>
            <div className="flex items-center gap-2">
              <MessageSquareText size={15} className="shrink-0 text-sky-300" />
              <span>Follow-up memory</span>
            </div>
            <div className="flex items-center gap-2">
              <Languages size={15} className="shrink-0 text-emerald-300" />
              <span>English &amp; Hindi</span>
            </div>
          </div>
        </section>

        {/* Right authentication form panel */}
        <section className="flex flex-col justify-center bg-white p-6 sm:p-10 lg:col-span-5">
          <div className="mx-auto w-full max-w-sm">
            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
                {isSignup ? "Get Started" : "Sign In"}
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                {isSignup ? "Create your account" : "Welcome back"}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {isSignup
                  ? "Save your session and ask follow-up questions seamlessly."
                  : "Log in to continue your scheme assistant session."}
              </p>
            </div>

            <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-sm font-medium">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={`rounded-lg py-2 transition ${
                  !isSignup
                    ? "bg-white font-semibold text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => switchMode("signup")}
                className={`rounded-lg py-2 transition ${
                  isSignup
                    ? "bg-white font-semibold text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Sign Up
              </button>
            </div>

            {displayError && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {displayError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignup && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Full Name
                  </label>
                  <div className="flex h-11 items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 transition focus-within:border-indigo-600 focus-within:bg-white focus-within:ring-3 focus-within:ring-indigo-100">
                    <User size={16} className="shrink-0 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      maxLength={80}
                      className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <div className="flex h-11 items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 transition focus-within:border-indigo-600 focus-within:bg-white focus-within:ring-3 focus-within:ring-indigo-100">
                  <Mail size={16} className="shrink-0 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    maxLength={120}
                    className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <div className="flex h-11 items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 transition focus-within:border-indigo-600 focus-within:bg-white focus-within:ring-3 focus-within:ring-indigo-100">
                  <Lock size={16} className="shrink-0 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isSignup ? "Minimum 6 characters" : "Enter your password"}
                    maxLength={72}
                    className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="text-slate-400 transition hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {isSignup && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Confirm Password
                  </label>
                  <div className="flex h-11 items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 transition focus-within:border-indigo-600 focus-within:bg-white focus-within:ring-3 focus-within:ring-indigo-100">
                    <Lock size={16} className="shrink-0 text-slate-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      maxLength={72}
                      className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-950 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-900 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>
                  {submitting
                    ? isSignup
                      ? "Creating account..."
                      : "Signing in..."
                    : isSignup
                      ? "Create Account"
                      : "Log In"}
                </span>
                {!submitting && <ArrowRight size={16} />}
              </button>
            </form>

            <p className="mt-5 text-center text-xs text-slate-500">
              {isSignup ? "Already have an account?" : "New to Government Schemes Assistant?"}{" "}
              <button
                type="button"
                onClick={() => switchMode(isSignup ? "login" : "signup")}
                className="font-semibold text-indigo-700 hover:text-indigo-900 hover:underline"
              >
                {isSignup ? "Log in" : "Create an account"}
              </button>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
