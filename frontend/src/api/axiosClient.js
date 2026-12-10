import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

api.interceptors.request.use((cfg) => {
  const t = localStorage.getItem("access");   // Dhatcha login page idhai set pannum
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

export default api;
