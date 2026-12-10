import { useEffect, useState } from "react";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";
import { api } from "../api/client";
export default function Dashboard() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    api("/students")
      .then((data) => setStudents(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);
  return (
    <Container className="py-8 sm:py-12">
      <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
        Welcome, {user.name}
      </h1>
      <p className="mt-1 text-slate-600">
        Role: {user.role}. Member since{" "}
        {new Date(user.created_at).toLocaleDateString()}.
      </p>
      <h2 className="mt-10 text-xl font-semibold text-slate-900">Students</h2>
      <p className="mt-1 text-sm text-slate-600">
        This list comes from a protected API route.
      </p>
      <div className="mt-4">
        {loading && <p className="text-slate-600">Loading students...</p>}
        <Alert>{error}</Alert>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {students.map((student) => (
            <Card key={student.id}>
              <p className="text-lg font-semibold text-slate-900">
                {student.name}
              </p>
              <p className="text-slate-600">{student.course}</p>
            </Card>
          ))}
        </div>
      </div>
    </Container>
  );
}