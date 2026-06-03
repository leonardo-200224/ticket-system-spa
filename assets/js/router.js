/**
 * router.js
 * ─────────
 * Router SPA con protección de rutas por rol.
 *
 * Rutas disponibles:
 *   /login          → página de login (pública)
 *   /register       → registro de cliente (pública)
 *   /dashboard      → panel principal (autenticado)
 *   /tickets        → lista de tickets (autenticado)
 *   /tickets/new    → crear ticket (autenticado)
 *   /tickets/:id    → detalle/editar ticket (autenticado)
 *   /admin          → panel admin (solo admin)
 *   /tecnico        → panel técnico (solo tecnico)
 *   /cliente        → panel cliente (solo cliente)
 */

import { renderLogin }    from './pages/login.js';
import { renderRegister } from './pages/register.js';
import { renderDashboard } from './pages/dashboard.js';
import { renderTicketList } from './pages/ticketList.js';
import { renderTicketForm } from './pages/ticketForm.js';
import { renderAdminPanel  } from './pages/adminPanel.js';
import { renderTecnicoPanel } from './pages/tecnicoPanel.js';
import { renderClientePanel } from './pages/clientePanel.js';

import { requireAuth, requireRole } from './middleware/authMiddleware.js';
import { loadNavbar } from './components/navbar.js';

/* ── Tabla de rutas ── */
const routes = {
    '/login':    async () => { await renderLogin(); },

    '/register': async () => { await renderRegister(); },

    '/dashboard': async () => {
        if (!requireAuth()) return;
        await renderDashboard();
    },

    '/tickets': async () => {
        if (!requireAuth()) return;
        await renderTicketList();
    },

    '/tickets/new': async () => {
        if (!requireAuth()) return;
        await renderTicketForm(null); // null = modo creación
    },

    '/admin': async () => {
        if (!requireAuth()) return;
        if (!requireRole('admin')) return;
        await renderAdminPanel();
    },

    '/tecnico': async () => {
        if (!requireAuth()) return;
        if (!requireRole('tecnico')) return;
        await renderTecnicoPanel();
    },

    '/cliente': async () => {
        if (!requireAuth()) return;
        if (!requireRole('cliente')) return;
        await renderClientePanel();
    },
};

/* ── Router principal ── */
export async function router() {
    await loadNavbar(); // re-renderiza navbar según sesión
    const path   = window.location.pathname;
    const render = routes[path];

    if (render) {
        await render();
    } else if (path.startsWith('/tickets/')) {
        // Ruta dinámica: /tickets/:id
        if (!requireAuth()) return;
        const id = path.split('/tickets/')[1];
        await renderTicketForm(id); // id = modo edición
    } else {
        // 404 por defecto redirige al dashboard o login
        window.history.pushState(null, null, '/login');
        await renderLogin();
    }
}
