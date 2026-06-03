/**
 * components/navbar.js
 * ────────────────────
 * Navbar dinámica que cambia según el rol del usuario.
 * Se llama en cada cambio de ruta.
 */

import { getSession, logout } from '../services/authService.js';

export async function loadNavbar() {
    const navbar  = document.getElementById('navbar');
    const session = getSession();

    if (!session) {
        // Usuario no autenticado: navbar mínima
        navbar.innerHTML = `
            <nav class="app-navbar">
                <a href="/login" data-link class="brand">
                    <i class="bi bi-ticket-perforated"></i> TicketSystem
                </a>
                <nav>
                    <a href="/login"    data-link>Iniciar Sesión</a>
                    <a href="/register" data-link>Registrarse</a>
                </nav>
            </nav>
        `;
        return;
    }

    // Links según rol
    const roleLinks = {
        admin: `
            <a href="/dashboard" data-link>Dashboard</a>
            <a href="/tickets"   data-link>Tickets</a>
            <a href="/admin"     data-link>Panel Admin</a>
        `,
        tecnico: `
            <a href="/dashboard" data-link>Dashboard</a>
            <a href="/tickets"   data-link>Mis Tickets</a>
            <a href="/tecnico"   data-link>Mi Panel</a>
        `,
        cliente: `
            <a href="/dashboard" data-link>Inicio</a>
            <a href="/tickets"   data-link>Mis Tickets</a>
            <a href="/cliente"   data-link>Mi Perfil</a>
        `,
    };

    navbar.innerHTML = `
        <nav class="app-navbar">
            <a href="/dashboard" data-link class="brand">
                <i class="bi bi-ticket-perforated"></i> TicketSystem
            </a>
            <nav>
                ${roleLinks[session.role] || ''}
                <span class="text-white-50 ms-3">
                    <i class="bi bi-person-circle"></i> ${session.name}
                    <small class="ms-1 opacity-50">(${session.role})</small>
                </span>
                <button class="btn-logout ms-3" id="btn-logout">
                    <i class="bi bi-box-arrow-right"></i> Salir
                </button>
            </nav>
        </nav>
    `;

    document.getElementById('btn-logout')?.addEventListener('click', logout);
}
