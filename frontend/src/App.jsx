import { useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Layout from "./components/layout/Layout";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import VerifyEmail from "./pages/VerifyEmail";
import Profile from "./pages/Profile";
import Play from "./pages/Play";
import Lobby from "./pages/Lobby";
import JoinRoom from "./pages/JoinRoom";
import AdminRooms from "./pages/AdminRooms";
import AdminWords from "./pages/AdminWords";
import Friends from "./pages/Friends";
import ProtectedRoute from "./routes/ProtectedRoute";
import GuestRoute from "./routes/GuestRoute";
import RoleRoute from "./routes/RoleRoute";
import { api } from "./api/client";

export default function App() {
  useEffect(() => {
    api("/health").then(console.log).catch(console.error);
  }, []);

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />

        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<RoleRoute role="player" />}>
            <Route path="/play" element={<Play />} />
            <Route path="/join/:code" element={<JoinRoom />} />
            <Route path="/room/:code" element={<Lobby />} />
            <Route path="/friends" element={<Friends />} />
            <Route path="/profile" element={<Profile />} />
          </Route>

          <Route element={<RoleRoute role="admin" />}>
            <Route path="/admin/rooms" element={<AdminRooms />} />
            <Route path="/admin/rooms/:code" element={<Lobby />} />
            <Route path="/admin/words" element={<AdminWords />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}