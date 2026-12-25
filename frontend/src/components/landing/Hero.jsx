import { Link } from "react-router-dom";
import {
  LogIn,
  UserPlus,
  Zap,
  MessagesSquare,
  Users,
  LayoutDashboard,
} from "lucide-react";
import Container from "../layout/Container";
import Button from "../ui/Button";
import { useAuth } from "../../hooks/useAuth";

const chips = [
  { icon: Zap, label: "30s Clue Turns" },
  { icon: MessagesSquare, label: "60s Chat & Vote" },
  { icon: Users, label: "4-10 Players" },
];

export default function Hero() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  return (
    <section id="home" className="scroll-mt-16 py-10 sm:py-14">
      <Container>
        <div className="rounded-3xl border border-brand-100 bg-linear-to-br from-brand-100/70 via-white to-white px-6 py-14 text-center sm:px-12 sm:py-16">
          <p className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white px-4 py-1.5 text-xs font-semibold text-brand-700 sm:text-sm">
            <span className="h-2 w-2 rounded-full bg-brand-600" />
            Browser-Based · Zero Downloads · Play Anywhere by Text &amp; Chat
          </p>

          <h1 className="mt-8 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            <span className="font-display">Welcome to 3Os —</span>
            <span className="mx-auto mt-2 block max-w-3xl text-lg font-extrabold text-brand-600 sm:text-2xl lg:text-4xl">
              Catch the Imposter, Be the Brilliant Detective of the Day.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
            Drop clever one-word clues, spot who&apos;s bluffing, and vote out
            the Odd One Out in fast 30-second rounds.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            {user ? (
              <Button
                as={Link}
                to={isAdmin ? "/admin/rooms" : "/play"}
                className="sm:min-w-44"
              >
                <LayoutDashboard className="h-4 w-4" />
                {isAdmin ? "Go to Game Rooms" : "Go to Play"}
              </Button>
            ) : (
              <>
                <Button as={Link} to="/register" className="sm:min-w-44">
                  <UserPlus className="h-4 w-4" /> Sign Up
                </Button>
                <Button
                  as={Link}
                  to="/login"
                  variant="outline"
                  className="sm:min-w-44"
                >
                  <LogIn className="h-4 w-4" /> Log In
                </Button>
              </>
            )}
          </div>

          <ul className="mt-8 flex flex-wrap justify-center gap-2">
            {chips.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="inline-flex items-center gap-1.5 rounded-full border border-brand-100 bg-white px-3 py-1 text-xs font-semibold text-slate-700"
              >
                <Icon className="h-3.5 w-3.5 text-brand-600" /> {label}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}