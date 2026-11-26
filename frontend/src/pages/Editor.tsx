import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Nav from "../components/Nav";
import { ai, errorMessage, resumes } from "../services/api";
import type { Item, ResumeContent } from "../types";
import { DEPARTMENTS, TEMPLATES, emptyContent, toLines, toList } from "../utils/helpers";

type Section = "personal" | "education" | "career";
const PERSONAL: [keyof ResumeContent["personal"], string][] = [
  ["full_name", "Full name"], ["email", "Email"], ["phone", "Phone"], ["location", "City, Country"],
  ["linkedin", "LinkedIn URL"], ["github", "GitHub URL"], ["portfolio", "Portfolio URL"],
];
const inputCls = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-navy-600 focus:outline-none focus:ring-2 focus:ring-navy-600/20";

function Input({ label, value, onChange, multiline, ...rest }: {
  label: string; value: string; onChange: (v: string) => void; multiline?: boolean; placeholder?: string; list?: string;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      {multiline ? (
        <textarea rows={3} className={inputCls} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className={inputCls} value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
      )}
    </label>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
      <h2 className="font-semibold text-navy-900">{title}</h2>
      {children}
    </section>
  );
}

function AiButton({ label, busyKey, busy, onClick }: { label: string; busyKey: string; busy: string; onClick: () => void }) {
  return (
    <button
      type="button"
      disabled={busy !== ""}
      onClick={onClick}
      className="w-fit rounded-lg border border-navy-600 px-3 py-1.5 text-sm font-medium text-navy-600 hover:bg-navy-600 hover:text-white disabled:opacity-50"
    >
      {busy === busyKey ? "Generating…" : `✨ ${label}`}
    </button>
  );
}

function ListEditor({ items, onChange, fields, addLabel, onAi, aiBusy }: {
  items: Item[]; onChange: (items: Item[]) => void; fields: { key: string; label: string }[];
  addLabel: string; onAi?: (index: number) => void; aiBusy?: boolean;
}) {
  const blank: Item = Object.fromEntries(fields.map((f) => [f.key, ""]));
  const set = (i: number, k: string, v: string) => onChange(items.map((it, n) => (n === i ? { ...it, [k]: v } : it)));
  return (
    <div className="space-y-3">
      {items.map((it, i) => (
        <div key={i} className="space-y-2 rounded-lg border border-slate-200 p-3">
          {fields.map((f) => (
            <Input key={f.key} label={f.label} value={it[f.key] ?? ""} onChange={(v) => set(i, f.key, v)} multiline={f.key === "description"} />
          ))}
          <div className="flex gap-4 text-sm">
            {onAi && (
              <button type="button" disabled={aiBusy} onClick={() => onAi(i)} className="font-medium text-navy-600 disabled:opacity-50">
                ✨ AI improve description
              </button>
            )}
            <button type="button" onClick={() => onChange(items.filter((_, n) => n !== i))} className="text-red-600">Remove</button>
          </div>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...items, blank])} className="text-sm font-semibold text-navy-600">+ {addLabel}</button>
    </div>
  );
}

