import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../../hooks/useAuth";

export default function GoogleButton({ onError }) {
  const { googleLogin } = useAuth();

  async function handleSuccess(response) {
    try {
      await googleLogin(response.credential);
    } catch (error) {
      onError(error.message);
    }
  }

  return (
    <div className="mt-5 flex flex-col items-center gap-4">
      <div className="flex w-full items-center gap-3 text-xs uppercase tracking-wide text-slate-400">
        <span className="h-px flex-1 bg-slate-200" />
        or
        <span className="h-px flex-1 bg-slate-200" />
      </div>
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={() => onError("Google sign-in failed")}
        text="continue_with"
        shape="pill"
      />
    </div>
  );
}