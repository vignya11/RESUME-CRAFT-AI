import type { ResumeContent } from "../types";

export const DEPARTMENTS = [
  "Computer Science Engineering (CSE)", "Information Technology (IT)", "Cyber Security",
  "AI & Machine Learning", "Data Science", "Electronics & Communication (ECE)",
  "Electrical & Electronics (EEE)", "Mechanical Engineering", "Civil Engineering",
  "Chemical Engineering", "BBA", "MBA", "B.Com", "M.Com", "Finance", "Accounting",
  "Human Resources (HR)", "Marketing", "Sales", "Banking", "Physics", "Chemistry",
  "Mathematics", "Biotechnology", "Microbiology", "Nursing", "Pharmacy",
  "Medical Laboratory", "Healthcare Administration", "Arts & Humanities", "Design & Media",
];

export const TEMPLATES = [
  { key: "modern", label: "Modern Professional" },
  { key: "minimal", label: "Minimal ATS-Friendly" },
  { key: "technical", label: "Technical" },
  { key: "business", label: "Business & Management" },
];

export const emptyContent = (): ResumeContent => ({
  personal: { full_name: "", email: "", phone: "", location: "", linkedin: "", github: "", portfolio: "" },
  education: { degree: "", department: "", college: "", year: "", score: "" },
  career: { target_role: "", experience_level: "Fresher", objective: "" },
  summary: "",
  skills: [],
  projects: [],
  internships: [],
  certifications: [],
  achievements: [],
  languages: [],
});

export const toList = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);
export const toLines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
