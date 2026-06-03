/**
 * app.js
 * ──────
 * Punto de entrada principal de la SPA.
 *
 * Responsabilidades:
 *   1. Inicializar el router al cargar la página
 *   2. Interceptar clics en links [data-link] para navegación SPA
 *   3. Manejar navegación del historial (atrás/adelante)
 *   4. Resetear el timer de inactividad con cada interacción del usuario
 */

import { router }              from './router.js';
import { resetInactivityTimer, getSession } from './services/authService.js';

/* ── Función de navegación SPA ── */
export function navigateTo(url) {
    history.pushState(null, null, url);
    router();
}

/* ── Al cargar el DOM ── */
window.addEventListener('DOMContentLoaded', async () => {
    const session = getSession();

    // Si hay sesión activa y el usuario está en / o /login, redirigir al dashboard
    if (session && (location.pathname === '/' || location.pathname === '/login')) {
        history.pushState(null, null, '/dashboard');
    }

    // Si no hay sesión y la ruta no es pública, el router/middleware lo manejará
    if (!session && location.pathname === '/') {
        history.pushState(null, null, '/login');
    }

    await router();

    /* ── Interceptar links SPA (data-link) ── */
    document.body.addEventListener('click', event => {
        const target = event.target.closest('[data-link]');
        if (target) {
            event.preventDefault();
            navigateTo(target.getAttribute('href'));
        }
    });
});

/* ── Historial del navegador (botones atrás/adelante) ── */
window.addEventListener('popstate', router);

/* ── Resetear inactividad con cualquier interacción ── */
['click', 'keydown', 'mousemove', 'scroll'].forEach(event => {
    window.addEventListener(event, () => {
        if (getSession()) resetInactivityTimer();
    }, { passive: true });
});
