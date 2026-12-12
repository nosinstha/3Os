import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { LogOut, User } from "lucide-react";
import Container from "./Container";
import Button from "../ui/Button";
import { useAuth } from "../../hooks/useAuth";

const guestLinks = [
  { label: "Home", href: "/#home" },
  { label: "How it works", href: "/#how" },
  { label: "Game rules", href: "/#rules" },
];

const memberLinks = [
  { label: "Play", to: "/play" },
  { label: "Friends", to: "/friends" },
  { label: "Profile", to: "/dashboard" },
];

const PRESET_EMOJI = {
  "preset:fox": { emoji: "🦊", bg: "bg-orange-100" },
  "preset:sleuth": { emoji: "🕵️", bg: "bg-sky-100" },
  "preset:panda": { emoji: "🐼", bg: "bg-emerald-100" },
};

function NavAvatar({ user }) {
  const value = user.avatar_url;
  const preset = PRESET_EMOJI[value];

  if (typeof value === "string" && value.startsWith("data:image")) {
    return (
      <img
        src={value}
        alt={user.full_name}
        className="h-10 w-10 rounded-full object-cover"
      />
    );
  }

  if (preset) {
    return (
      <span
        className={`flex h-10 w-10 items-center justify-center rounded-full text-xl ${preset.bg}`}
      >
        {preset.emoji}
      </span>
    );
  }

  return (
    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-700 text-white">
      <User className="h-5 w-5" />
    </span>
  );
}

function pillClass({ isActive }) {
  return `rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
    isActive
      ? "bg-brand-700 text-white"
      : "text-slate-700 hover:bg-slate-100 hover:text-brand-700"
  }`;
}

function mobilePillClass({ isActive }) {
  return `rounded-lg px-3 py-3 text-base font-semibold ${
    isActive
      ? "bg-brand-700 text-white"
      : "text-slate-700 hover:bg-slate-100"
  }`;
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function closeMenu() {
    setOpen(false);
  }

  async function handleLogout() {
    await logout();
    closeMenu();
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <Container className="relative flex h-16 items-center justify-between">
        <Link
          to={user ? "/dashboard" : "/"}
          className="flex items-center gap-3"
        >
          <span className="text-xl font-bold text-brand-700">3Os</span>
          {user && (
            <span className="hidden text-sm font-bold text-slate-900 sm:block">
              3Os — Odd One Out
            </span>
          )}
        </Link>

        {user ? (
          <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-2 md:flex">
            {memberLinks.map((link) => (
              <NavLink key={link.to} to={link.to} className={pillClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>
        ) : (
          <nav className="hidden items-center gap-6 md:flex">
            {guestLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-slate-700 hover:text-brand-600"
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Log out"
                title="Log out"
                className="flex h-10 w-10 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100"
              >
                <LogOut className="h-5 w-5" />
              </button>
              <Link
                to="/dashboard"
                aria-label="Open profile"
                title={user.full_name}
              >
                <NavAvatar user={user} />
              </Link>
            </>
          ) : (
            <>
              <Button as={Link} to="/login" variant="ghost">
                Log in
              </Button>
              <Button as={Link} to="/register">
                Sign up
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="min-h-11 rounded-lg px-4 font-semibold text-slate-700 hover:bg-slate-100 md:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
        >
          {open ? "Close" : "Menu"}
        </button>
      </Container>

      {open && (
        <div className="border-t border-slate-200 bg-white md:hidden">
          <Container className="flex flex-col gap-1 py-3">
            {user ? (
              <>
                <div className="flex items-center gap-3 px-3 pb-2">
                  <NavAvatar user={user} />
                  <p className="text-sm font-semibold text-slate-900">
                    {user.full_name}
                  </p>
                </div>
                {memberLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={closeMenu}
                    className={mobilePillClass}
                  >
                    {link.label}
                  </NavLink>
                ))}
                <div className="mt-2 flex flex-col gap-2">
                  <Button onClick={handleLogout}>Log out</Button>
                </div>
              </>
            ) : (
              <>
                {guestLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={closeMenu}
                    className="rounded-lg px-3 py-3 text-base font-medium text-slate-700 hover:bg-slate-100"
                  >
                    {link.label}
                  </a>
                ))}
                <div className="mt-2 flex flex-col gap-2">
                  <Button
                    as={Link}
                    to="/login"
                    variant="outline"
                    onClick={closeMenu}
                  >
                    Log in
                  </Button>
                  <Button as={Link} to="/register" onClick={closeMenu}>
                    Sign up
                  </Button>
                </div>
              </>
            )}
          </Container>
        </div>
      )}
    </header>
  );
}