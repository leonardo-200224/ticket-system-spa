/**
 * pages/tecnicoPanel.js
 * ──────────────────────
 * Panel exclusivo del Técnico.
 *
 * TODO (equipo): implementar:
 *   - Lista de tickets asignados a este técnico
 *   - Cambio de estado de cada ticket
 *   - Botón para ir a editar el ticket
 */

import { getTickets } from '../services/ticketService.js';
import { getSession } from '../services/authService.js';

export async function renderTecnicoPanel() {
    const content = document.getElementById('content');
    const session = getSession();
    content.innerHTML = `<p class="text-muted">Cargando panel técnico...</p>`;

    try {
        const tickets = await getTickets(); // ya filtra por technicianId

        content.innerHTML = `
            <h2 class="mb-4">
                <i class="bi bi-wrench me-2"></i>Mi Panel – ${session.name}
            </h2>

            <div class="mb-3">
                <a href="/tickets/new" data-link class="btn btn-primary">
                    <i class="bi bi-plus-lg"></i> Registrar Ticket
                </a>
            </div>

            ${tickets.length === 0
                ? '<div class="alert alert-info">No tienes tickets asignados.</div>'
                : tickets.map(t => `
                    <div class="ticket-card">
                        <div class="ticket-title">${t.title}</div>
                        <div class="ticket-meta">
                            <span class="badge bg-secondary me-1">${t.status}</span>
                            <span>${t.type}</span>
                        </div>
                        <p class="mt-2 text-muted small">${t.description}</p>
                        <a href="/tickets/${t.id}" data-link class="btn btn-sm btn-outline-primary mt-2">
                            <i class="bi bi-pencil"></i> Editar / Cambiar estado
                        </a>
                    </div>
                `).join('')
            }

            <div class="alert alert-warning mt-4">
                <i class="bi bi-tools me-2"></i>
                <strong>Para completar:</strong> agregar filtros por estado, y cambio rápido de estado inline.
            </div>
        `;

    } catch (error) {
        content.innerHTML = `<div class="alert alert-danger">Error: ${error.message}</div>`;
    }
}
