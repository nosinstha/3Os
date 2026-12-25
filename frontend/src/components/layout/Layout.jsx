import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import Container from "./Container";
import ThemeToggle from "../ui/ThemeToggle";

export default function Layout() {
  const { pathname } = useLocation();

  // true inside a lobby (player or admin)
  const inLobby = /^\/(room|admin\/rooms)\/[^/]+/.test(pathname);

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      {!inLobby && <Navbar />}

      <main className="flex-1">
        {/* keeps the light/dark button available in the lobby */}
        {inLobby && (
          <Container className="flex justify-end pt-4">
            <ThemeToggle />
          </Container>
        )}

        <Outlet />
      </main>

      {!inLobby && <Footer />}
    </div>
  );
}