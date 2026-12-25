import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Alert from "../components/ui/Alert";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import { resendVerification, verifyEmail } from "../api/authApi";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODE_REGEX = /^\d{6}$/;
const RESEND_SECONDS = 30;

export default function VerifyEmail() {
  const location = useLocation();
  const navigate = useNavigate();
  const lockedEmail = location.state?.email ?? "";

  const [email, setEmail] = useState(lockedEmail);
  const [code, setCode] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [notice, setNotice] = useState(
    lockedEmail
      ? `We sent a 6-digit code to ${lockedEmail}. It expires in 30 minutes.`
      : "",
  );
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(lockedEmail ? RESEND_SECONDS : 0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  function validateEmailField() {
    if (!email.trim()) return "Email is required";
    if (!EMAIL_REGEX.test(email.trim())) return "Enter a valid email address";
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const next = {};
    const emailError = validateEmailField();
    if (emailError) next.email = emailError;
    if (!CODE_REGEX.test(code)) next.code = "Enter the 6-digit code";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      await verifyEmail(email.trim(), code);
      navigate("/login", { state: { verified: true } });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResend() {
    setServerError("");
    const emailError = validateEmailField();
    if (emailError) {
      setErrors({ email: emailError });
      return;
    }
    setErrors({});
    setResending(true);
    try {
      await resendVerification(email.trim());
      setNotice(`If that account needs verification, we sent a new code to ${email.trim()}.`);
      setCooldown(RESEND_SECONDS);
    } catch (error) {
      setServerError(error.message);
    } finally {
      setResending(false);
    }
  }

  return (
    <AuthCard
      title="Verify your email"
      subtitle="Enter the 6-digit code we emailed you"
      footer={
        <Link to="/login" className="font-semibold text-brand-700">
          Back to log in
        </Link>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Alert type="success">{notice}</Alert>
        <Alert>{serverError}</Alert>
        <Input
          id="email"
          name="email"
          type="email"
          label="Email"
          placeholder="you@example.com"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={Boolean(lockedEmail)}
          error={errors.email}
        />
        <Input
          id="code"
          name="code"
          label="Verification code"
          placeholder="123456"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          className="text-center font-mono text-base sm:text-xl tracking-widest"
          error={errors.code}
        />
        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? "Verifying..." : "Verify email"}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={handleResend}
          disabled={resending || cooldown > 0}
        >
          {resending
            ? "Sending..."
            : cooldown > 0
              ? `Resend code in ${cooldown}s`
              : "Resend code"}
        </Button>
      </form>
    </AuthCard>
  );
}