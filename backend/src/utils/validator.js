const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validatePassword(password) {
  if (typeof password !== "string") return "Password is required";
  if (password.length < 8) return "Password must be at least 8 characters";
  if (password.length > 72) return "Password must be at most 72 characters";
  return null;
}

export function validateRegister(body) {
  const { name, email, password } = body ?? {};
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return "Full name, email and password are required";
  }
  if (name.trim().length < 2 || name.trim().length > 100) {
    return "Full name must be 2-100 characters";
  }
  if (!EMAIL_REGEX.test(email.trim())) return "Invalid email address";
  return validatePassword(password);
}

export function validateLogin(body) {
  const { email, password } = body ?? {};
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return "Email and password are required";
  }
  return null;
}