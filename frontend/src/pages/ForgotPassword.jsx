import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Alert from "../components/ui/Alert";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import { forgotPassword, resetPassword } from "../api/authApi";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODE_REGEX = /^\d{6}$/;
const RESEND_SECONDS = 30;

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [form, setForm] = useState({
    code: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({
      ...form,
      [name]: name === "code" ? value.replace(/\D/g, "") : value,
    });
  }

  async function sendCode() {
    await forgotPassword(email.trim());
    setNotice(
      `If an account exists for ${email.trim()}, we sent a 6-digit code. It expires in 15 minutes.`,
    );
    setCooldown(RESEND_SECONDS);
  }

  async function handleEmailSubmit(e) {
    e.preventDefault();
    setError("");
    if (!email.trim()) {
      setErrors({ email: "Email is required" });
      return;
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      setErrors({ email: "Enter a valid email address" });
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      await sendCode();
      setStep("reset");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResend() {
    setError("");
    setSubmitting(true);
    try {
      await sendCode();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResetSubmit(e) {
    e.preventDefault();
    setError("");
    const next = {};
    if (!CODE_REGEX.test(form.code)) next.code = "Enter the 6-digit code";
    if (form.password.length < 8) {
      next.password = "Password must be at least 8 characters";
    } else if (form.password.length > 72) {
      next.password = "Password must be at most 72 characters";
    }
    if (form.confirmPassword !== form.password) {
      next.confirmPassword = "Passwords do not match";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      await resetPassword(email.trim(), form.code, form.password);
      navigate("/login", { state: { passwordReset: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function handleChangeEmail() {
    setStep("email");
    setForm({ code: "", password: "", confirmPassword: "" });
    setErrors({});
    setError("");
    setNotice("");
  }

  return (
    <AuthCard
      title={step === "email" ? "Forgot password?" : "Reset your password"}
      subtitle={
        step === "email"
          ? "We'll email you a 6-digit code"
          : "Enter the code and choose a new password"
      }
      footer={
        <Link to="/login" className="font-semibold text-brand-700">
          Back to log in
        </Link>
      }
    >
      {step === "email" ? (
        <form
          onSubmit={handleEmailSubmit}
          noValidate
          className="flex flex-col gap-4"
        >
          <Alert>{error}</Alert>
          <Input
            id="email"
            name="email"
            type="email"
            label="Email"
            placeholder="you@example.com"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
          />
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Sending..." : "Send code"}
          </Button>
        </form>
      ) : (
        <form
          onSubmit={handleResetSubmit}
          noValidate
          className="flex flex-col gap-4"
        >
          <Alert type="success">{notice}</Alert>
          <Alert>{error}</Alert>
          <Input
            id="code"
            name="code"
            label="6-digit code"
            placeholder="123456"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={form.code}
            onChange={handleChange}
            className="text-center font-mono text-base sm:text-xl tracking-widest"
            error={errors.code}
          />
          <PasswordInput
            id="password"
            name="password"
            label="New password"
            autoComplete="new-password"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
          />
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            label="Confirm password"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
          />
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Updating..." : "Update password"}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={handleResend}
            disabled={submitting || cooldown > 0}
          >
            {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="w-full"
            onClick={handleChangeEmail}
          >
            Use a different email
          </Button>
        </form>
      )}
    </AuthCard>
  );
}