/**
 * middleware/authMiddleware.js
 * ────────────────────────────
 * Protección de rutas simulada (middleware del lado cliente).
 *
 * USO dentro del router:
 *   import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
 *
 *   // Bloquea si no hay sesión
 *   if (!requireAuth()) return;
 *
 *   // Bloquea si no tiene el rol correcto
 *   if (!requireRole('admin')) return;
 */

import { getSession, isSessionExpired, clearSession } from '../services/authService.js';

const content = () => document.getElementById('content');

/* ──────────────────────────────────────────
   requireAuth
   Verifica que el usuario tenga sesión activa.
   Si no, redirige al login.
   ────────────────────────────────────────── */
export function requireAuth() {
    const session = getSession();

    if (!session) {
        redirectToLogin();
        return false;
    }

    if (isSessionExpired()) {
        clearSession();
        redirectToLogin('Tu sesión expiró. Inicia sesión nuevamente.');
        return false;
    }

    return true;
}

/* ──────────────────────────────────────────
   requireRole
   Verifica que el usuario tenga el rol indicado.
   Muestra mensaje de acceso denegado si no.

   @param {...string} roles  Roles permitidos (ej: 'admin', 'tecnico')
   ────────────────────────────────────────── */
export function requireRole(...roles) {
    const session = getSession();

    if (!session || !roles.includes(session.role)) {
        renderAccessDenied(session?.role);
        return false;
    }

    return true;
}

/* ──────────────────────────────────────────
   Helpers privados
   ────────────────────────────────────────── */

function redirectToLogin(message = '') {
    if (message) alert(message);
    window.history.pushState(null, null, '/login');
    window.dispatchEvent(new PopStateEvent('popstate'));
}

function renderAccessDenied(userRole) {
    const roleLabel = userRole === 'cliente' ? 'cliente' : userRole || 'invitado';
    content().innerHTML = `
        <div class="access-denied">
            <div class="icon"><i class="bi bi-shield-lock-fill"></i></div>
            <h2 class="mt-3">Acceso Denegado</h2>
            <p class="text-muted mt-2">
                Tu rol actual (<strong>${roleLabel}</strong>) no tiene permiso para ver esta página.
            </p>
            <button
                class="btn btn-primary mt-3"
                onclick="history.back()"
            >
                <i class="bi bi-arrow-left"></i> Volver
            </button>
        </div>
    `;
}
