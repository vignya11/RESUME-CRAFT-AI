import type { ReactNode } from "react";
import type { ResumeContent } from "../types";

const ACCENT: Record<string, string> = {
  modern: "#1e3a8a",
  minimal: "#111827",
  technical: "#0f766e",
  business: "#7c2d12",
};

const bullets = (text: string) => text.split("\n").map((l) => l.replace(/^[-•]\s*/, "").trim()).filter(Boolean);
const join = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(" | ");

function Section({ title, color, show = true, children }: { title: string; color: string; show?: boolean; children: ReactNode }) {
  if (!show) return null;
  return (
    <section className="mt-5 break-inside-avoid">
      <h2 className="border-b pb-1 text-xs font-bold uppercase tracking-wider" style={{ color, borderColor: color }}>{title}</h2>
      <div className="mt-2 text-[13px] leading-relaxed text-slate-800">{children}</div>
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  return <ul className="list-disc space-y-1 pl-5">{items.map((t, i) => <li key={i}>{t}</li>)}</ul>;
}

export default function ResumeDocument({ c, template }: { c: ResumeContent; template: string }) {
  const color = ACCENT[template] ?? ACCENT.modern;
  const p = c.personal;
  const e = c.education;
  const car = c.career;
  return (
    <article className="text-slate-900">
      <header className="border-b-4 pb-3" style={{ borderColor: color }}>
        <h1 className="text-3xl font-bold" style={{ color }}>{p.full_name || "Your Name"}</h1>
        <p className="mt-1 text-sm text-slate-600">{join(p.email, p.phone, p.location, p.linkedin, p.github, p.portfolio)}</p>
      </header>
      <Section title="Career objective" color={color} show={!!car.objective}><p>{car.objective}</p></Section>
      <Section title="Professional summary" color={color} show={!!c.summary}><p>{c.summary}</p></Section>
      <Section title="Education" color={color} show={!!(e.degree || e.college)}>
        <p className="font-semibold">{join(e.degree, e.department)}</p>
        <p>{join(e.college, e.year && `Graduation: ${e.year}`, e.score && `Score: ${e.score}`)}</p>
      </Section>
      <Section title="Skills" color={color} show={c.skills.length > 0}><p>{c.skills.join(" • ")}</p></Section>
      <Section title="Projects" color={color} show={c.projects.length > 0}>
        {c.projects.map((pr, i) => (
          <div key={i} className="mb-3">
            <p className="font-semibold">
              {pr.title}
              {pr.tech && <span className="font-normal italic text-slate-600"> — {pr.tech}</span>}
            </p>
            <Bullets items={bullets(pr.description ?? "")} />
          </div>
        ))}
      </Section>
      <Section title="Internships" color={color} show={c.internships.length > 0}>
        {c.internships.map((x, i) => (
          <div key={i} className="mb-3">
            <p className="font-semibold">
              {x.role}
              {x.organization && <span className="font-normal"> — {x.organization}</span>}
              {x.duration && <span className="font-normal text-slate-600"> ({x.duration})</span>}
            </p>
            <Bullets items={bullets(x.description ?? "")} />
          </div>
        ))}
      </Section>
      <Section title="Certifications" color={color} show={c.certifications.length > 0}>
        <Bullets items={c.certifications.map((x) => join(x.name, x.issuer, x.date))} />
      </Section>
      <Section title="Achievements" color={color} show={c.achievements.length > 0}><Bullets items={c.achievements} /></Section>
      <Section title="Languages" color={color} show={c.languages.length > 0}><p>{c.languages.join(", ")}</p></Section>
    </article>
  );
}
