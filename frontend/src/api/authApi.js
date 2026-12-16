import { api } from "./client";

export const verifyEmail = (email, code) =>
  api("/auth/verify-email", { method: "POST", body: { email, code } });

export const resendVerification = (email) =>
  api("/auth/resend-verification", { method: "POST", body: { email } });

export const forgotPassword = (email) =>
  api("/auth/forgot-password", { method: "POST", body: { email } });

export const resetPassword = (email, code, password) =>
  api("/auth/reset-password", {
    method: "POST",
    body: { email, code, password },
  });

export const googleLoginRequest = (credential) =>
  api("/auth/google", { method: "POST", body: { credential } });