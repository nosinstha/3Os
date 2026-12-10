import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";

export default function CallToAction() {
  return (
    <section className="py-16 sm:py-20">
      <Container>
        <div className="rounded-3xl bg-brand-600 px-6 py-12 text-center sm:px-12">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Ready to play?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-brand-100">
            Create your free account and start a room with your crew.
          </p>
          <div className="mt-8 flex justify-center">
            <Button as={Link} to="/register" variant="light">
              Sign up
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}