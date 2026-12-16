import { Link } from "react-router-dom";
import Container from "./Container";
import { useAuth } from "../../hooks/useAuth";

export default function Footer() {
  const { user, loading } = useAuth();

  const isAdmin = user?.role?.toUpperCase() === "ADMIN";
  const isLoggedIn = Boolean(user);

  return (
    <footer
      id="contact"
      className="border-t border-slate-200 bg-white py-5"
    >
      <Container className="flex flex-col items-center gap-3 text-center text-sm text-slate-600 sm:flex-row sm:justify-between sm:text-left">
        <div>
          <p className="font-semibold text-slate-900">
            3Os – Odd One Out
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {loading
              ? "Getting things ready..."
              : isAdmin
                ? "Manage the game. Keep the fun going."
                : isLoggedIn
                  ? "Ready to play? Find your next game!"
                  : "Ready to play? Log In or Sign Up to start a room with your crew."}
          </p>
        </div>

        {!loading && (
          <div className="flex flex-wrap items-center justify-center gap-3 font-medium text-brand-600">
            {isAdmin ? (
              <>
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                  ADMIN
                </span>

                <Link to="/admin/rooms" className="hover:underline">
                  Dashboard
                </Link>
              </>
            ) : isLoggedIn ? (
              <>
                <Link to="/play" className="hover:underline">
                  Play
                </Link>

                <span aria-hidden="true">·</span>

                <Link to="/play#rules" className="hover:underline">
                  How to Play
                </Link>
              </>
            ) : (
              <>
                <Link to="/login" className="hover:underline">
                  Log In
                </Link>

                <span aria-hidden="true">·</span>

                <Link to="/register" className="hover:underline">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        )}
      </Container>
    </footer>
  );
}