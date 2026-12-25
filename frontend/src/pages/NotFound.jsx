import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
export default function NotFound() {
  return (
    <Container className="py-14 sm:py-24 text-center max-sm:px-8! max-sm:pt-10! max-sm:pb-16!">
      <p className="text-4xl sm:text-6xl font-extrabold text-brand-600">404</p>
      <h1 className="mt-4 text-lg sm:text-2xl font-bold text-slate-900">Page not found</h1>
      <p className="mt-2 text-slate-600">
        The page you are looking for does not exist.
      </p>
      <div className="mt-8 flex justify-center">
        <Button as={Link} to="/">
          Back to home
        </Button>
      </div>
    </Container>
  );
}