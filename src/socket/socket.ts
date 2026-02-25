import { io } from "socket.io-client";
import { API_BASE_URL } from "../config";

/** Socket.IO client. withCredentials so session cookie is sent when origin differs. */
export const socket = io(API_BASE_URL, { withCredentials: true });
