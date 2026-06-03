/**
 * services/authService.js
 * ───────────────────────
 * Login, registro, sesión con localStorage.
 * Cierre de sesión por inactividad (5 min).
 */

import { authClient } from './httpClient.js';

const SESSION_KEY      = 'session';
const LAST_ACTIVE_KEY  = 'lastActive';
const SESSION_TIMEOUT  = Number(import.meta.env.VITE_SESSION_TIMEOUT) || 300000; // 5 min

let inactivityTimer = null;

/* ══════════════════════════════════════════════
   SESIÓN
   ══════════════════════════════════════════════ */

/** Guarda la sesión del usuario en localStorage */
export function saveSession(user) {
    const session = {
        id:    user.id,
        name:  user.name,
        email: user.email,
        role:  user.role,
        token: btoa(`${user.email}:${Date.now()}`) // token simulado
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    updateLastActive();
    startInactivityTimer();
    return session;
}

/** Obtiene la sesión activa (o null si no hay) */
export function getSession() {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
}

/** Elimina la sesión (logout) */
export function clearSession() {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(LAST_ACTIVE_KEY);
    clearTimeout(inactivityTimer);
}

/** Actualiza el timestamp de última actividad */
export function updateLastActive() {
    localStorage.setItem(LAST_ACTIVE_KEY, Date.now().toString());
}

/** ¿La sesión expiró por inactividad? */
export function isSessionExpired() {
    const last = Number(localStorage.getItem(LAST_ACTIVE_KEY) || '0');
    return last > 0 && (Date.now() - last) > SESSION_TIMEOUT;
}

/** Arranca el temporizador de inactividad */
export function startInactivityTimer() {
    clearTimeout(inactivityTimer);
    inactivityTimer = setTimeout(() => {
        if (isSessionExpired()) {
            clearSession();
            // Redirigir al login (el router lo manejará)
            window.history.pushState(null, null, '/login');
            window.dispatchEvent(new PopStateEvent('popstate'));
            alert('Tu sesión expiró por inactividad. Por favor inicia sesión nuevamente.');
        }
    }, SESSION_TIMEOUT);
}

/** Reinicia el timer cada vez que el usuario hace algo */
export function resetInactivityTimer() {
    updateLastActive();
    startInactivityTimer();
}

/* ══════════════════════════════════════════════
   AUTH API
   ══════════════════════════════════════════════ */

/**
 * Login simulado contra json-server (puerto 3001)
 * Busca el usuario por email y verifica la contraseña.
 *
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{session: object}>}
 */
export async function login(email, password) {
    try {
        const res = await authClient.get('/users', { params: { email } });
        const user = res.data[0];

        if (!user)               throw new Error('Usuario no encontrado.');
        if (user.password !== password) throw new Error('Contraseña incorrecta.');

        const session = saveSession(user);
        return { session };

    } catch (error) {
        throw new Error(error.message || 'Error al iniciar sesión.');
    }
}

/**
 * Registro de nuevo usuario (solo rol cliente).
 *
 * @param {object} data  { name, email, password }
 * @returns {Promise<object>}
 */
export async function register({ name, email, password }) {
    try {
        // Verificar que el email no exista
        const check = await authClient.get('/users', { params: { email } });
        if (check.data.length > 0) throw new Error('El email ya está registrado.');

        const newUser = {
            name,
            email,
            password,
            roleId: 3,
            role: 'cliente',
            createdAt: new Date().toISOString()
        };
        const res = await authClient.post('/users', newUser);
        return res.data;

    } catch (error) {
        throw new Error(error.message || 'Error al registrar usuario.');
    }
}

/** Logout: limpia sesión y redirige */
export function logout() {
    clearSession();
    window.history.pushState(null, null, '/login');
    window.dispatchEvent(new PopStateEvent('popstate'));
}
