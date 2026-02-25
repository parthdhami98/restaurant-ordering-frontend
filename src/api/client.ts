import axios from "axios";
import { API_BASE_URL } from "../config";

/** API client. Uses withCredentials so session cookie is sent when origin differs (e.g. localhost:5173 → localhost:5000). */
export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});
