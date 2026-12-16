import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import GoogleButton from "../components/auth/GoogleButton";
import Alert from "../components/ui/Alert";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";
import { validateLogin } from "../utils/validators";
import { resendVerification } from "../api/authApi";

export default function Login() {
  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [needsVerification, setNeedsVerification] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    setNeedsVerification(false);
    const nextErrors = validateLogin(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setSubmitting(true);
    try {
      await login({ email: form.email.trim(), password: form.password });
    } catch (error) {
      setServerError(error.message);
      setNeedsVerification(error.code === "EMAIL_NOT_VERIFIED");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyNow() {
    setServerError("");
    setResending(true);
    try {
      await resendVerification(form.email.trim());
      navigate("/verify-email", { state: { email: form.email.trim() } });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setResending(false);
    }
  }

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Log in to your 3Os account"
      footer={
        <>
          New here?{" "}
          <Link to="/register" className="font-semibold text-brand-700">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {location.state?.verified && (
          <Alert type="success">Email verified. You can log in now.</Alert>
        )}
        {location.state?.passwordReset && (
          <Alert type="success">Password updated. You can log in now.</Alert>
        )}
        <Alert>{serverError}</Alert>
        {needsVerification && (
          <Button
            type="button"
            variant="outline"
            onClick={handleVerifyNow}
            disabled={resending}
          >
            {resending ? "Sending code..." : "Send me a verification code"}
          </Button>
        )}
        <Input
          id="email"
          name="email"
          type="email"
          label="Email"
          placeholder="you@example.com"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />
        <PasswordInput
          id="password"
          name="password"
          label="Password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />
        <div className="-mt-2 text-right text-sm">
          <Link to="/forgot-password" className="font-semibold text-brand-700">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? "Logging in..." : "Log in"}
        </Button>
      </form>
      <GoogleButton onError={setServerError} />
    </AuthCard>
  );
}