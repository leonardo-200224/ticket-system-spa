/**
 * pages/clientePanel.js
 * ──────────────────────
 * Panel exclusivo del Cliente.
 *
 * TODO (equipo): implementar:
 *   - Mis tickets (ver y editar solo los sin técnico)
 *   - Mostrar estado de cada ticket
 */

import { getTickets } from '../services/ticketService.js';
import { getSession } from '../services/authService.js';

export async function renderClientePanel() {
    const content = document.getElementById('content');
    const session = getSession();
    content.innerHTML = `<p class="text-muted">Cargando tu panel...</p>`;

    try {
        const tickets = await getTickets(); // ya filtra por clientId

        content.innerHTML = `
            <h2 class="mb-4">
                <i class="bi bi-person-circle me-2"></i>Mis Tickets – ${session.name}
            </h2>

            <div class="mb-3">
                <a href="/tickets/new" data-link class="btn btn-primary">
                    <i class="bi bi-plus-lg"></i> Reportar nuevo problema
                </a>
            </div>

            ${tickets.length === 0
                ? '<div class="alert alert-info">No has registrado tickets aún.</div>'
                : tickets.map(t => {
                    const canEdit = !t.technicianId || t.status === 'cerrado';
                    return `
                        <div class="ticket-card">
                            <div class="ticket-title">${t.title}</div>
                            <div class="ticket-meta">
                                <span class="badge bg-secondary me-1">${t.status}</span>
                                ${t.technicianName
                                    ? `<span><i class="bi bi-wrench"></i> ${t.technicianName}</span>`
                                    : '<span class="text-warning">Esperando asignación...</span>'
                                }
                            </div>
                            ${canEdit
                                ? `<a href="/tickets/${t.id}" data-link class="btn btn-sm btn-outline-secondary mt-2">
                                       <i class="bi bi-pencil"></i> Editar
                                   </a>`
                                : '<small class="text-muted d-block mt-2">Este ticket ya no puede editarse.</small>'
                            }
                        </div>
                    `;
                }).join('')
            }

            <div class="alert alert-warning mt-4">
                <i class="bi bi-tools me-2"></i>
                <strong>Para completar:</strong> mejorar el diseño, agregar paginación o filtros si hay muchos tickets.
            </div>
        `;

    } catch (error) {
        content.innerHTML = `<div class="alert alert-danger">Error: ${error.message}</div>`;
    }
}