export default function Editor() {
  const { id } = useParams();
  const isNew = id === "new";
  const navigate = useNavigate();
  const [title, setTitle] = useState("My Resume");
  const [template, setTemplate] = useState("modern");
  const [c, setC] = useState<ResumeContent>(emptyContent());
  const [skillsText, setSkillsText] = useState("");
  const [langText, setLangText] = useState("");
  const [achText, setAchText] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState("");

  useEffect(() => {
    if (isNew) return;
    resumes
      .get(Number(id))
      .then((r) => {
        const content = { ...emptyContent(), ...r.content };
        setTitle(r.title);
        setTemplate(r.template);
        setC(content);
        setSkillsText(content.skills.join(", "));
        setLangText(content.languages.join(", "));
        setAchText(content.achievements.join("\n"));
      })
      .catch((e) => setMsg(errorMessage(e)));
  }, [id, isNew]);

  const setField = (s: Section, k: string, v: string) => setC((p) => ({ ...p, [s]: { ...p[s], [k]: v } }));
  const facts = [...toList(skillsText), ...c.projects.map((p) => `${p.title}: ${p.description}`)].join("; ");
  const base = {
    department: c.education.department,
    degree: c.education.degree,
    target_role: c.career.target_role,
    experience_level: c.career.experience_level,
  };

  const runAi = async (key: string, task: string, context: Record<string, string>, apply: (t: string) => void) => {
    setBusy(key);
    setMsg("");
    try {
      const r = await ai.generate(task, context);
      if (r.available && r.text) apply(r.text);
      setMsg(r.message);
    } catch (e) {
      setMsg(errorMessage(e));
    } finally {
      setBusy("");
    }
  };

  const save = async () => {
    setBusy("save");
    setMsg("");
    const body = {
      title: title.trim() || "Untitled resume",
      template,
      content: { ...c, skills: toList(skillsText), languages: toList(langText), achievements: toLines(achText) },
    };
    try {
      const saved = await resumes.save(isNew ? null : Number(id), body);
      if (isNew) navigate(`/resumes/${saved.id}`, { replace: true });
      setMsg("Saved successfully.");
    } catch (e) {
      setMsg(errorMessage(e));
    } finally {
      setBusy("");
    }
  };

  return (
    <div>
      <Nav />
      <main className="mx-auto max-w-3xl space-y-6 p-4 pb-24">
        <h1 className="text-2xl font-bold text-navy-900">{isNew ? "New resume" : "Edit resume"}</h1>

        <Card title="Resume details">
          <Input label="Resume title" value={title} onChange={setTitle} />
          <label className="block text-sm font-medium text-slate-700">
            Template
            <select className={inputCls} value={template} onChange={(e) => setTemplate(e.target.value)}>
              {TEMPLATES.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
            </select>
          </label>
        </Card>

        <Card title="Personal details">
          {PERSONAL.map(([k, label]) => (
            <Input key={k} label={label} value={c.personal[k]} onChange={(v) => setField("personal", k, v)} />
          ))}
        </Card>

        <Card title="Education">
          <Input label="Degree" placeholder="e.g. B.Tech, BBA, B.Sc" value={c.education.degree} onChange={(v) => setField("education", "degree", v)} />
          <Input label="Department (pick or type your own)" list="departments" value={c.education.department} onChange={(v) => setField("education", "department", v)} />
          <datalist id="departments">{DEPARTMENTS.map((d) => <option key={d} value={d} />)}</datalist>
          <Input label="College / University" value={c.education.college} onChange={(v) => setField("education", "college", v)} />
          <Input label="Graduation year" value={c.education.year} onChange={(v) => setField("education", "year", v)} />
          <Input label="CGPA or percentage" value={c.education.score} onChange={(v) => setField("education", "score", v)} />
        </Card>

        <Card title="Career">
          <Input label="Target job role" placeholder="e.g. Software Developer" value={c.career.target_role} onChange={(v) => setField("career", "target_role", v)} />
          <label className="block text-sm font-medium text-slate-700">
            Experience level
            <select className={inputCls} value={c.career.experience_level} onChange={(e) => setField("career", "experience_level", e.target.value)}>
              <option>Fresher</option>
              <option>Experienced</option>
            </select>
          </label>
          <Input label="Career objective" multiline value={c.career.objective} onChange={(v) => setField("career", "objective", v)} />
          <AiButton label="Generate objective" busyKey="objective" busy={busy} onClick={() =>
            runAi("objective", "objective", { ...base, facts }, (t) => setField("career", "objective", t))} />
        </Card>

        <Card title="Professional summary">
          <Input label="Summary" multiline value={c.summary} onChange={(v) => setC((p) => ({ ...p, summary: v }))} />
          <AiButton label="Generate summary" busyKey="summary" busy={busy} onClick={() =>
            runAi("summary", "summary", { ...base, facts }, (t) => setC((p) => ({ ...p, summary: t })))} />
        </Card>

        <Card title="Skills">
          <Input label="Skills (comma separated)" value={skillsText} onChange={setSkillsText} />
          <AiButton label="Suggest skills" busyKey="skills" busy={busy} onClick={() =>
            runAi("skills", "skills", { department: c.education.department, target_role: c.career.target_role, facts: skillsText }, (t) =>
              setSkillsText((s) => [s, t.replace(/\n/g, ",")].filter((x) => x.trim()).join(", ")))} />
          <p className="text-xs text-slate-500">AI suggestions are added here for you to review. Remove any you did not actually learn.</p>
        </Card>

        <Card title="Projects">
          <ListEditor
            items={c.projects}
            addLabel="Add project"
            fields={[{ key: "title", label: "Project title" }, { key: "tech", label: "Technologies used" }, { key: "description", label: "Description (one point per line)" }]}
            onChange={(projects) => setC((p) => ({ ...p, projects }))}
            aiBusy={busy !== ""}
            onAi={(i) => {
              const pr = c.projects[i];
              runAi(`project-${i}`, "project", { facts: `${pr.title}: ${pr.description}` }, (t) =>
                setC((p) => ({ ...p, projects: p.projects.map((x, n) => (n === i ? { ...x, description: t } : x)) })));
            }}
          />
        </Card>

        <Card title="Internships">
          <ListEditor
            items={c.internships}
            addLabel="Add internship"
            fields={[{ key: "role", label: "Role" }, { key: "organization", label: "Organization" }, { key: "duration", label: "Duration" }, { key: "description", label: "Description (one point per line)" }]}
            onChange={(internships) => setC((p) => ({ ...p, internships }))}
          />
        </Card>

        <Card title="Certifications">
          <ListEditor
            items={c.certifications}
            addLabel="Add certification"
            fields={[{ key: "name", label: "Certification name" }, { key: "issuer", label: "Issuing organization" }, { key: "date", label: "Completion date" }]}
            onChange={(certifications) => setC((p) => ({ ...p, certifications }))}
          />
        </Card>

        <Card title="Achievements and languages">
          <Input label="Achievements (one per line)" multiline value={achText} onChange={setAchText} />
          <Input label="Languages (comma separated)" value={langText} onChange={setLangText} />
        </Card>

        <div className="fixed inset-x-0 bottom-0 border-t bg-white/95 p-4 backdrop-blur">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-4">
            <button onClick={save} disabled={busy !== ""} className="rounded-lg bg-navy-600 px-5 py-2.5 font-semibold text-white hover:bg-navy-700 disabled:opacity-60">
              {busy === "save" ? "Saving…" : "Save resume"}
            </button>
            {!isNew && <Link to={`/resumes/${id}/preview`} className="font-semibold text-navy-600">Preview & download →</Link>}
            {msg && <span className="text-sm text-slate-700">{msg}</span>}
          </div>
        </div>
      </main>
    </div>
  );
}
