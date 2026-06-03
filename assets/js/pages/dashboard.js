/**
 * pages/dashboard.js
 * ──────────────────
 * Panel de bienvenida genérico.
 * Muestra resumen de tickets y accesos rápidos según rol.
 */

import { getSession }  from '../services/authService.js';
import { getTickets }  from '../services/ticketService.js';

export async function renderDashboard() {
    const content = document.getElementById('content');
    const session = getSession();

    content.innerHTML = `<p class="text-muted">Cargando dashboard...</p>`;

    try {
        const tickets = await getTickets();

        const total      = tickets.length;
        const pendientes = tickets.filter(t => t.status === 'pendiente').length;
        const enProceso  = tickets.filter(t => t.status === 'en proceso').length;
        const solucionados = tickets.filter(t => t.status === 'solucionado').length;

        content.innerHTML = `
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2>Bienvenido, ${session.name} <span class="badge bg-secondary fs-6">${session.role}</span></h2>
                <a href="/tickets/new" data-link class="btn btn-primary">
                    <i class="bi bi-plus-lg"></i> Nuevo Ticket
                </a>
            </div>

            <!-- Tarjetas resumen -->
            <div class="row g-3 mb-4">
                ${statCard('Total', total,        'bi-ticket-perforated', 'primary')}
                ${statCard('Pendientes',  pendientes,  'bi-hourglass-split',   'warning')}
                ${statCard('En Proceso',  enProceso,   'bi-arrow-repeat',      'info')}
                ${statCard('Solucionados',solucionados,'bi-check-circle',      'success')}
            </div>

            <!-- Acceso rápido según rol -->
            <div class="row g-3">
                <div class="col-md-6">
                    <a href="/tickets" data-link class="btn btn-outline-primary w-100 py-3">
                        <i class="bi bi-list-ul fs-4 d-block mb-1"></i> Ver todos mis tickets
                    </a>
                </div>
                ${session.role === 'admin' ? `
                <div class="col-md-6">
                    <a href="/admin" data-link class="btn btn-outline-dark w-100 py-3">
                        <i class="bi bi-gear fs-4 d-block mb-1"></i> Panel de Administración
                    </a>
                </div>` : ''}
            </div>
        `;
    } catch (error) {
        content.innerHTML = `
            <div class="alert alert-danger">Error al cargar el dashboard: ${error.message}</div>
        `;
    }
}

function statCard(label, value, icon, color) {
    return `
        <div class="col-6 col-md-3">
            <div class="card text-center border-0 shadow-sm h-100">
                <div class="card-body">
                    <i class="bi ${icon} fs-2 text-${color}"></i>
                    <h3 class="mt-2 mb-0 fw-bold">${value}</h3>
                    <p class="text-muted mb-0 small">${label}</p>
                </div>
            </div>
        </div>
    `;
}
