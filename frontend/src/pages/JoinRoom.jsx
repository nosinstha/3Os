import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Container from "../components/layout/Container";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import { joinRoom } from "../api/rooms";

export default function JoinRoom() {
  const { code } = useParams();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  useEffect(() => {
    const clean = code.toUpperCase();
    joinRoom(clean)
      .then(() => navigate(`/room/${clean}`, { replace: true }))
      .catch((err) => setError(err.message));
  }, [code, navigate]);

  return (
    <Container className="py-5 sm:py-10 max-sm:px-8! max-sm:pt-10! max-sm:pb-16!">
      <Card className="mx-auto max-w-lg text-center font-sans">
        {error ? (
          <>
            <h1 className="text-lg sm:text-[22px] font-semibold tracking-tight text-slate-900">
              Could not join room
            </h1>
            <div className="mt-3">
              <Alert>{error}</Alert>
            </div>
            <Button
              as={Link}
              to="/play"
              className="mt-5 !rounded-lg !text-sm !font-semibold !tracking-normal"
            >
              Back to Play
            </Button>
          </>
        ) : (
          <p className="text-[15px] font-normal tracking-normal text-slate-600">
            Joining room {code.toUpperCase()}...
          </p>
        )}
      </Card>
    </Container>
  );
}