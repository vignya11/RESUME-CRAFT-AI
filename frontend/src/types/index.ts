export type User = { id: number; name: string; email: string; role: string };

export type Item = Record<string, string>;

export type ResumeContent = {
  personal: Record<"full_name" | "email" | "phone" | "location" | "linkedin" | "github" | "portfolio", string>;
  education: Record<"degree" | "department" | "college" | "year" | "score", string>;
  career: Record<"target_role" | "experience_level" | "objective", string>;
  summary: string;
  skills: string[];
  projects: Item[];
  internships: Item[];
  certifications: Item[];
  achievements: string[];
  languages: string[];
};

export type Resume = {
  id: number;
  title: string;
  template: string;
  content: ResumeContent;
  created_at: string;
  updated_at: string;
};
