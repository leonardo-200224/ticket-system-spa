/**
 * services/httpClient.js
 * ──────────────────────
 * Instancias Axios centralizadas para los dos json-server.
 *
 * USO:
 *   import { authClient, dataClient } from './httpClient.js';
 *   authClient.get('/users')
 *   dataClient.get('/tickets')
 */

import axios from 'axios';

const AUTH_URL    = import.meta.env.VITE_AUTH_URL;
const DATA_URL    = import.meta.env.VITE_DATA_URL;
const TIMEOUT     = import.meta.env.VITE_TIME_OUT     || 5000;
const CONTENT_TYPE = import.meta.env.VITE_CONTENT_TYPE || 'application/json';

/* ── Helper: agrega el token al header si existe ── */
function authHeader(config) {
    const session = JSON.parse(localStorage.getItem('session') || 'null');
    if (session?.token) {
        config.headers['Authorization'] = `Bearer ${session.token}`;
    }
    return config;
}

/* ── Helper: manejo centralizado de errores de respuesta ── */
function handleResponseError(error) {
    console.error('[API ERROR]:', error.response?.data || error.message);
    return Promise.reject(error);
}

/* ─────────────────────────────────────────────────
   authClient  →  http://localhost:3001
   (usuarios, roles, login simulado)
   ───────────────────────────────────────────────── */
export const authClient = axios.create({
    baseURL: AUTH_URL,
    timeout: Number(TIMEOUT),
    headers: { 'Content-Type': CONTENT_TYPE }
});

authClient.interceptors.request.use(authHeader, Promise.reject);
authClient.interceptors.response.use(r => r, handleResponseError);

/* ─────────────────────────────────────────────────
   dataClient  →  http://localhost:3002
   (tickets, técnicos)
   ───────────────────────────────────────────────── */
export const dataClient = axios.create({
    baseURL: DATA_URL,
    timeout: Number(TIMEOUT),
    headers: { 'Content-Type': CONTENT_TYPE }
});

dataClient.interceptors.request.use(authHeader, Promise.reject);
dataClient.interceptors.response.use(r => r, handleResponseError);
