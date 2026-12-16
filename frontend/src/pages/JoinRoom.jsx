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
    <Container className="py-10">
      <Card className="mx-auto max-w-lg text-center">
        {error ? (
          <>
            <h1 className="text-xl font-bold text-slate-900">
              Could not join room
            </h1>
            <div className="mt-3">
              <Alert>{error}</Alert>
            </div>
            <Button as={Link} to="/play" className="mt-5">
              Back to Play
            </Button>
          </>
        ) : (
          <p className="text-slate-600">Joining room {code.toUpperCase()}...</p>
        )}
      </Card>
    </Container>
  );
}