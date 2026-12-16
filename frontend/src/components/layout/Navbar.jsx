import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { BookOpen, Gamepad2, LogOut, User } from "lucide-react";
import Container from "./Container";
import Button from "../ui/Button";
import { useAuth } from "../../hooks/useAuth";

const guestLinks = [
  { label: "Home", href: "/#home" },
  { label: "How it works", href: "/#how" },
  { label: "Game rules", href: "/#rules" },
];

const playerLinks = [
  { label: "Play", to: "/play" },
  { label: "Friends", to: "/friends" },
  { label: "Profile", to: "/dashboard" },
];

const adminLinks = [
  { label: "Word Bank", to: "/admin/words", icon: BookOpen },
  { label: "Game Rooms", to: "/admin/rooms", icon: Gamepad2 },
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

function isLinkActive(link, pathname) {
  if (link.to === "/play") {
    return (
      pathname.startsWith("/play") ||
      pathname.startsWith("/room") ||
      pathname.startsWith("/join")
    );
  }
  return pathname.startsWith(link.to);
}

function AdminHeader({ user, pathname, onLogout }) {
  return (
    <header className="sticky top-0 z-20 bg-white">
      <div className="border-b border-slate-200">
        <Container className="flex h-16 items-center justify-between">
          <Link to="/admin/rooms" className="flex items-center gap-3">
            <span className="text-xl font-bold text-brand-700">3Os</span>
            <span className="hidden text-sm font-bold text-slate-900 sm:block">
              — Odd One Out
            </span>
            <span className="rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-[10px] font-bold tracking-wide text-brand-700">
              ADMIN PANEL
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <div className="text-right leading-tight">
              <p className="text-sm font-bold text-slate-900">
                {user.full_name}
              </p>
              <p className="text-xs text-slate-500">Super User</p>
            </div>
            <Link
              to="/admin/rooms"
              aria-label="Home"
              title={user.full_name}
            >
              <NavAvatar user={user} />
            </Link>
          </div>
        </Container>
      </div>

      <div className="border-b border-slate-200 bg-slate-50">
        <Container className="flex h-14 items-center gap-2 overflow-x-auto">
          {adminLinks.map((link) => {
            const Icon = link.icon;
            const active = isLinkActive(link, pathname);

            return (
              <Button
                key={link.to}
                as={Link}
                to={link.to}
                size="sm"
                variant={active ? "primary" : "ghost"}
                aria-current={active ? "page" : undefined}
                className="whitespace-nowrap"
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Button>
            );
          })}

          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={onLogout}
            className="ml-auto whitespace-nowrap"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </Container>
      </div>
    </header>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  function closeMenu() {
    setOpen(false);
  }

  async function handleLogout() {
    await logout();
    closeMenu();
    navigate("/");
  }

  if (user?.role === "admin") {
    return (
      <AdminHeader user={user} pathname={pathname} onLogout={handleLogout} />
    );
  }

  const homePath = user ? "/play" : "/";

  function pillClass(link) {
    return `rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
      isLinkActive(link, pathname)
        ? "bg-brand-700 text-white"
        : "text-slate-700 hover:bg-slate-100 hover:text-brand-700"
    }`;
  }

  function mobilePillClass(link) {
    return `rounded-lg px-3 py-3 text-base font-semibold ${
      isLinkActive(link, pathname)
        ? "bg-brand-700 text-white"
        : "text-slate-700 hover:bg-slate-100"
    }`;
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <Container className="relative flex h-16 items-center justify-between">
        <Link to={homePath} className="flex items-center gap-3">
          <span className="text-xl font-bold text-brand-700">3Os</span>
          {user && (
            <span className="hidden text-sm font-bold text-slate-900 sm:block">
              — Odd One Out
            </span>
          )}
        </Link>

        {user ? (
          <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-2 md:flex">
            {playerLinks.map((link) => (
              <Link key={link.to} to={link.to} className={pillClass(link)}>
                {link.label}
              </Link>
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
              <Link to={homePath} aria-label="Home" title={user.full_name}>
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
                {playerLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={closeMenu}
                    className={mobilePillClass(link)}
                  >
                    {link.label}
                  </Link>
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