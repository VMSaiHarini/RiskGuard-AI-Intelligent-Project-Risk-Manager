import axios from "axios";

// In dev, Vite proxies /api -> http://localhost:8000 (see vite.config.js).
// In production, set VITE_API_URL to your deployed backend origin.
const baseURL = import.meta.env.VITE_API_URL || "/api";

export const client = axios.create({ baseURL });

export const listProjects = () => client.get("/projects").then((r) => r.data);
export const getProject = (id) => client.get(`/projects/${id}`).then((r) => r.data);
export const createProject = (payload) => client.post("/projects", payload).then((r) => r.data);
export const updateProject = (id, payload) => client.put(`/projects/${id}`, payload).then((r) => r.data);
export const deleteProject = (id) => client.delete(`/projects/${id}`).then((r) => r.data);
export const assessProject = (id) => client.post(`/projects/${id}/assess`).then((r) => r.data);
export const getHistory = (id) => client.get(`/projects/${id}/history`).then((r) => r.data);
export const getMonitor = (id) => client.get(`/projects/${id}/monitor`).then((r) => r.data);
