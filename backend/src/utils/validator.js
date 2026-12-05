const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegister(body) {
  const { username, email, password } = body ?? {};
  if (
    typeof username !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return "Username, email and password are required";
  }
  if (!/^[A-Za-z0-9_]{3,20}$/.test(username.trim())) {
    return "Username must be 3-20 characters: letters, numbers, underscores";
  }
  if (!EMAIL_REGEX.test(email.trim())) return "Invalid email address";
  if (password.length < 8) return "Password must be at least 8 characters";
  if (password.length > 72) return "Password must be at most 72 characters";
  return null;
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