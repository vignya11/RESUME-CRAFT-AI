import axios from "axios";
import type { Resume, ResumeContent, User } from "../types";

export const api = axios.create({ baseURL: "/api" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("rc_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const onAuthPage = ["/login", "/register"].includes(window.location.pathname);
    if (error.response?.status === 401 && !onAuthPage) {
      localStorage.removeItem("rc_token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

export function errorMessage(err: unknown): string {
  const detail = (err as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return detail.map((d: { msg?: string }) => d.msg ?? "Invalid input").join(" ");
  return "Cannot reach the server. Check that the backend is running.";
}

export type ResumeBody = { title: string; template: string; content: ResumeContent };

export const auth = {
  register: (d: { name: string; email: string; password: string }) =>
    api.post<{ token: string; user: User }>("/auth/register", d).then((r) => r.data),
  login: (d: { email: string; password: string }) =>
    api.post<{ token: string; user: User }>("/auth/login", d).then((r) => r.data),
};

export const resumes = {
  list: () => api.get<Resume[]>("/resumes").then((r) => r.data),
  get: (id: number) => api.get<Resume>(`/resumes/${id}`).then((r) => r.data),
  save: (id: number | null, body: ResumeBody) =>
    id === null
      ? api.post<Resume>("/resumes", body).then((r) => r.data)
      : api.put<Resume>(`/resumes/${id}`, body).then((r) => r.data),
  duplicate: (id: number) => api.post(`/resumes/${id}/duplicate`),
  remove: (id: number) => api.delete(`/resumes/${id}`),
  pdf: (id: number) => api.get(`/resumes/${id}/pdf`, { responseType: "blob" }).then((r) => r.data as Blob),
};

export const ai = {
  generate: (task: string, context: Record<string, string>) =>
    api
      .post<{ available: boolean; text: string; message: string }>("/ai/generate", { task, context })
      .then((r) => r.data),
};
