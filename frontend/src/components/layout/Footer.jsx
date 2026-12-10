import { Link } from "react-router-dom";
import Container from "./Container";

export default function Footer() {
  return (
    <footer id="contact" className="border-t border-slate-200 bg-white py-5">
      <Container
        className="flex flex-col items-center gap-2 text-center text-sm text-slate-600 sm:flex-row sm:justify-between sm:text-left"
      >
        <p>
          <span className="font-medium text-slate-900">3Os – Odd One Out</span>
          <span className="ml-2 text-xs">
            Ready to play? Log In or Sign Up to start a room with your crew.
          </span>
        </p>
        <p className="flex items-center gap-2 font-medium text-brand-600">
          <Link to="/login" className="hover:underline">
            Log In
          </Link>
          <span aria-hidden="true">·</span>
          <Link to="/register" className="hover:underline">
            Sign Up
          </Link>
        </p>
      </Container>
    </footer>
  );
}