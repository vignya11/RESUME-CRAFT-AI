import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Nav from "../components/Nav";
import ResumeDocument from "../templates/ResumeDocument";
import { errorMessage, resumes } from "../services/api";
import type { Resume } from "../types";
import { TEMPLATES } from "../utils/helpers";

const btn = "rounded-lg border border-navy-600 px-4 py-2 text-sm font-semibold text-navy-600 hover:bg-navy-600 hover:text-white";

export default function Preview() {
  const { id } = useParams();
  const [resume, setResume] = useState<Resume | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    resumes.get(Number(id)).then(setResume).catch((e) => setError(errorMessage(e)));
  }, [id]);

  const changeTemplate = async (template: string) => {
    if (!resume) return;
    try {
      const updated = await resumes.save(resume.id, { title: resume.title, template, content: resume.content });
      setResume(updated);
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const download = async () => {
    if (!resume) return;
    try {
      const blob = await resumes.pdf(resume.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${resume.title}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <div>
      <Nav />
      <main className="p-4">
        {error && <p className="no-print mx-auto mb-4 max-w-[820px] text-sm text-red-600">{error}</p>}
        {resume && (
          <>
            <div className="no-print mx-auto mb-6 flex max-w-[820px] flex-wrap items-center gap-3">
              <select value={resume.template} onChange={(e) => changeTemplate(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
                {TEMPLATES.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
              </select>
              <Link to={`/resumes/${resume.id}`} className={btn}>Edit</Link>
              <button onClick={() => window.print()} className={btn}>Print</button>
              <button onClick={download} className="rounded-lg bg-navy-600 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-700">Download PDF</button>
            </div>
            <div className="print-area mx-auto max-w-[820px] bg-white p-10 shadow-md">
              <ResumeDocument c={resume.content} template={resume.template} />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
