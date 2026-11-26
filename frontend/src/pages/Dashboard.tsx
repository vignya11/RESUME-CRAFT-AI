import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Nav from "../components/Nav";
import { errorMessage, resumes } from "../services/api";
import type { Resume } from "../types";

export default function Dashboard() {
  const [list, setList] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () =>
    resumes
      .list()
      .then(setList)
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const act = async (fn: () => Promise<unknown>) => {
    setError("");
    try {
      await fn();
      load();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <div>
      <Nav />
      <main className="mx-auto max-w-5xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-navy-900">My resumes</h1>
            <p className="text-sm text-slate-600">Create, preview, edit and download your resumes.</p>
          </div>
          <Link to="/resumes/new" className="rounded-lg bg-navy-600 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-700">
            + New resume
          </Link>
        </div>
        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        {loading ? (
          <p className="mt-6 text-slate-500">Loading…</p>
        ) : list.length === 0 ? (
          <p className="mt-6 rounded-xl bg-white p-6 text-slate-600 shadow-sm">No resumes yet. Click “New resume” to start.</p>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {list.map((r) => (
              <div key={r.id} className="rounded-xl bg-white p-5 shadow-sm">
                <h3 className="font-semibold text-navy-900">{r.title}</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Template: {r.template} · Updated {new Date(r.updated_at + "Z").toLocaleString()}
                </p>
                <div className="mt-4 flex flex-wrap gap-4 text-sm">
                  <Link to={`/resumes/${r.id}/preview`} className="font-semibold text-navy-600">Preview</Link>
                  <Link to={`/resumes/${r.id}`} className="font-medium text-navy-600">Edit</Link>
                  <button onClick={() => act(() => resumes.duplicate(r.id))} className="text-slate-700 hover:underline">Duplicate</button>
                  <button
                    onClick={() => {
                      if (window.confirm("Delete this resume? This cannot be undone.")) act(() => resumes.remove(r.id));
                    }}
                    className="text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
